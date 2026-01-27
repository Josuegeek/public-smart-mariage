import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import Header from '../../components/layout/Header'
import Footer from '../../components/layout/Footer'
import ModelCard from '../../components/models/ModelCard'
import Button from '../../components/common/Button'
import Loading from '../../components/common/Loading'
import { modelsService } from '../../services/modelsService'
import { 
  FaFilter, 
  FaSearch, 
  FaHeart, 
  FaStar, 
  FaCrown,
  FaTimes,
  FaSortAmountDown
} from 'react-icons/fa'

function ModelsPage() {
  const [models, setModels] = useState([])
  const [filteredModels, setFilteredModels] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    category: '',
    minPrice: '',
    maxPrice: '',
    search: ''
  })
  const [sortBy, setSortBy] = useState('created_at')
  const [showFilters, setShowFilters] = useState(false)

  // Charger les modèles et catégories
  useEffect(() => {
    const loadData = async () => {
      try {
        const [modelsData, categoriesData] = await Promise.all([
          modelsService.getAllModels(),
          modelsService.getCategories()
        ])
        
        setModels(modelsData)
        setFilteredModels(modelsData)
        setCategories(categoriesData)
      } catch (error) {
        console.error('Erreur lors du chargement des modèles:', error)
        // Données de test en cas d'erreur
        const testModels = [
          {
            id: 1,
            name: 'Élégance Royale',
            category: 'Classique',
            price: 299,
            image_url: '/api/placeholder/400/300',
            rating: 4.9,
            description: 'Modèle classique et sophistiqué pour un mariage digne des contes de fées.',
            tags: ['Classique', 'Or', 'Luxe'],
            is_featured: true
          },
          {
            id: 2,
            name: 'Romance Moderne',
            category: 'Moderne',
            price: 249,
            image_url: '/api/placeholder/400/300',
            rating: 4.8,
            description: 'Design contemporain avec une touche de romantisme intemporel.',
            tags: ['Moderne', 'Minimaliste', 'Élégant'],
            is_featured: true
          },
          {
            id: 3,
            name: 'Jardin Secret',
            category: 'Nature',
            price: 199,
            image_url: '/api/placeholder/400/300',
            rating: 4.7,
            description: 'Invitation inspirée par la beauté naturelle des jardins secrets.',
            tags: ['Nature', 'Fleurs', 'Vert'],
            is_featured: false
          },
          {
            id: 4,
            name: 'Soirée Enchantée',
            category: 'Soirée',
            price: 349,
            image_url: '/api/placeholder/400/300',
            rating: 4.9,
            description: 'Élégance nocturne pour une soirée magique et inoubliable.',
            tags: ['Soirée', 'Étoiles', 'Bleu'],
            is_featured: true
          },
          {
            id: 5,
            name: 'Tropical Paradise',
            category: 'Tropical',
            price: 279,
            image_url: '/api/placeholder/400/300',
            rating: 4.6,
            description: 'Évasion tropicale pour un mariage exotique et coloré.',
            tags: ['Tropical', 'Exotique', 'Couleurs'],
            is_featured: false
          },
          {
            id: 6,
            name: 'Vintage Chic',
            category: 'Vintage',
            price: 329,
            image_url: '/api/placeholder/400/300',
            rating: 4.8,
            description: "Charme d'antan revisité avec une touche moderne.",
            tags: ['Vintage', 'Rétro', 'Élégance'],
            is_featured: false
          }
        ]
        
        setModels(testModels)
        setFilteredModels(testModels)
        setCategories(['Classique', 'Moderne', 'Nature', 'Soirée', 'Tropical', 'Vintage'])
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  // Appliquer les filtres
  useEffect(() => {
    let filtered = [...models]

    // Filtrer par catégorie
    if (filters.category) {
      filtered = filtered.filter(model => model.category === filters.category)
    }

    // Filtrer par prix
    if (filters.minPrice) {
      filtered = filtered.filter(model => model.price >= parseFloat(filters.minPrice))
    }
    if (filters.maxPrice) {
      filtered = filtered.filter(model => model.price <= parseFloat(filters.maxPrice))
    }

    // Filtrer par recherche
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      filtered = filtered.filter(model => 
        model.name.toLowerCase().includes(searchLower) ||
        model.description?.toLowerCase().includes(searchLower) ||
        model.tags?.some(tag => tag.toLowerCase().includes(searchLower))
      )
    }

    // Trier
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price_asc':
          return (a.price || 0) - (b.price || 0)
        case 'price_desc':
          return (b.price || 0) - (a.price || 0)
        case 'rating':
          return (b.rating || 0) - (a.rating || 0)
        case 'name':
          return a.name.localeCompare(b.name)
        default:
          return 0
      }
    })

    setFilteredModels(filtered)
  }, [models, filters, sortBy])

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const clearFilters = () => {
    setFilters({
      category: '',
      minPrice: '',
      maxPrice: '',
      search: ''
    })
  }

  const activeFiltersCount = Object.values(filters).filter(value => value !== '').length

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
            <div className="flex items-center justify-center gap-3 mb-6">
              <FaCrown className="text-4xl text-white" />
              <h1 className="text-4xl md:text-5xl font-bold text-white">
                Tous nos Modèles
              </h1>
              <FaCrown className="text-4xl text-white" />
            </div>
            <p className="text-xl text-white/90 max-w-3xl mx-auto">
              Explorez notre collection complète de modèles d'invitations pour trouver celui qui rendra votre mariage unique
            </p>
          </motion.div>
        </div>
      </section>

      {/* Filtres et Recherche */}
      <section className="py-8 bg-gray-800/50 backdrop-blur-sm border-b border-gray-700/50">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            {/* Barre de recherche */}
            <div className="relative flex-1 max-w-md">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un modèle..."
                value={filters.search}
                onChange={(e) => handleFilterChange('search', e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-700/50 border border-gray-600 text-white placeholder-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>

            {/* Boutons filtres et tri */}
            <div className="flex gap-3 items-center">
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="border-gray-600 text-gray-300 hover:border-purple-500 hover:text-purple-400"
              >
                <FaFilter className="mr-2" />
                Filtres
                {activeFiltersCount > 0 && (
                  <span className="ml-2 bg-purple-500 text-white text-xs px-2 py-1 rounded-full">
                    {activeFiltersCount}
                  </span>
                )}
              </Button>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-gray-700/50 border border-gray-600 text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="created_at">Plus récents</option>
                <option value="price_asc">Prix croissant</option>
                <option value="price_desc">Prix décroissant</option>
                <option value="rating">Mieux notés</option>
                <option value="name">Nom A-Z</option>
              </select>
            </div>
          </div>

          {/* Panneau de filtres */}
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-6 p-6 bg-gray-700/50 rounded-lg border border-gray-600"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Catégorie */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Catégorie
                  </label>
                  <select
                    value={filters.category}
                    onChange={(e) => handleFilterChange('category', e.target.value)}
                    className="w-full bg-gray-600/50 border border-gray-500 text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Toutes les catégories</option>
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>

                {/* Prix minimum */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Prix minimum
                  </label>
                  <input
                    type="number"
                    placeholder="0€"
                    value={filters.minPrice}
                    onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                    className="w-full bg-gray-600/50 border border-gray-500 text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                {/* Prix maximum */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Prix maximum
                  </label>
                  <input
                    type="number"
                    placeholder="1000€"
                    value={filters.maxPrice}
                    onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                    className="w-full bg-gray-600/50 border border-gray-500 text-white px-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              {activeFiltersCount > 0 && (
                <div className="mt-4 flex justify-end">
                  <Button
                    variant="outline"
                    onClick={clearFilters}
                    className="border-red-500 text-red-400 hover:border-red-400 hover:text-red-300"
                  >
                    <FaTimes className="mr-2" />
                    Effacer les filtres
                  </Button>
                </div>
              )}
            </motion.div>
          )}
        </div>
      </section>

      {/* Résultats */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <Loading size="lg" />
            </div>
          ) : (
            <>
              {/* Nombre de résultats */}
              <div className="mb-8">
                <p className="text-gray-300">
                  {filteredModels.length} modèle{filteredModels.length !== 1 ? 's' : ''} trouvé{filteredModels.length !== 1 ? 's' : ''}
                </p>
              </div>

              {/* Grille des modèles */}
              {filteredModels.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredModels.map((model, index) => (
                    <ModelCard key={model.id} model={model} index={index} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-20">
                  <div className="text-gray-400 text-lg mb-4">
                    Aucun modèle ne correspond à vos critères
                  </div>
                  <Button onClick={clearFilters} variant="outline">
                    Effacer les filtres
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default ModelsPage
