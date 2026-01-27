import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import Header from '../../components/layout/Header'
import Footer from '../../components/layout/Footer'
import Card from '../../components/common/Card'
import { FaFileContract, FaCheckCircle, FaExclamationTriangle, FaBalanceScale, FaUserClock, FaGavel, FaEnvelope } from 'react-icons/fa'

function TermsOfServicePage() {
  const sections = [
    {
      icon: <FaFileContract className="w-8 h-8" />,
      title: 'Acceptation des Conditions',
      color: 'text-purple-400',
      bgColor: 'bg-purple-900/30',
      borderColor: 'border-purple-500/30',
      content: [
        'L\'utilisation de Smart Invitation constitue acceptation de ces conditions',
        'Les conditions s\'appliquent à tous les utilisateurs du service',
        'Nous nous réservons le droit de modifier ces conditions à tout moment',
        'Les modifications seront notifiées aux utilisateurs',
        'Continuation d\'utilisation après modification = acceptation'
      ]
    },
    {
      icon: <FaUserClock className="w-8 h-8" />,
      title: 'Description du Service',
      color: 'text-pink-400',
      bgColor: 'bg-pink-900/30',
      borderColor: 'border-pink-500/30',
      content: [
        'Plateforme de gestion d\'événements et de mariages',
        'Génération d\'invitations et de QR codes',
        'Gestion des invités et des tables',
        'Communication via WhatsApp',
        'Statistiques et rapports en temps réel'
      ]
    },
    {
      icon: <FaCheckCircle className="w-8 h-8" />,
      title: 'Responsabilités Utilisateur',
      color: 'text-green-400',
      bgColor: 'bg-green-900/30',
      borderColor: 'border-green-500/30',
      content: [
        'Fournir des informations exactes et véridiques',
        'Respecter la vie privée des invités',
        'Utiliser le service conformément aux lois applicables',
        'Ne pas partager les identifiants de connexion',
        'Signaler toute activité suspecte'
      ]
    },
    {
      icon: <FaExclamationTriangle className="w-8 h-8" />,
      title: 'Limitations de Responsabilité',
      color: 'text-orange-400',
      bgColor: 'bg-orange-900/30',
      borderColor: 'border-orange-500/30',
      content: [
        'Service fourni "en l\'état" sans garantie',
        'Non-responsabilité en cas d\'interruption de service',
        'Limitation des dommages directs et indirects',
        'Utilisation à vos propres risques',
        'Exclusion de responsabilité pour les contenus tiers'
      ]
    },
    {
      icon: <FaBalanceScale className="w-8 h-8" />,
      title: 'Propriété Intellectuelle',
      color: 'text-blue-400',
      bgColor: 'bg-blue-900/30',
      borderColor: 'border-blue-500/30',
      content: [
        'Smart Invitation conserve tous les droits sur la plateforme',
        'Contenu généré par l\'utilisateur reste sa propriété',
        'Licence d\'utilisation accordée pour le service',
        'Interdiction de reproduction ou de reverse engineering',
        'Marques et logos protégés'
      ]
    },
    {
      icon: <FaGavel className="w-8 h-8" />,
      title: 'Résolution des Litiges',
      color: 'text-red-400',
      bgColor: 'bg-red-900/30',
      borderColor: 'border-red-500/30',
      content: [
        'Litiges soumis à la juridiction française',
        'Médiation avant toute action en justice',
        'Notification par écrit recommandé',
        'Délai de réponse de 30 jours',
        'Application des lois de protection du consommateur'
      ]
    }
  ]

  return (
    <div className="min-h-screen bg-gray-900">
      <Header />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 py-16">
        {/* Effets lumineux */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-64 h-64 bg-white/10 rounded-full filter blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-64 h-64 bg-white/10 rounded-full filter blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        </div>
        
        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Conditions Générales d'Utilisation
            </h1>
            <p className="text-xl text-white/90 max-w-3xl mx-auto">
              Les règles et conditions régissant l'utilisation de notre plateforme de gestion d'événements.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          {/* Introduction */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <p className="text-lg text-gray-300 max-w-4xl mx-auto leading-relaxed">
              En utilisant Smart Invitation, vous acceptez de respecter les conditions générales d'utilisation ci-dessous. 
              Ces conditions visent à protéger à la fois nos utilisateurs et notre plateforme.
            </p>
          </motion.div>

          {/* Terms Sections Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {sections.map((section, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Card dark className="h-full hover:scale-105 transition-all duration-300">
                  <div className="flex items-start gap-4">
                    <div className={`${section.bgColor} ${section.color} p-3 rounded-lg flex-shrink-0 border ${section.borderColor}`}>
                      {section.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-white mb-4">
                        {section.title}
                      </h3>
                      <ul className="space-y-2">
                        {section.content.map((item, itemIndex) => (
                          <li key={itemIndex} className="flex items-start gap-2">
                            <span className="text-purple-400 mt-1">•</span>
                            <span className="text-gray-300">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Contact Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <Card dark className="bg-gradient-to-r from-purple-900/50 to-pink-900/50 border border-purple-500/30">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-white mb-4">
                  Des Questions sur nos Conditions ?
                </h3>
                <p className="text-gray-300 mb-6">
                  Notre équipe est à votre disposition pour toute question concernant nos conditions d'utilisation.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <a 
                    href="mailto:contact-smartinvitation@gmail.com"
                    className="inline-flex items-center justify-center px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg shadow-purple-500/25"
                  >
                    <FaEnvelope className="mr-2" />
                    Nous Contacter
                  </a>
                  <Link 
                    to="/"
                    className="inline-flex items-center justify-center px-6 py-3 bg-gray-800 text-purple-400 border border-purple-500/30 rounded-lg hover:bg-gray-700 hover:text-purple-300 transition-all duration-300"
                  >
                    Retour à l'Accueil
                  </Link>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Last Updated */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="text-center mt-12"
          >
            <p className="text-gray-400 text-sm">
              Dernière mise à jour : {new Date().toLocaleDateString('fr-FR', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default TermsOfServicePage
