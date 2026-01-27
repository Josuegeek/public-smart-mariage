import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import Header from '../../components/layout/Header'
import Footer from '../../components/layout/Footer'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import Loading from '../../components/common/Loading'
import { modelsService } from '../../services/modelsService'
import { useAuth } from '../../contexts/AuthContext'
import {
  FaHeart,
  FaStar,
  FaShare,
  FaDownload,
  FaArrowLeft,
  FaCrown,
  FaCheckCircle,
  FaPalette,
  FaEnvelope,
  FaWhatsapp
} from 'react-icons/fa'

function ModelDetailPage() {
  const { id } = useParams()
  const { isAuthenticated } = useAuth()
  const [model, setModel] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [isFavorite, setIsFavorite] = useState(false)

  useEffect(() => {
    const loadModel = async () => {
      try {
        const modelData = await modelsService.getModelById(id)
        setModel(modelData)
      } catch (error) {
        console.error('Erreur lors du chargement du modèle:', error)
        // Données de test en cas d'erreur
        setModel({
          id: parseInt(id),
          name: 'Élégance Royale',
          category: 'Classique',
          price: 299,
          image_url: '/api/placeholder/800/600',
          rating: 4.9,
          description: 'Modèle classique et sophistiqué pour un mariage digne des contes de fées. Ce design intemporel combine élégance et modernité pour créer une invitation inoubliable.',
          tags: ['Classique', 'Or', 'Luxe'],
          is_featured: true,
          welcome_message: 'Avec tout l\'honneur et la joie que nous vous devons, nous vous informons que vous êtes invités à célébrer notre mariage. Votre présence serait le plus beau des cadeaux.',
          whatsapp_message: 'Cher {guest}, avec tout l\'honneur qu\'on vous doit, nous vous informons que vous êtes invités à notre mariage. La cérémonie aura lieu le {date} à {lieu}. Confirmez votre présence via ce lien: {link}',
          features: [
            'Design personnalisable',
            'Impression haute qualité',
            'Enveloppes assorties',
            'QR code intégré',
            'Support client dédié'
          ],
          specifications: {
            format: 'A6 (105x148mm)',
            papier: 'Carton premium 300g',
            impression: 'Quadrichromie',
            finition: 'Brillant ou mat',
            delai: '5-7 jours ouvrés'
          },
          images: [
            '/api/placeholder/800/600',
            '/api/placeholder/800/600',
            '/api/placeholder/800/600'
          ]
        })
      } finally {
        setLoading(false)
      }
    }

    loadModel()
  }, [id])

  const handleOrder = () => {
    if (!isAuthenticated) {
      // Rediriger vers login avec retour
      window.location.href = `/auth/login?redirect=/models/${id}`
      return
    }
    
    // Logique de commande
    console.log('Commander le modèle:', model.id)
  }

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite)
  }

  const shareModel = () => {
    if (navigator.share) {
      navigator.share({
        title: model.name,
        text: `Découvrez ce magnifique modèle d'invitation: ${model.name}`,
        url: window.location.href
      })
    } else {
      // Fallback: copier le lien
      navigator.clipboard.writeText(window.location.href)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900">
        <Header />
        <div className="flex justify-center items-center py-20">
          <Loading size="lg" />
        </div>
      </div>
    )
  }

  if (!model) {
    return (
      <div className="min-h-screen bg-gray-900">
        <Header />
        <div className="container mx-auto px-4 py-20">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-white mb-4">Modèle non trouvé</h1>
            <p className="text-gray-300 mb-8">Le modèle que vous recherchez n'existe pas.</p>
            <Link to="/models">
              <Button variant="outline">Retour aux modèles</Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <Header />
      
      {/* Breadcrumb */}
      <section className="py-4 bg-gray-800/50">
        <div className="container mx-auto px-4">
          <nav className="flex items-center gap-2 text-sm">
            <Link to="/" className="text-gray-400 hover:text-white">Accueil</Link>
            <span className="text-gray-600">/</span>
            <Link to="/models" className="text-gray-400 hover:text-white">Modèles</Link>
            <span className="text-gray-600">/</span>
            <span className="text-white">{model.name}</span>
          </nav>
        </div>
      </section>

      {/* Hero Section */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Images */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="relative">
                {/* Image principale */}
                <div className="relative h-96 lg:h-[500px] rounded-2xl overflow-hidden">
                  <img
                    src={model.images?.[selectedImage] || model.image_url}
                    alt={model.name}
                    className="w-full h-full object-cover"
                  />
                  
                  {/* Badge featured */}
                  {model.is_featured && (
                    <div className="absolute top-4 left-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-3 py-1 rounded-full text-sm font-bold flex items-center gap-2">
                      <FaCrown className="w-3 h-3" />
                      Vedette
                    </div>
                  )}

                  {/* Actions */}
                  <div className="absolute top-4 right-4 flex gap-2">
                    <button
                      onClick={toggleFavorite}
                      className={`p-3 rounded-full backdrop-blur-sm transition-colors ${
                        isFavorite 
                          ? 'bg-red-500/80 text-white' 
                          : 'bg-gray-900/80 text-white hover:bg-red-500/80'
                      }`}
                    >
                      <FaHeart className="w-4 h-4" />
                    </button>
                    <button
                      onClick={shareModel}
                      className="p-3 bg-gray-900/80 backdrop-blur-sm text-white rounded-full hover:bg-gray-700/80 transition-colors"
                    >
                      <FaShare className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Miniatures */}
                {model.images && model.images.length > 1 && (
                  <div className="flex gap-2 mt-4">
                    {model.images.map((image, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(index)}
                        className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                          selectedImage === index 
                            ? 'border-purple-500' 
                            : 'border-gray-600 hover:border-purple-400'
                        }`}
                      >
                        <img
                          src={image}
                          alt={`${model.name} ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>

            {/* Informations */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              {/* Header */}
              <div className="mb-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-4xl font-bold text-white mb-2">{model.name}</h1>
                    <div className="flex items-center gap-4 text-gray-300">
                      <span className="text-purple-400 font-medium">{model.category}</span>
                      <div className="flex items-center gap-1">
                        <FaStar className="text-yellow-400 w-4 h-4" />
                        <span>{model.rating}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-3xl font-bold text-white">
                      {model.price ? `${model.price} €` : 'Sur devis'}
                    </div>
                    <div className="text-sm text-gray-400">par invitation</div>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {model.tags?.map((tag, index) => (
                    <span
                      key={index}
                      className="bg-purple-900/30 border border-purple-500/30 text-purple-300 text-sm px-3 py-1 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-white mb-3">Description</h3>
                <p className="text-gray-300 leading-relaxed">{model.description}</p>
              </div>

              {/* Messages personnalisés */}
              <Card dark className="mb-8">
                <h3 className="text-xl font-semibold text-white mb-4">Messages inclus</h3>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="text-purple-400 font-medium mb-2 flex items-center gap-2">
                      <FaEnvelope />
                      Message de bienvenue
                    </h4>
                    <p className="text-gray-300 italic bg-gray-800/50 p-3 rounded-lg">
                      "{model.welcome_message}"
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="text-purple-400 font-medium mb-2 flex items-center gap-2">
                      <FaWhatsapp />
                      Message WhatsApp
                    </h4>
                    <p className="text-gray-300 italic bg-gray-800/50 p-3 rounded-lg">
                      "{model.whatsapp_message}"
                    </p>
                  </div>
                </div>
              </Card>

              {/* Caractéristiques */}
              <div className="mb-8">
                <h3 className="text-xl font-semibold text-white mb-4">Caractéristiques</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {model.features?.map((feature, index) => (
                    <div key={index} className="flex items-center gap-2 text-gray-300">
                      <FaCheckCircle className="text-green-400 w-4 h-4" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Spécifications */}
              <Card dark className="mb-8">
                <h3 className="text-xl font-semibold text-white mb-4">Spécifications</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(model.specifications || {}).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span className="text-gray-400 capitalize">
                        {key.replace(/_/g, ' ')}:
                      </span>
                      <span className="text-white">{value}</span>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Actions */}
              <div className="flex gap-4">
                <Button
                  onClick={handleOrder}
                  variant="primary"
                  size="lg"
                  className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0 shadow-lg shadow-purple-500/25"
                >
                  {isAuthenticated ? 'Commander ce modèle' : 'Se connecter pour commander'}
                </Button>
                
                <Button variant="outline" size="lg" className="border-gray-600 text-gray-300">
                  <FaDownload className="mr-2" />
                  Exemple PDF
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section Modèles Similaires */}
      <section className="py-16 bg-gray-800/50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-white mb-4">Modèles similaires</h2>
            <p className="text-gray-300">Découvrez d'autres modèles qui pourraient vous plaire</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Placeholder pour modèles similaires */}
            {[1, 2, 3].map((i) => (
              <Card key={i} dark className="group hover:scale-105 transition-all duration-300">
                <div className="h-48 bg-gray-700 rounded-lg mb-4"></div>
                <h3 className="text-lg font-semibold text-white mb-2">Modèle similaire {i}</h3>
                <p className="text-gray-400 text-sm mb-4">Découvrez ce modèle magnifique</p>
                <Link to={`/models/${parseInt(id) + i}`}>
                  <Button variant="outline" size="sm" className="w-full">
                    Voir les détails
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default ModelDetailPage
