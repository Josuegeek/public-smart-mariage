import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import Header from '../../components/layout/Header'
import Footer from '../../components/layout/Footer'
import Card from '../../components/common/Card'
import { FaFileContract, FaCheckCircle, FaExclamationTriangle, FaBalanceScale, FaUserClock, FaGavel } from 'react-icons/fa'

function TermsOfServicePage() {
  const sections = [
    {
      icon: <FaFileContract className="w-8 h-8" />,
      title: 'Acceptation des Conditions',
      color: 'text-primary-600',
      bgColor: 'bg-primary-50',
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
      color: 'text-secondary-600',
      bgColor: 'bg-secondary-50',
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
      color: 'text-green-600',
      bgColor: 'bg-green-50',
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
      title: 'Restrictions d\'Utilisation',
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      content: [
        'Interdiction d\'utiliser le service pour des activités illégales',
        'Pas de spam ou d\'envoi massif non sollicité',
        'Interdiction de copier ou reverse-engineer la plateforme',
        'Pas de fausses déclarations ou usurpation d\'identité',
        'Respect des droits des tiers obligatoire'
      ]
    },
    {
      icon: <FaBalanceScale className="w-8 h-8" />,
      title: 'Propriété Intellectuelle',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      content: [
        'Smart Invitation détient tous les droits sur la plateforme',
        'Licence d\'utilisation accordée aux utilisateurs',
        'Contenu utilisateur reste propriété de l\'utilisateur',
        'Interdiction d\'utilisation commerciale sans autorisation',
        'Marques et logos déposés protégés'
      ]
    },
    {
      icon: <FaGavel className="w-8 h-8" />,
      title: 'Limitation de Responsabilité',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      content: [
        'Service fourni "en l\'état" sans garantie explicite',
        'Responsabilité limitée aux frais payés par l\'utilisateur',
        'Non-responsabilité pour pertes indirectes ou conséquentes',
        'Interruptions de service possibles pour maintenance',
        'Force majeure exclue de responsabilité'
      ]
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-secondary-600 py-16">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Conditions Générales d'Utilisation
            </h1>
            <p className="text-xl text-white/90 max-w-3xl mx-auto">
              Les règles qui régissent l'utilisation de notre plateforme de gestion d'événements.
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
            <p className="text-lg text-gray-600 max-w-4xl mx-auto leading-relaxed">
              Bienvenue sur Smart Invitation. Ces conditions générales définissent les règles 
              d'utilisation de notre service et les relations entre nous et nos utilisateurs.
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
                <Card className="h-full">
                  <div className="flex items-start gap-4">
                    <div className={`${section.bgColor} ${section.color} p-3 rounded-lg flex-shrink-0`}>
                      {section.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 mb-4">
                        {section.title}
                      </h3>
                      <ul className="space-y-2">
                        {section.content.map((item, itemIndex) => (
                          <li key={itemIndex} className="flex items-start gap-2">
                            <span className="text-primary-500 mt-1">•</span>
                            <span className="text-gray-700">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Legal Notice */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <Card className="bg-gradient-to-r from-gray-50 to-gray-100 border border-gray-200">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  Mentions Légales
                </h3>
                <div className="text-left max-w-2xl mx-auto space-y-3 text-gray-700">
                  <p><strong>Éditeur :</strong> Smart Invitation</p>
                  <p><strong>Email :</strong> contact-smartinvitation@gmail.com</p>
                  <p><strong>Téléphone :</strong> +243 816 332 364</p>
                  <p><strong>Adresse :</strong> Kinshasa, République Démocratique du Congo</p>
                  <p><strong>Hébergeur :</strong> Supabase Inc.</p>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Contact Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="mt-8"
          >
            <Card className="bg-gradient-to-r from-primary-50 to-secondary-50">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 mb-4">
                  Des Questions ?
                </h3>
                <p className="text-gray-700 mb-6">
                  Pour toute question sur nos conditions d'utilisation, n'hésitez pas à nous contacter.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <a 
                    href="mailto:contact-smartinvitation@gmail.com"
                    className="inline-flex items-center justify-center px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                  >
                    Nous Contacter
                  </a>
                  <Link 
                    to="/privacy"
                    className="inline-flex items-center justify-center px-6 py-3 bg-white text-primary-600 border border-primary-600 rounded-lg hover:bg-primary-50 transition-colors"
                  >
                    Politique de Confidentialité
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
            className="text-center mt-12 text-gray-500"
          >
            <p>Dernière mise à jour : {new Date().toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default TermsOfServicePage
