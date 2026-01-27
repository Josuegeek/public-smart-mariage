import { motion } from 'framer-motion'
import { Link, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import Button from '../components/common/Button'
import Card from '../components/common/Card'
import ModelCard from '../components/models/ModelCard'
import { useAuth } from '../contexts/AuthContext'
import { modelsService } from '../services/modelsService'
import Loading from '../components/common/Loading'
import {
  FaCalendarAlt,
  FaUsers,
  FaQrcode,
  FaWhatsapp,
  FaChartLine,
  FaShieldAlt,
  FaCheckCircle,
  FaStar,
  FaHeart,
  FaCrown,
} from 'react-icons/fa'

function LandingPage() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  const [featuredModels, setFeaturedModels] = useState([])
  const [modelsLoading, setModelsLoading] = useState(true)

  // Gérer le scroll vers les ancres au chargement de la page
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.substring(1) // Enlever le #
      setTimeout(() => {
        const element = document.getElementById(id)
        if (element) {
          const headerOffset = 80
          const elementPosition = element.getBoundingClientRect().top
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset

          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          })
        }
      }, 100)
    }
  }, [location.hash])

  // Charger les modèles en vedette
  useEffect(() => {
    const loadFeaturedModels = async () => {
      try {
        const models = await modelsService.getFeaturedModels()
        setFeaturedModels(models)
      } catch (error) {
        console.error('Erreur lors du chargement des modèles:', error)
        // Données de test en cas d'erreur
        setFeaturedModels([
          {
            id: 1,
            name: 'Élégance Royale',
            category: 'Classique',
            price: 299,
            image_url: '/api/placeholder/400/300',
            rating: 4.9,
            description: 'Modèle classique et sophistiqué pour un mariage digne des contes de fées.',
            tags: ['Classique', 'Or', 'Luxe']
          },
          {
            id: 2,
            name: 'Romance Moderne',
            category: 'Moderne',
            price: 249,
            image_url: '/api/placeholder/400/300',
            rating: 4.8,
            description: 'Design contemporain avec une touche de romantisme intemporel.',
            tags: ['Moderne', 'Minimaliste', 'Élégant']
          },
          {
            id: 3,
            name: 'Jardin Secret',
            category: 'Nature',
            price: 199,
            image_url: '/api/placeholder/400/300',
            rating: 4.7,
            description: 'Invitation inspirée par la beauté naturelle des jardins secrets.',
            tags: ['Nature', 'Fleurs', 'Vert']
          }
        ])
      } finally {
        setModelsLoading(false)
      }
    }

    loadFeaturedModels()
  }, [])

  const features = [
    {
      icon: <FaCalendarAlt className="w-8 h-8" />,
      title: 'Gestion d\'Événements',
      description: 'Créez et gérez vos événements en quelques clics. Interface intuitive et puissante.',
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/20',
      borderColor: 'border-purple-500/30',
    },
    {
      icon: <FaUsers className="w-8 h-8" />,
      title: 'Gestion des Invités',
      description: 'Importez vos invités, assignez-les aux tables et suivez leurs confirmations en temps réel.',
      color: 'text-pink-400',
      bgColor: 'bg-pink-500/20',
      borderColor: 'border-pink-500/30',
    },
    {
      icon: <FaQrcode className="w-8 h-8" />,
      title: 'QR Codes Uniques',
      description: 'Générez automatiquement des QR codes uniques pour chaque invité. Accès sécurisé garanti.',
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/20',
      borderColor: 'border-blue-500/30',
    },
    {
      icon: <FaWhatsapp className="w-8 h-8" />,
      title: 'Invitations WhatsApp',
      description: 'Envoyez vos invitations directement via WhatsApp avec un message personnalisé.',
      color: 'text-green-400',
      bgColor: 'bg-green-500/20',
      borderColor: 'border-green-500/30',
    },
    {
      icon: <FaChartLine className="w-8 h-8" />,
      title: 'Statistiques en Temps Réel',
      description: 'Suivez les confirmations, les menus choisis et la présence de vos invités en direct.',
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-500/20',
      borderColor: 'border-yellow-500/30',
    },
    {
      icon: <FaShieldAlt className="w-8 h-8" />,
      title: 'Sécurité & Protocole',
      description: 'Contrôlez les entrées/sorties et gérez le service avec des outils dédiés au protocole.',
      color: 'text-red-400',
      bgColor: 'bg-red-500/20',
      borderColor: 'border-red-500/30',
    },
  ]

  const testimonials = [
    {
      name: 'Marie Dubois',
      role: 'Organisatrice de mariages',
      image: 'https://ui-avatars.com/api/?name=Marie+Dubois&background=3B82F6&color=fff',
      text: 'Smart Invitation a révolutionné ma façon de gérer les événements. Tout est si simple et professionnel !',
      rating: 5,
    },
    {
      name: 'Jean Martin',
      role: 'Événementiel',
      image: 'https://ui-avatars.com/api/?name=Jean+Martin&background=F59E0B&color=fff',
      text: 'L\'envoi automatique des invitations via WhatsApp et le suivi en temps réel sont des fonctionnalités incroyables.',
      rating: 5,
    },
    {
      name: 'Sophie Laurent',
      role: 'Organisatrice',
      image: 'https://ui-avatars.com/api/?name=Sophie+Laurent&background=8B5CF6&color=fff',
      text: 'Mes clients adorent les invitations personnalisées avec QR code. C\'est moderne et élégant !',
      rating: 5,
    },
  ]

  const advantages = [
    'Gestion complète en un seul endroit',
    'Invitations personnalisées avec QR codes',
    'Envoi automatique via WhatsApp',
    'Suivi en temps réel des confirmations',
    'Gestion des menus et tables',
    'Contrôle d\'accès sécurisé',
    'Statistiques détaillées',
    'Interface intuitive et moderne',
  ]

  return (
    <div className="min-h-screen bg-gray-900">
      <Header />

      {/* Hero Section */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        {/* Background avec effets lumineux */}
        <div className="absolute inset-0">
          <img
            src="/imgs/mariage-cover.jpg"
            alt="Mariage"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/60 to-black/80"></div>
        </div>
        
        {/* Effets lumineux animés */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
          <div className="absolute top-40 right-10 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>
          <div className="absolute bottom-20 left-1/2 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '4s' }}></div>
        </div>
        
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="text-5xl md:text-7xl font-bold text-white mb-6 drop-shadow-lg"
            >
              Organisez vos{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400">
                Mariages
              </span>{' '}
              avec Élégance
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="text-xl md:text-2xl text-white/90 mb-8 drop-shadow-md"
            >
              La solution complète pour gérer vos événements, invités, menus et sécurité en un seul endroit.
            </motion.p>
            {!isAuthenticated && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.8 }}
                className="flex flex-col sm:flex-row gap-4 justify-center"
              >
                <Link to="/auth/signup">
                  <Button variant="primary" size="lg" className="text-lg px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0 shadow-lg shadow-purple-500/25">
                    Commencer gratuitement
                  </Button>
                </Link>
                <Link to="/auth/login">
                  <Button variant="outline" size="lg" className="text-lg px-8 py-4 border-white/20 text-white hover:bg-white/10 hover:border-white/30">
                    Se connecter
                  </Button>
                </Link>
              </motion.div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Modèles d'Invitations Section */}
      <section id="models" className="py-20 bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 scroll-mt-20">
        {/* Effets lumineux */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full filter blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-pink-500/10 rounded-full filter blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          {/* Header de la section */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <div className="flex items-center justify-center gap-3 mb-6">
              <FaCrown className="text-4xl text-purple-400" />
              <h2 className="text-4xl md:text-5xl font-bold text-white">
                Modèles d'Invitations
              </h2>
              <FaCrown className="text-4xl text-purple-400" />
            </div>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-4">
              Choisissez parmi notre collection exclusive de modèles d'invitations
            </p>
            <p className="text-lg text-purple-400 font-medium">
              Des designs uniques pour rendre votre mariage inoubliable
            </p>
          </motion.div>

          {/* Loading state */}
          {modelsLoading ? (
            <div className="flex justify-center items-center py-12">
              <Loading size="lg" />
            </div>
          ) : (
            <>
              {/* Grille des modèles */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                {featuredModels.map((model, index) => (
                  <ModelCard key={model.id} model={model} index={index} />
                ))}
              </div>

              {/* Bouton voir tous */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="text-center"
              >
                <Link to="/models">
                  <Button 
                    variant="secondary" 
                    size="lg" 
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white border-0 shadow-lg shadow-purple-500/25 px-8 py-4 text-lg"
                  >
                    Découvrir tous les modèles
                  </Button>
                </Link>
              </motion.div>
            </>
          )}
        </div>
      </section>

      {/* Mission & Vision Section */}
      <section id="about" className="py-20 bg-gray-800 scroll-mt-20">
        {/* Effets lumineux subtils */}
        <div className="absolute inset-0">
          <div className="absolute top-0 left-1/4 w-64 h-64 bg-purple-500/10 rounded-full filter blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-blue-500/10 rounded-full filter blur-3xl"></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid md:grid-cols-2 gap-12 max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-gray-900/50 backdrop-blur-sm p-8 rounded-2xl border border-gray-700/50"
            >
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center mb-4">
                <span className="text-white text-xl">🎯</span>
              </div>
              <h2 className="text-3xl font-bold text-white mb-4">Notre Mission</h2>
              <p className="text-lg text-gray-300 leading-relaxed">
                Simplifier l'organisation des mariages et événements en offrant une plateforme intuitive,
                moderne et complète. Nous croyons que chaque événement mérite d'être parfaitement organisé,
                sans stress ni complication.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-gray-900/50 backdrop-blur-sm p-8 rounded-2xl border border-gray-700/50"
            >
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center mb-4">
                <span className="text-white text-xl">👁️</span>
              </div>
              <h2 className="text-3xl font-bold text-white mb-4">Notre Vision</h2>
              <p className="text-lg text-gray-300 leading-relaxed">
                Devenir la référence en matière de gestion d'événements, en combinant technologie moderne,
                élégance et simplicité. Nous visons à transformer chaque célébration en un moment inoubliable,
                parfaitement orchestré.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-gray-900 scroll-mt-20">
        {/* Effets lumineux */}
        <div className="absolute inset-0">
          <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-purple-500/5 rounded-full filter blur-3xl"></div>
          <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-pink-500/5 rounded-full filter blur-3xl"></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Fonctionnalités Complètes
            </h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Tout ce dont vous avez besoin pour organiser un événement parfait
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
              >
                <div className={`bg-gray-800/50 backdrop-blur-sm border ${feature.borderColor} rounded-2xl p-6 h-full hover:bg-gray-800/70 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-purple-500/10`}>
                  <div className={`${feature.bgColor} ${feature.color} w-16 h-16 rounded-xl flex items-center justify-center mb-4 border ${feature.borderColor}`}>
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                  <p className="text-gray-300">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Advantages Section */}
      <section id="advantages" className="py-20 bg-gray-800 scroll-mt-20">
        {/* Effets lumineux */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/3 w-80 h-80 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-full filter blur-3xl"></div>
          <div className="absolute bottom-1/4 right-1/3 w-80 h-80 bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-full filter blur-3xl"></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid md:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-4xl font-bold text-white mb-6">
                Pourquoi choisir Smart Invitation ?
              </h2>
              <p className="text-lg text-gray-300 mb-8">
                Une plateforme complète qui simplifie chaque aspect de l'organisation de vos événements.
              </p>
              <ul className="space-y-4">
                {advantages.map((advantage, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <div className="w-6 h-6 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full flex items-center justify-center flex-shrink-0">
                      <FaCheckCircle className="text-white text-xs" />
                    </div>
                    <span className="text-gray-200">{advantage}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              <div className="bg-gradient-to-br from-purple-600 via-pink-600 to-blue-600 rounded-2xl p-8 text-white shadow-2xl shadow-purple-500/25">
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-2xl"></div>
                <div className="relative z-10">
                  <h3 className="text-2xl font-bold mb-4">Prêt à commencer ?</h3>
                  <p className="mb-6">
                    Rejoignez des centaines d'organisateurs qui font confiance à Smart Invitation.
                  </p>
                  {!isAuthenticated && (
                    <Link to="/auth/signup">
                      <Button variant="secondary" size="lg" className="w-full bg-white/20 hover:bg-white/30 border-white/30 text-white backdrop-blur-sm">
                        Créer mon compte gratuitement
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-20 bg-gray-900 scroll-mt-20">
        {/* Effets lumineux */}
        <div className="absolute inset-0">
          <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-gradient-to-r from-yellow-500/5 to-orange-500/5 rounded-full filter blur-3xl"></div>
          <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-gradient-to-r from-pink-500/5 to-purple-500/5 rounded-full filter blur-3xl"></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Ce que disent nos clients
            </h2>
            <p className="text-xl text-gray-300">
              Des organisateurs satisfaits qui nous font confiance
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2, duration: 0.6 }}
              >
                <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6 h-full hover:bg-gray-800/70 transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-yellow-500/10">
                  <div className="flex items-center gap-3 mb-4">
                    <img
                      src={testimonial.image}
                      alt={testimonial.name}
                      className="w-12 h-12 rounded-full border-2 border-gray-600"
                    />
                    <div>
                      <h4 className="font-bold text-white">{testimonial.name}</h4>
                      <p className="text-sm text-gray-400">{testimonial.role}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 mb-3">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <FaStar key={i} className="text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-gray-300 italic">"{testimonial.text}"</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!isAuthenticated && (
        <section id="cta" className="py-20 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 scroll-mt-20">
          {/* Effets lumineux intenses */}
          <div className="absolute inset-0">
            <div className="absolute top-0 left-1/4 w-64 h-64 bg-white/10 rounded-full filter blur-3xl animate-pulse"></div>
            <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-white/10 rounded-full filter blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
            <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-white/5 rounded-full filter blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
          </div>
          
          <div className="container mx-auto px-4 text-center relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
                Prêt à organiser votre prochain événement ?
              </h2>
              <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
                Rejoignez-nous dès aujourd'hui et découvrez comment simplifier l'organisation de vos mariages.
              </p>
              <Link to="/auth/signup">
                <Button variant="secondary" size="lg" className="text-lg px-8 py-4 bg-white text-purple-600 hover:bg-gray-100 hover:text-purple-700 border-0 shadow-xl shadow-white/25">
                  Commencer maintenant
                </Button>
              </Link>
            </motion.div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  )
}

export default LandingPage
