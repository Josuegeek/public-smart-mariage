import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { authService } from '../../services/authService'
import { signupSchema } from '../../utils/validations'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Loading from '../../components/common/Loading'
import { useAuth } from '../../contexts/AuthContext'
import { motion } from 'framer-motion'
import { FaEnvelope, FaLock, FaUser } from 'react-icons/fa'
import { supabase } from '../../lib/supabase'

function SignupPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signupSchema),
  })

  // Rediriger si déjà connecté
  if (user) {
    navigate('/dashboard')
    return null
  }

  const onSubmit = async (data) => {
    setLoading(true)
    setError(null)
    try {
      // Créer l'utilisateur dans Supabase Auth
      const { user: newUser, error: authError } = await authService.signUp(
        data.email,
        data.password,
        { name: data.name, phone: data.phone }
      )

      if (authError) throw authError

      // Créer l'organisateur
      // const { data: organizer, error: orgError } = await supabase
      //   .from('organizers')
      //   .insert([{ name: data.name, email: data.email, phone: data.phone }])
      //   .select()
      //   .single()

      // if (orgError) throw orgError

      // // Récupérer le rôle "organizer"
      // const { data: role, error: roleError } = await supabase
      //   .from('roles')
      //   .select('id')
      //   .eq('name', 'organizer')
      //   .single()

      // if (roleError) throw roleError

      // // Créer le lien user_roles
      // const { error: userRoleError } = await supabase
      //   .from('user_roles')
      //   .insert([
      //     {
      //       user_id: newUser.id,
      //       role_id: role.id,
      //       organizer_id: organizer.id,
      //     },
      //   ])

      //if (userRoleError) throw userRoleError

      setSuccess(true)
      console.log(newUser);
      // Ne pas rediriger automatiquement, l'utilisateur doit vérifier son email
    } catch (err) {
      setError(err.message || 'Erreur lors de l\'inscription')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-amber-50 flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center"
        >
          <div className="mb-4">
            <Link
              to="/"
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-2 justify-center"
            >
              ← Retour à l'accueil
            </Link>
          </div>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="mx-auto w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-6"
          >
            <FaEnvelope className="text-5xl text-primary-500" />
          </motion.div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Vérifiez votre email !
          </h2>
          <p className="text-gray-600 mb-4">
            Votre compte a été créé avec succès. Nous avons envoyé un email de confirmation à votre adresse.
          </p>
          <p className="text-sm text-gray-500 mb-6">
            Cliquez sur le lien dans l'email pour activer votre compte et commencer à utiliser Smart Invitation.
          </p>
          <div className="flex flex-col gap-3">
            <Link to="/auth/login">
              <Button variant="primary" className="w-full">
                J'ai vérifié mon email, me connecter
              </Button>
            </Link>
            <Link to="/">
              <Button variant="ghost" className="w-full">
                Retour à l'accueil
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 flex items-center justify-center px-4 py-12">
      {/* Effets lumineux */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-purple-500/10 rounded-full filter blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-pink-500/10 rounded-full filter blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 rounded-2xl shadow-2xl shadow-purple-500/25 p-8">
          <div className="mb-4">
            <Link
              to="/"
              className="text-sm text-purple-400 hover:text-purple-300 flex items-center gap-2 transition-colors"
            >
              ← Retour à l'accueil
            </Link>
          </div>
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">
              Inscription
            </h1>
            <p className="text-gray-300">
              Créez votre compte organisateur
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {error && (
              <div className="bg-red-900/50 border border-red-500/50 text-red-300 px-4 py-3 rounded-lg text-sm backdrop-blur-sm">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Nom complet
              </label>
              <div className="relative">
                <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
                <Input
                  type="text"
                  name="name"
                  placeholder="Votre nom"
                  register={register}
                  error={errors.name?.message}
                  className="pl-10 bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-purple-500 focus:ring-purple-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Numéro de téléphone
              </label>
              <div className="relative">
                <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
                <Input
                  type="phone"
                  name="phone"
                  placeholder="06 12 34 56 78"
                  register={register}
                  error={errors.phone?.message}
                  className="pl-10 bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-purple-500 focus:ring-purple-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Email
              </label>
              <div className="relative">
                <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
                <Input
                  type="email"
                  name="email"
                  placeholder="votre@email.com"
                  register={register}
                  error={errors.email?.message}
                  className="pl-10 bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-purple-500 focus:ring-purple-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Mot de passe
              </label>
              <div className="relative">
                <FaLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
                <Input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  register={register}
                  error={errors.password?.message}
                  className="pl-10 bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-purple-500 focus:ring-purple-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Confirmer le mot de passe
              </label>
              <div className="relative">
                <FaLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
                <Input
                  type="password"
                  name="confirmPassword"
                  placeholder="••••••••"
                  register={register}
                  error={errors.confirmPassword?.message}
                  className="pl-10 bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-purple-500 focus:ring-purple-500"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0 shadow-lg shadow-purple-500/25"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loading size="sm" />
                  Inscription en cours...
                </span>
              ) : (
                "S'inscrire"
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-400 text-sm">
              Vous avez déjà un compte ?{' '}
              <Link to="/auth/login" className="text-purple-400 hover:text-purple-300 font-medium transition-colors">
                Se connecter
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default SignupPage
