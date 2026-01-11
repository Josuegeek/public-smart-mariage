import { supabase } from '../lib/supabase'

/**
 * Service d'authentification
 */
export const authService = {
  /**
   * Connexion avec email et mot de passe
   */
  signIn: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    if (error) throw error
    return data
  },

  /**
   * Inscription d'un nouvel utilisateur
   */
  signUp: async (email, password, metadata = {}) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata,
        emailRedirectTo: `${window.location.origin}/auth/verify-email`,
      },
    })
    if (error) throw error
    return data
  },

  /**
   * Vérifie un token OTP (pour la vérification d'email)
   */
  verifyOtp: async (token, type = 'signup') => {
    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: token,
      type: type,
    })
    if (error) throw error
    return data
  },

  /**
   * Déconnexion
   */
  signOut: async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  /**
   * Réinitialisation du mot de passe
   */
  resetPassword: async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    })
    if (error) throw error
  },

  /**
   * Mise à jour du mot de passe
   */
  updatePassword: async (newPassword) => {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    })
    if (error) throw error
  },

  /**
   * Récupère la session actuelle
   */
  getSession: async () => {
    const { data, error } = await supabase.auth.getSession()
    if (error) throw error
    return data.session
  },

  /**
   * Récupère l'utilisateur actuel
   */
  getUser: async () => {
    const { data, error } = await supabase.auth.getUser()
    if (error) throw error
    return data.user
  },
}
