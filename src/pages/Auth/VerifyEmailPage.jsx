import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import Button from '../../components/common/Button'
import Loading from '../../components/common/Loading'
import { motion } from 'framer-motion'
import { FaCheckCircle, FaTimesCircle, FaEnvelope } from 'react-icons/fa'

function VerifyEmailPage() {
  const navigate = useNavigate()
  const [status, setStatus] = useState('loading') // loading, success, error, expired
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)

  // Fonction pour parser les paramètres du hash
  const parseHashParams = () => {
    const hash = window.location.hash.substring(1) // Enlever le #
    const params = {}
    
    if (hash) {
      hash.split('&').forEach((param) => {
        const [key, value] = param.split('=')
        if (key && value) {
          params[key] = decodeURIComponent(value)
        }
      })
    }
    
    return params
  }

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        // Récupérer les paramètres depuis le hash (Supabase utilise le hash)
        const hashParams = parseHashParams()
        
        // Vérifier s'il y a des erreurs dans le hash
        if (hashParams.error) {
          const errorCode = hashParams.error_code
          const errorDescription = hashParams.error_description || hashParams.error
          
          if (errorCode === 'otp_expired' || errorDescription?.includes('expired') || errorDescription?.includes('invalid')) {
            setStatus('expired')
            setMessage('Ce lien de confirmation a expiré ou est invalide. Veuillez demander un nouveau lien.')
          } else {
            setStatus('error')
            setMessage(errorDescription || 'Erreur lors de la vérification de l\'email.')
          }
          setLoading(false)
          return
        }

        // Récupérer le token depuis le hash
        const token = hashParams.token || hashParams.access_token
        const type = hashParams.type

        // Si pas de token, vérifier si l'utilisateur est déjà connecté (lien déjà utilisé)
        if (!token) {
          // Vérifier la session actuelle
          const { data: { session } } = await supabase.auth.getSession()
          if (session?.user) {
            setStatus('success')
            setMessage('Votre email a déjà été vérifié ! Vous êtes connecté.')
            setTimeout(() => {
              navigate('/dashboard')
            }, 2000)
            setLoading(false)
            return
          }
          
          setStatus('error')
          setMessage('Token manquant. Le lien de confirmation est invalide.')
          setLoading(false)
          return
        }

        // Supabase gère automatiquement la vérification via le hash
        // On attend un peu pour que Supabase traite le hash
        await new Promise(resolve => setTimeout(resolve, 500))
        
        // Vérifier la session après que Supabase ait traité le hash
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        
        if (sessionError) {
          setStatus('error')
          setMessage('Erreur lors de la vérification de la session.')
          setLoading(false)
          return
        }

        // Si une session existe, la vérification a réussi
        if (session?.user) {
          setStatus('success')
          setMessage('Votre email a été vérifié avec succès ! Vous pouvez maintenant utiliser votre compte.')
          
          // Rediriger vers le dashboard après 2 secondes
          setTimeout(() => {
            navigate('/dashboard')
          }, 2000)
        } else {
          // Pas de session, essayer de vérifier manuellement avec le token
          if (token) {
            const { data, error } = await supabase.auth.verifyOtp({
              token_hash: token,
              type: type || 'signup',
            })

            if (error) {
              if (error.message?.includes('expired') || error.message?.includes('invalid') || error.code === 'otp_expired') {
                setStatus('expired')
                setMessage('Ce lien de confirmation a expiré ou est invalide. Veuillez demander un nouveau lien.')
              } else {
                setStatus('error')
                setMessage(error.message || 'Erreur lors de la vérification de l\'email.')
              }
              setLoading(false)
              return
            }

            if (data?.user) {
              setStatus('success')
              setMessage('Votre email a été vérifié avec succès !')
              setTimeout(() => {
                navigate('/dashboard')
              }, 2000)
            } else {
              setStatus('error')
              setMessage('Erreur lors de la vérification.')
            }
          } else {
            setStatus('error')
            setMessage('Token manquant. Le lien de confirmation est invalide.')
          }
        }
      } catch (err) {
        console.error('Error verifying email:', err)
        setStatus('error')
        setMessage('Une erreur inattendue s\'est produite. Veuillez réessayer.')
      } finally {
        setLoading(false)
      }
    }

    verifyEmail()
  }, [navigate])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-amber-50 flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center"
        >
          <Loading size="lg" />
          <p className="mt-4 text-gray-600">Vérification de votre email en cours...</p>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-amber-50 flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="mb-4">
            <Link
              to="/"
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-2"
            >
              ← Retour à l'accueil
            </Link>
          </div>

          <div className="text-center">
            {status === 'success' && (
              <>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  className="mx-auto w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6"
                >
                  <FaCheckCircle className="text-5xl text-green-500" />
                </motion.div>
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                  Email vérifié !
                </h1>
                <p className="text-gray-600 mb-6">
                  {message}
                </p>
                <p className="text-sm text-gray-500 mb-6">
                  Redirection automatique vers la page de connexion dans quelques secondes...
                </p>
                <div className="flex flex-col gap-3">
                  <Link to="/auth/login">
                    <Button variant="primary" className="w-full">
                      Se connecter maintenant
                    </Button>
                  </Link>
                  <Link to="/">
                    <Button variant="ghost" className="w-full">
                      Retour à l'accueil
                    </Button>
                  </Link>
                </div>
              </>
            )}

            {status === 'error' && (
              <>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  className="mx-auto w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mb-6"
                >
                  <FaTimesCircle className="text-5xl text-red-500" />
                </motion.div>
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                  Erreur de vérification
                </h1>
                <p className="text-gray-600 mb-6">
                  {message}
                </p>
                <div className="flex flex-col gap-3">
                  <Link to="/auth/signup">
                    <Button variant="primary" className="w-full">
                      Créer un nouveau compte
                    </Button>
                  </Link>
                  <Link to="/auth/login">
                    <Button variant="outline" className="w-full">
                      Se connecter
                    </Button>
                  </Link>
                  <Link to="/">
                    <Button variant="ghost" className="w-full">
                      Retour à l'accueil
                    </Button>
                  </Link>
                </div>
              </>
            )}

            {status === 'expired' && (
              <>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  className="mx-auto w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mb-6"
                >
                  <FaEnvelope className="text-5xl text-yellow-500" />
                </motion.div>
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                  Lien expiré
                </h1>
                <p className="text-gray-600 mb-6">
                  {message}
                </p>
                <p className="text-sm text-gray-500 mb-6">
                  Vous pouvez demander un nouveau lien de confirmation en vous connectant ou en créant un nouveau compte.
                </p>
                <div className="flex flex-col gap-3">
                  <Link to="/auth/login">
                    <Button variant="primary" className="w-full">
                      Se connecter
                    </Button>
                  </Link>
                  <Link to="/auth/signup">
                    <Button variant="outline" className="w-full">
                      Créer un nouveau compte
                    </Button>
                  </Link>
                  <Link to="/">
                    <Button variant="ghost" className="w-full">
                      Retour à l'accueil
                    </Button>
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default VerifyEmailPage
