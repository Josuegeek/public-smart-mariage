import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext({})

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [userRole, setUserRole] = useState(null)

  useEffect(() => {
    // Vérifier la session actuelle
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) {
        console.error('Error getting session:', error)
        setLoading(false)
        return
      }
      setUser(session?.user ?? null)
      if (session?.user) {
        console.log('fetching user role for user:', session.user.id)
        fetchUserRole(session.user.id)
      }
      setLoading(false)
    }).catch((error) => {
      console.error('Error in getSession:', error)
      setLoading(false)
    })

    // Écouter les changements d'authentification
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        fetchUserRole(session.user.id)
      } else {
        setUserRole(null)
      }
    })

    return () => {
      if (subscription) {
        subscription.unsubscribe()
      }
    }
  }, [])

  const fetchUserRole = async (userId) => {
    try {
      // Requête principale pour user_roles
      const { data: userRoleData, error: userRoleError } = await supabase
        .from('user_roles')
        .select('*')
        .eq('user_id', userId)
        .single()

      if (userRoleError) {
        // Si la table n'existe pas encore ou erreur de connexion, on continue sans erreur
        if (userRoleError.code === 'PGRST116' || userRoleError.message?.includes('relation') || userRoleError.message?.includes('does not exist')) {
          console.warn('Tables Supabase non encore créées. Veuillez exécuter le schéma SQL.')
          setUserRole(null)
          return
        }
        // Si aucun rôle trouvé, ce n'est pas une erreur critique
        if (userRoleError.code === 'PGRST116') {
          setUserRole(null)
          return
        }
        throw userRoleError
      }

      if (!userRoleData) {
        setUserRole(null)
        return
      }

      // Récupérer le rôle
      let roleData = null
      if (userRoleData.role_id) {
        const { data: role, error: roleError } = await supabase
          .from('roles')
          .select('*')
          .eq('id', userRoleData.role_id)
          .single()
        
        if (!roleError && role) {
          roleData = role
        }
      }

      // Récupérer l'organisateur
      let organizerData = null
      if (userRoleData.organizer_id) {
        const { data: organizer, error: orgError } = await supabase
          .from('organizers')
          .select('*')
          .eq('id', userRoleData.organizer_id)
          .single()
        
        if (!orgError && organizer) {
          organizerData = organizer
        }
      }

      // Construire l'objet userRole avec les relations
      setUserRole({
        ...userRoleData,
        roles: roleData,
        organizer: organizerData,
      })
    } catch (error) {
      console.error('Error fetching user role:', error)
      setUserRole(null)
    }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setUserRole(null)
  }

  const value = {
    user,
    userRole,
    loading,
    signOut,
    isAuthenticated: !!user,
    isOrganizer: userRole?.roles?.name === 'organizer',
    isSuperAdmin: userRole?.roles?.name === 'super_admin',
    isProtocol: userRole?.roles?.name === 'protocol',
    isSecurity: userRole?.roles?.name === 'security',
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
