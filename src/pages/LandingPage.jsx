import { motion } from 'framer-motion'
import { Link, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import Button from '../components/common/Button'
import Card from '../components/common/Card'
import { useAuth } from '../contexts/AuthContext'
import {
  FaCalendarAlt,
  FaUsers,
  FaQrcode,
  FaWhatsapp,
  FaChartLine,
  FaShieldAlt,
  FaCheckCircle,
  FaStar,
} from 'react-icons/fa'

function LandingPage() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()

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

  const features = [
    {
      icon: <FaCalendarAlt className="w-8 h-8" />,
      title: 'Gestion d\'Événements',
      description: 'Créez et gérez vos événements en quelques clics. Interface intuitive et puissante.',
      color: 'text-primary-600',
      bgColor: 'bg-primary-50',
    },
    {
      icon: <FaUsers className="w-8 h-8" />,
      title: 'Gestion des Invités',
      description: 'Importez vos invités, assignez-les aux tables et suivez leurs confirmations en temps réel.',
      color: 'text-secondary-600',
      bgColor: 'bg-secondary-50',
    },
    {
      icon: <FaQrcode className="w-8 h-8" />,
      title: 'QR Codes Uniques',
      description: 'Générez automatiquement des QR codes uniques pour chaque invité. Accès sécurisé garanti.',
      color: 'text-primary-600',
      bgColor: 'bg-primary-50',
    },
    {
      icon: <FaWhatsapp className="w-8 h-8" />,
      title: 'Invitations WhatsApp',
      description: 'Envoyez vos invitations directement via WhatsApp avec un message personnalisé.',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      icon: <FaChartLine className="w-8 h-8" />,
      title: 'Statistiques en Temps Réel',
      description: 'Suivez les confirmations, les menus choisis et la présence de vos invités en direct.',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      icon: <FaShieldAlt className="w-8 h-8" />,
      title: 'Sécurité & Protocole',
      description: 'Contrôlez les entrées/sorties et gérez le service avec des outils dédiés au protocole.',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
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
    <div className="min-h-screen bg-white">
      <Header />

      {/* Hero Section */}
      <section className="relative py-20 md:py-32 overflow-hidden">
        {/* Image de fond */}
        <div className="absolute inset-0">
          <img
            src="/imgs/mariage-cover.jpg"
            alt="Mariage"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-black/60 via-black/40 to-black/60"></div>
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
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-secondary-600">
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
                  <Button variant="primary" size="lg" className="text-lg px-8 py-4">
                    Commencer gratuitement
                  </Button>
                </Link>
                <Link to="/auth/login">
                  <Button variant="outline" size="lg" className="text-lg px-8 py-4">
                    Se connecter
                  </Button>
                </Link>
              </motion.div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Mission & Vision Section */}
      <section id="about" className="py-20 bg-white scroll-mt-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Notre Mission</h2>
              <p className="text-lg text-gray-600 leading-relaxed">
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
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Notre Vision</h2>
              <p className="text-lg text-gray-600 leading-relaxed">
                Devenir la référence en matière de gestion d'événements, en combinant technologie moderne,
                élégance et simplicité. Nous visons à transformer chaque célébration en un moment inoubliable,
                parfaitement orchestré.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-gray-50 scroll-mt-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Fonctionnalités Complètes
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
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
                <Card hover className="h-full">
                  <div className={`${feature.bgColor} ${feature.color} w-16 h-16 rounded-lg flex items-center justify-center mb-4`}>
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Advantages Section */}
      <section id="advantages" className="py-20 bg-white scroll-mt-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-4xl font-bold text-gray-900 mb-6">
                Pourquoi choisir Smart Invitation ?
              </h2>
              <p className="text-lg text-gray-600 mb-8">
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
                    <FaCheckCircle className="text-green-500 flex-shrink-0" />
                    <span className="text-gray-700">{advantage}</span>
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
              <div className="bg-gradient-to-br from-primary-500 to-secondary-500 rounded-2xl p-8 text-white">
                <h3 className="text-2xl font-bold mb-4">Prêt à commencer ?</h3>
                <p className="mb-6">
                  Rejoignez des centaines d'organisateurs qui font confiance à Smart Invitation.
                </p>
                {!isAuthenticated && (
                  <Link to="/auth/signup">
                    <Button variant="secondary" size="lg" className="w-full">
                      Créer mon compte gratuitement
                    </Button>
                  </Link>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-20 bg-gray-50 scroll-mt-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Ce que disent nos clients
            </h2>
            <p className="text-xl text-gray-600">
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
                <Card hover className="h-full">
                  <div className="flex items-center gap-3 mb-4">
                    <img
                      src={testimonial.image}
                      alt={testimonial.name}
                      className="w-12 h-12 rounded-full"
                    />
                    <div>
                      <h4 className="font-bold text-gray-900">{testimonial.name}</h4>
                      <p className="text-sm text-gray-600">{testimonial.role}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 mb-3">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <FaStar key={i} className="text-secondary-500" />
                    ))}
                  </div>
                  <p className="text-gray-700 italic">"{testimonial.text}"</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!isAuthenticated && (
        <section id="cta" className="py-20 bg-gradient-to-r from-primary-600 to-secondary-600 scroll-mt-20">
          <div className="container mx-auto px-4 text-center">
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
                <Button variant="secondary" size="lg" className="text-lg px-8 py-4">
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
