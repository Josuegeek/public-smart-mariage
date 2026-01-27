import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import Header from '../../components/layout/Header'
import Footer from '../../components/layout/Footer'
import Card from '../../components/common/Card'
import { FaShieldAlt, FaUserShield, FaLock, FaEye, FaDatabase, FaEnvelope } from 'react-icons/fa'

function PrivacyPolicyPage() {
  const sections = [
    {
      icon: <FaUserShield className="w-8 h-8" />,
      title: 'Collecte des Données',
      color: 'text-purple-400',
      bgColor: 'bg-purple-900/30',
      borderColor: 'border-purple-500/30',
      content: [
        'Nous collectons uniquement les informations nécessaires à la gestion de vos événements',
        'Données personnelles : nom, email, numéro de téléphone, adresse',
        'Informations événementielles : type d\'événement, date, lieu, invités',
        'Données de connexion et d\'utilisation pour améliorer nos services'
      ]
    },
    {
      icon: <FaDatabase className="w-8 h-8" />,
      title: 'Utilisation des Données',
      color: 'text-pink-400',
      bgColor: 'bg-pink-900/30',
      borderColor: 'border-pink-500/30',
      content: [
        'Gestion et organisation de vos événements',
        'Communication avec vos invités via WhatsApp',
        'Génération de QR codes et invitations personnalisées',
        'Statistiques et rapports pour optimiser vos événements',
        'Amélioration continue de nos services'
      ]
    },
    {
      icon: <FaLock className="w-8 h-8" />,
      title: 'Protection des Données',
      color: 'text-green-400',
      bgColor: 'bg-green-900/30',
      borderColor: 'border-green-500/30',
      content: [
        'Chiffrement de bout en bout avec SSL/TLS',
        'Hébergement sécurisé sur Supabase avec RLS (Row Level Security)',
        'Contrôle d\'accès basé sur les rôles utilisateurs',
        'Sauvegardes régulières et sécurisées',
        'Conformité RGPD et régulations locales'
      ]
    },
    {
      icon: <FaEye className="w-8 h-8" />,
      title: 'Vos Droits',
      color: 'text-blue-400',
      bgColor: 'bg-blue-900/30',
      borderColor: 'border-blue-500/30',
      content: [
        'Droit d\'accès à vos données personnelles',
        'Droit de rectification des informations inexactes',
        'Droit à la suppression de vos données (sauf obligations légales)',
        'Droit à la portabilité de vos données',
        'Droit de limitation du traitement'
      ]
    },
    {
      icon: <FaEnvelope className="w-8 h-8" />,
      title: 'Partage des Données',
      color: 'text-purple-400',
      bgColor: 'bg-purple-900/30',
      borderColor: 'border-purple-500/30',
      content: [
        'Nous ne vendons jamais vos données à des tiers',
        'Partage uniquement avec votre consentement explicite',
        'Sous-traitants vérifiés pour les services essentiels',
        'Autorités légales uniquement sur demande justifiée',
        'Transparence totale sur tous les partages'
      ]
    },
    {
      icon: <FaShieldAlt className="w-8 h-8" />,
      title: 'Conservation des Données',
      color: 'text-orange-400',
      bgColor: 'bg-orange-900/30',
      borderColor: 'border-orange-500/30',
      content: [
        'Durée de conservation limitée au nécessaire',
        'Suppression automatique après la période légale',
        'Archivage sécurisé des données importantes',
        'Suppression sur demande de l\'utilisateur',
        'Respect des délais légaux de conservation'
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
              Politique de Confidentialité
            </h1>
            <p className="text-xl text-white/90 max-w-3xl mx-auto">
              Votre confidentialité est notre priorité. Découvrez comment nous protégeons et utilisons vos données.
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
              Chez Smart Invitation, nous nous engageons à protéger la vie privée de nos utilisateurs. 
              Cette politique décrit en toute transparence comment nous collectons, utilisons, 
              protégeons et partageons vos informations personnelles.
            </p>
          </motion.div>

          {/* Policy Sections Grid */}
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
                  Des Questions ?
                </h3>
                <p className="text-gray-300 mb-6">
                  Notre équipe est à votre disposition pour toute question concernant notre politique de confidentialité.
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

export default PrivacyPolicyPage
