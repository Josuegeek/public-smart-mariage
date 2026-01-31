import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Loading from '../../components/common/Loading'
import { protocolService } from '../../services/protocolService'
import { eventsService } from '../../services/eventsService'
import { categoryTablesTimesService } from '../../services/categoryTablesTimesService'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale/fr'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaUtensils,
  FaCheckCircle,
  FaTimesCircle,
  FaTable,
  FaUsers,
  FaArrowLeft,
  FaChartBar,
  FaPlus,
  FaMinus,
  FaWineBottle,
  FaUtensils as FaMeal,
  FaEye,
  FaTimes,
  FaSearch,
} from 'react-icons/fa'

function ProtocolPage({ eventId: propEventId, member: propMember }) {
  const params = useParams()
  const eventId = propEventId || params?.eventId
  const { userRole } = useAuth()
  const member = propMember
  const [tables, setTables] = useState([])
  const [event, setEvent] = useState(null)
  const [statistics, setStatistics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('tables') // tables, guests, statistics
  const [selectedGuest, setSelectedGuest] = useState(null)
  const [showGuestModal, setShowGuestModal] = useState(false)
  const [categoryTimes, setCategoryTimes] = useState({})
  const [loadingCategory, setLoadingCategory] = useState({}) // État loading par table/catégorie
  const [searchTerm, setSearchTerm] = useState('') // Terme de recherche

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tablesData, eventData, stats, timesData] = await Promise.all([
          protocolService.getTablesWithGuestsAndMenus(eventId),
          eventsService.getEventById(eventId),
          protocolService.getServiceStatistics(eventId),
          categoryTablesTimesService.getEventServiceStats(eventId),
        ])
        setTables(tablesData || [])
        setEvent(eventData)
        setStatistics(stats)
        
        // Organiser les temps par table et catégorie
        const timesMap = {}
        timesData.forEach(item => {
          const tableKey = item.table_id
          if (!timesMap[tableKey]) {
            timesMap[tableKey] = {}
          }
          timesMap[tableKey][item.categorie_id] = item.times
        })
        setCategoryTimes(timesMap)
      } catch (err) {
        console.error('Error fetching data:', err)
        setError('Erreur lors du chargement des données')
      } finally {
        setLoading(false)
      }
    }

    if (eventId) {
      fetchData()
    }
  }, [eventId])

  // Vérifier les permissions
  const canManageService = () => {
    return member || userRole?.roles?.name === 'protocol' || userRole?.roles?.name === 'super_admin' || userRole?.roles?.name === 'organizer'
  }

  // Gérer les services de catégorie pour une table
  const handleCategoryService = async (tableId, categoryId, action) => {
    if (!canManageService()) {
      alert('Vous n\'avez pas les permissions nécessaires pour gérer les services.')
      return
    }

    const loadingKey = `${tableId}-${categoryId}`
    
    try {
      // Définir l'état loading pour cette opération spécifique
      setLoadingCategory(prev => ({ ...prev, [loadingKey]: true }))
      
      if (action === 'increment') {
        await categoryTablesTimesService.incrementCategoryService(tableId, categoryId)
      } else if (action === 'decrement') {
        await categoryTablesTimesService.decrementCategoryService(tableId, categoryId)
      }

      // Rafraîchir les données
      const [timesData] = await Promise.all([
        categoryTablesTimesService.getEventServiceStats(eventId),
      ])
      
      // Mettre à jour les temps
      const timesMap = {}
      timesData.forEach(item => {
        const tableKey = item.table_id
        if (!timesMap[tableKey]) {
          timesMap[tableKey] = {}
        }
        timesMap[tableKey][item.categorie_id] = item.times
      })
      setCategoryTimes(timesMap)
    } catch (err) {
      console.error('Error managing category service:', err)
      alert('Erreur lors de la mise à jour du service')
    } finally {
      // Réinitialiser l'état loading
      setLoadingCategory(prev => ({ ...prev, [loadingKey]: false }))
    }
  }

  // Obtenir les choix de menu d'un invité
  const getGuestMenuChoices = (guest) => {
    const choices = []
    
    guest.menuChoices?.forEach(choice => {
      if (choice.menu) {
        const categoryName = choice.menu.category?.name || 'Autres'
        if (categoryName.toLowerCase() === 'buffet' || categoryName.toLowerCase() === 'boisson') {
          choices.push({
            id: choice.id,
            menuId: choice.menu_id,
            menuName: choice.menu.name,
            categoryName,
            served: choice.served,
            servedAt: choice.servedAt,
            servedBy: choice.servedBy,
          })
        }
      }
    })
    
    return choices
  }

  // Obtenir l'icône de catégorie
  const getCategoryIcon = (categoryName) => {
    switch (categoryName?.toLowerCase()) {
      case 'boisson':
        return FaWineBottle
      case 'buffet':
        return FaMeal
      default:
        return FaUtensils
    }
  }

  // Obtenir le nombre de services pour une table et catégorie
  const getCategoryServiceCount = (tableId, categoryId) => {
    return categoryTimes[tableId]?.[categoryId] || 0
  }

  // Filtrer les tables selon le terme de recherche
  const filteredTables = tables.filter(table => {
    if (!searchTerm) return true
    const lowerSearchTerm = searchTerm.toLowerCase()
    return (
      table.name.toLowerCase().includes(lowerSearchTerm) ||
      table.guests?.some(guest => 
        guest.full_name.toLowerCase().includes(lowerSearchTerm)
      )
    )
  })

  // Filtrer tous les invités selon le terme de recherche
  const getAllGuests = () => {
    const allGuests = []
    tables.forEach(table => {
      if (table.guests) {
        table.guests.forEach(guest => {
          allGuests.push({ ...guest, tableName: table.name })
        })
      }
    })
    return allGuests
  }

  const filteredGuests = getAllGuests().filter(guest => {
    if (!searchTerm) return true
    const lowerSearchTerm = searchTerm.toLowerCase()
    return (
      guest.full_name.toLowerCase().includes(lowerSearchTerm) ||
      guest.tableName.toLowerCase().includes(lowerSearchTerm)
    )
  })

  // Obtenir les statistiques de service pour un invité
  const getGuestServiceStats = (guest) => {
    const choices = getGuestMenuChoices(guest)
    const stats = {
      boisson: 0,
      buffet: 0,
      boissonServed: 0,
      buffetServed: 0
    }

    choices.forEach(choice => {
      if (choice.categoryName.toLowerCase() === 'boisson') {
        stats.boisson++
        if (choice.served) stats.boissonServed++
      } else if (choice.categoryName.toLowerCase() === 'buffet') {
        stats.buffet++
        if (choice.served) stats.buffetServed++
      }
    })

    return stats
  }

  // Obtenir les statistiques globales pour l'onglet statistiques
  const getGlobalStatistics = () => {
    const globalStats = {
      totalGuests: 0,
      totalBoissonChoices: 0,
      totalBuffetChoices: 0,
      totalBoissonServed: 0,
      totalBuffetServed: 0,
      totalServices: 0,
      tablesByService: {},
      categoryDistribution: {}
    }

    tables.forEach(table => {
      const tableServiceCount = Object.values(categoryTimes[table.id] || {}).reduce((sum, times) => sum + times, 0)
      globalStats.tablesByService[table.name] = tableServiceCount
      globalStats.totalServices += tableServiceCount

      table.guests?.forEach(guest => {
        globalStats.totalGuests++
        const stats = getGuestServiceStats(guest)
        globalStats.totalBoissonChoices += stats.boisson
        globalStats.totalBuffetChoices += stats.buffet
        globalStats.totalBoissonServed += stats.boissonServed
        globalStats.totalBuffetServed += stats.buffetServed
      })
    })

    // Distribution par catégorie
    globalStats.categoryDistribution = {
      boisson: {
        total: globalStats.totalBoissonChoices,
        served: globalStats.totalBoissonServed,
        percentage: globalStats.totalBoissonChoices > 0 ? 
          Math.round((globalStats.totalBoissonServed / globalStats.totalBoissonChoices) * 100) : 0
      },
      buffet: {
        total: globalStats.totalBuffetChoices,
        served: globalStats.totalBuffetServed,
        percentage: globalStats.totalBuffetChoices > 0 ? 
          Math.round((globalStats.totalBuffetServed / globalStats.totalBuffetChoices) * 100) : 0
      }
    }

    return globalStats
  }

  if (loading) {
    const loadingContent = (
      <div className="flex justify-center items-center min-h-screen">
        <Loading size="lg" />
      </div>
    )
    if (member) {
      return <div className="min-h-screen bg-gray-50">{loadingContent}</div>
    }
    return <DashboardLayout>{loadingContent}</DashboardLayout>
  }

  if (error || !event) {
    const errorContent = (
      <div className="container mx-auto px-4 py-8">
        <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
          <p className="text-red-400">{error || 'Événement non trouvé'}</p>
          <Link to="/events" className="mt-4 inline-block">
            <Button variant="primary">Retour aux événements</Button>
          </Link>
        </Card>
      </div>
    )
    if (member) {
      return <div className="min-h-screen bg-gray-50">{errorContent}</div>
    }
    return <DashboardLayout>{errorContent}</DashboardLayout>
  }

  const content = (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        {member ? (
          <div className="mb-4 p-3 bg-primary-50 rounded-lg">
            <p className="text-sm text-gray-700">
              Connecté en tant que <strong>{member.name}</strong>
            </p>
          </div>
        ) : (
          <Link
            to={`/events/${eventId}`}
            className="text-primary-600 hover:text-primary-700 flex items-center gap-2 mb-4"
          >
            <FaArrowLeft />
            Retour à l'événement
          </Link>
        )}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-100 mb-2">
              Protocole - {event.title}
            </h1>
            <p className="text-gray-600">
              Gestion du service des tables et invités
            </p>
          </div>
        </div>
      </div>

      {/* Onglets */}
      <div className="mb-8">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('tables')}
              className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'tables'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <FaTable className="inline mr-2" />
              Tables
            </button>
            <button
              onClick={() => setActiveTab('guests')}
              className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'guests'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <FaUsers className="inline mr-2" />
              Invités
            </button>
            <button
              onClick={() => setActiveTab('statistics')}
              className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'statistics'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <FaChartBar className="inline mr-2" />
              Statistiques
            </button>
          </nav>
        </div>
      </div>

      {/* Barre de recherche pour les onglets tables et invités */}
      {(activeTab === 'tables' || activeTab === 'guests') && (
        <div className="mb-6">
          <div className="max-w-md mx-auto">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder={
                  activeTab === 'tables' 
                    ? "Rechercher une table ou un invité..." 
                    : "Rechercher un invité ou une table..."
                }
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <FaTimes />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Statistiques */}
      {statistics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Tables totales</p>
                <p className="text-2xl font-bold text-gray-200">{statistics.totalTables}</p>
              </div>
              <FaTable className="text-3xl text-primary-600 opacity-50" />
            </div>
          </Card>
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Invités totaux</p>
                <p className="text-2xl font-bold text-gray-100">
                  {tables.reduce((sum, table) => sum + (table.guests?.length || 0), 0)}
                </p>
              </div>
              <FaUsers className="text-3xl text-secondary-600 opacity-50" />
            </div>
          </Card>
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Services buffet</p>
                <p className="text-2xl font-bold text-amber-600">
                  {Object.values(categoryTimes).reduce((sum, tableTimes) => {
                    return sum + Object.values(tableTimes).reduce((tableSum, times) => tableSum + times, 0)
                  }, 0)}
                </p>
              </div>
              <FaUtensils className="text-3xl text-amber-600 opacity-50" />
            </div>
          </Card>
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Tables servies</p>
                <p className="text-2xl font-bold text-green-600">
                  {statistics.tablesServed}/{statistics.totalTables}
                </p>
              </div>
              <FaCheckCircle className="text-3xl text-green-600 opacity-50" />
            </div>
          </Card>
        </div>
      )}

      <div className="space-y-6">
        {filteredTables.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <FaTable className="text-6xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {searchTerm ? 'Aucune table trouvée' : 'Aucune table pour cet événement'}
              </h3>
              <p className="text-gray-600">
                {searchTerm ? 'Essayez avec un autre terme de recherche' : 'Créez d\'abord des tables pour cet événement'}
              </p>
            </div>
          </Card>
        ) : activeTab === 'tables' ? (
          <div className="space-y-6">
            {filteredTables.map((table) => (
              <Card key={table.id} className="overflow-hidden bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
                <div className="bg-gradient-to-r from-purple-900/30 to-blue-900/30 px-6 py-4 border-b border-purple-500/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                        <FaTable className="text-purple-400" />
                        Table {table.name}
                      </h2>
                      {table.capacity && (
                        <p className="text-sm text-gray-400 mt-1">
                          Capacité : {table.capacity} places
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-400">Invités</p>
                      <p className="text-xl font-bold text-white">
                        {table.guests?.length || 0}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  {/* Services par catégorie */}
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                      <FaChartBar className="text-primary-600" />
                      Services par Catégorie
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Boisson */}
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <FaWineBottle className="text-blue-600" />
                            <h4 className="font-semibold text-gray-900">Boisson</h4>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-2xl font-bold text-blue-600">
                              {getCategoryServiceCount(table.id, '359c4b50-9bf3-4ce6-92b3-a858f85c047b')}
                            </span>
                            <span className="text-sm text-gray-600">fois</span>
                          </div>
                        </div>
                        {canManageService() && (
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCategoryService(table.id, '359c4b50-9bf3-4ce6-92b3-a858f85c047b', 'decrement')}
                              className="text-red-600 hover:bg-red-50"
                              disabled={getCategoryServiceCount(table.id, '359c4b50-9bf3-4ce6-92b3-a858f85c047b') === 0 || loadingCategory[`${table.id}-359c4b50-9bf3-4ce6-92b3-a858f85c047b`]}
                            >
                              {loadingCategory[`${table.id}-359c4b50-9bf3-4ce6-92b3-a858f85c047b`] ? (
                                <Loading size="xs" />
                              ) : (
                                <FaMinus className="mr-1" />
                              )}
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => handleCategoryService(table.id, '359c4b50-9bf3-4ce6-92b3-a858f85c047b', 'increment')}
                              className="bg-blue-600 hover:bg-blue-700"
                              disabled={loadingCategory[`${table.id}-359c4b50-9bf3-4ce6-92b3-a858f85c047b`]}
                            >
                              {loadingCategory[`${table.id}-359c4b50-9bf3-4ce6-92b3-a858f85c047b`] ? (
                                <Loading size="xs" />
                              ) : (
                                <FaPlus className="mr-1" />
                              )}
                            </Button>
                          </div>
                        )}
                      </div>

                      {/* Buffet */}
                      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <FaMeal className="text-amber-600" />
                            <h4 className="font-semibold text-gray-900">Buffet</h4>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-2xl font-bold text-amber-600">
                              {getCategoryServiceCount(table.id, '8d4000ba-c054-4774-ad7c-10264a725536')}
                            </span>
                            <span className="text-sm text-gray-600">fois</span>
                          </div>
                        </div>
                        {canManageService() && (
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCategoryService(table.id, '8d4000ba-c054-4774-ad7c-10264a725536', 'decrement')}
                              className="text-red-600 hover:bg-red-50"
                              disabled={getCategoryServiceCount(table.id, '8d4000ba-c054-4774-ad7c-10264a725536') === 0 || loadingCategory[`${table.id}-8d4000ba-c054-4774-ad7c-10264a725536`]}
                            >
                              {loadingCategory[`${table.id}-8d4000ba-c054-4774-ad7c-10264a725536`] ? (
                                <Loading size="xs" />
                              ) : (
                                <FaMinus className="mr-1" />
                              )}
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => handleCategoryService(table.id, '8d4000ba-c054-4774-ad7c-10264a725536', 'increment')}
                              className="bg-amber-600 hover:bg-amber-700"
                              disabled={loadingCategory[`${table.id}-8d4000ba-c054-4774-ad7c-10264a725536`]}
                            >
                              {loadingCategory[`${table.id}-8d4000ba-c054-4774-ad7c-10264a725536`] ? (
                                <Loading size="xs" />
                              ) : (
                                <FaPlus className="mr-1" />
                              )}
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Liste des invités */}
                  {table.guests && table.guests.length > 0 && (
                    <div className="mt-6 pt-6 border-t border-gray-200">
                      <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <FaUsers className="text-primary-600" />
                        Invités ({table.guests.length})
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {table.guests.map((guest) => {
                          const guestStats = getGuestServiceStats(guest)
                          return (
                            <div
                              key={guest.id}
                              className="bg-white border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow cursor-pointer"
                              onClick={() => {
                                setSelectedGuest(guest)
                                setShowGuestModal(true)
                              }}
                            >
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <span className="font-medium text-gray-900">{guest.full_name}</span>
                                  {guest.has_entered && (
                                    <FaCheckCircle className="text-green-600 text-xs" />
                                  )}
                                </div>
                                <FaEye className="text-gray-400 text-sm" />
                              </div>
                              <div className="space-y-1">
                                <div className="flex items-center gap-2 text-xs">
                                  <FaWineBottle className="text-blue-500" />
                                  <span className="text-gray-600">Boisson: {guestStats.boisson}</span>
                                  {guestStats.boisson > 0 && (
                                    <span className="text-blue-600 font-medium">
                                      ({guestStats.boissonServed} servi{guestStats.boissonServed > 1 ? 's' : ''})
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-2 text-xs">
                                  <FaMeal className="text-amber-500" />
                                  <span className="text-gray-600">Buffet: {guestStats.buffet}</span>
                                  {guestStats.buffet > 0 && (
                                    <span className="text-amber-600 font-medium">
                                      ({guestStats.buffetServed} servi{guestStats.buffetServed > 1 ? 's' : ''})
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        ) : activeTab === 'guests' ? (
          /* Onglet Invités */
          <div className="space-y-6">
            <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
              <div className="p-6">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                  <FaUsers className="text-purple-400" />
                  Liste des Invités
                </h2>

                {filteredGuests.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <FaUsers className="text-6xl mx-auto mb-4 opacity-50" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {searchTerm ? 'Aucun invité trouvé' : 'Aucun invité trouvé'}
                    </h3>
                    <p className="text-gray-600">
                      {searchTerm ? 'Essayez avec un autre terme de recherche' : 'Les invités apparaîtront ici une fois les tables créées et les invités assignés'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredGuests.map((guest) => {
                      const guestStats = getGuestServiceStats(guest)
                      return (
                        <div
                          key={guest.id}
                          className="bg-white border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow cursor-pointer"
                          onClick={() => {
                            setSelectedGuest(guest)
                            setShowGuestModal(true)
                          }}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-gray-900">{guest.full_name}</span>
                              {guest.has_entered && (
                                <FaCheckCircle className="text-green-600 text-xs" />
                              )}
                            </div>
                            <FaEye className="text-gray-400 text-sm" />
                          </div>
                          <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                            <FaTable className="text-primary-500" />
                            <span>Table {guest.tableName}</span>
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs">
                              <FaWineBottle className="text-blue-500" />
                              <span className="text-gray-600">Boisson: {guestStats.boisson}</span>
                              {guestStats.boisson > 0 && (
                                <span className="text-blue-600 font-medium">
                                  ({guestStats.boissonServed} servi{guestStats.boissonServed > 1 ? 's' : ''})
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-xs">
                              <FaMeal className="text-amber-500" />
                              <span className="text-gray-600">Buffet: {guestStats.buffet}</span>
                              {guestStats.buffet > 0 && (
                                <span className="text-amber-600 font-medium">
                                  ({guestStats.buffetServed} servi{guestStats.buffetServed > 1 ? 's' : ''})
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </Card>
          </div>
        ) : (
          /* Onglet Statistiques */
          <div className="space-y-6">
            <Card>
              <div className="p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <FaChartBar className="text-primary-600" />
                  Statistiques Globales
                </h2>

                {(() => {
                  const globalStats = getGlobalStatistics()
                  return (
                    <div className="space-y-8">
                      {/* Statistiques générales */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm text-gray-300">Invités totaux</p>
                              <p className="text-2xl font-bold text-white">{globalStats.totalGuests}</p>
                            </div>
                            <FaUsers className="text-3xl text-purple-400 opacity-50" />
                          </div>
                        </Card>
                        <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm text-gray-300">Services totaux</p>
                              <p className="text-2xl font-bold text-amber-400">{globalStats.totalServices}</p>
                            </div>
                            <FaUtensils className="text-3xl text-amber-400 opacity-50" />
                          </div>
                        </Card>
                        <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm text-gray-300">Choix boissons</p>
                              <p className="text-2xl font-bold text-blue-400">{globalStats.totalBoissonChoices}</p>
                            </div>
                            <FaWineBottle className="text-3xl text-blue-400 opacity-50" />
                          </div>
                        </Card>
                        <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm text-gray-300">Choix buffet</p>
                              <p className="text-2xl font-bold text-amber-400">{globalStats.totalBuffetChoices}</p>
                            </div>
                            <FaMeal className="text-3xl text-amber-400 opacity-50" />
                          </div>
                        </Card>
                      </div>

                      {/* Distribution par catégorie */}
                      <div>
                        <h3 className="text-lg font-semibold text-white mb-4">Distribution des Services</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50">
                            <div className="p-4">
                              <div className="flex items-center gap-3 mb-3">
                                <FaWineBottle className="text-blue-400 text-xl" />
                                <h4 className="font-semibold text-white">Boissons</h4>
                              </div>
                              <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-gray-400">Total choisi:</span>
                                  <span className="font-medium text-white">{globalStats.totalBoissonChoices}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-gray-400">Total servi:</span>
                                  <span className="font-medium text-blue-400">{globalStats.totalBoissonServed}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-gray-400">Taux de service:</span>
                                  <span className="font-medium text-green-400">{globalStats.categoryDistribution.boisson.percentage}%</span>
                                </div>
                                <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
                                  <div 
                                    className="bg-blue-400 h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${globalStats.categoryDistribution.boisson.percentage}%` }}
                                  />
                                </div>
                              </div>
                            </div>
                          </Card>

                          <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50">
                            <div className="p-4">
                              <div className="flex items-center gap-3 mb-3">
                                <FaMeal className="text-amber-400 text-xl" />
                                <h4 className="font-semibold text-white">Buffet</h4>
                              </div>
                              <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-gray-400">Total choisi:</span>
                                  <span className="font-medium text-white">{globalStats.totalBuffetChoices}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-gray-400">Total servi:</span>
                                  <span className="font-medium text-amber-400">{globalStats.totalBuffetServed}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <span className="text-sm text-gray-400">Taux de service:</span>
                                  <span className="font-medium text-green-400">{globalStats.categoryDistribution.buffet.percentage}%</span>
                                </div>
                                <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
                                  <div 
                                    className="bg-amber-400 h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${globalStats.categoryDistribution.buffet.percentage}%` }}
                                  />
                                </div>
                              </div>
                            </div>
                          </Card>
                        </div>
                      </div>

                      {/* Services par table */}
                      <div>
                        <h3 className="text-lg font-semibold text-white mb-4">Services par Table</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          {Object.entries(globalStats.tablesByService).map(([tableName, serviceCount]) => (
                            <Card key={tableName} className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50">
                              <div className="p-4">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <h4 className="font-semibold text-white">{tableName}</h4>
                                    <p className="text-sm text-gray-400">Services</p>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-2xl font-bold text-purple-400">{serviceCount}</p>
                                    <p className="text-xs text-gray-500">fois</p>
                                  </div>
                                </div>
                              </div>
                            </Card>
                          ))}
                        </div>
                      </div>
                    </div>
                  )
                })()}
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* Modal des détails de l'invité */}
      <AnimatePresence>
        {showGuestModal && selectedGuest && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
            onClick={() => {
              setShowGuestModal(false)
              setSelectedGuest(null)
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <FaUsers className="text-primary-600" />
                  {selectedGuest.full_name}
                </h2>
                <button
                  onClick={() => {
                    setShowGuestModal(false)
                    setSelectedGuest(null)
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <FaTimes className="text-xl" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Informations de l'invité */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Informations</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Table</p>
                      <p className="font-medium text-gray-900">
                        {tables.find(t => t.id === selectedGuest.table_id)?.name || 'Non assignée'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Statut</p>
                      <p className="font-medium text-gray-900">
                        {selectedGuest.has_entered ? (
                          <span className="flex items-center gap-1 text-green-600">
                            <FaCheckCircle /> Présent
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-gray-500">
                            <FaTimesCircle /> En attente
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Choix de menus */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Choix de Menus</h3>
                  {(() => {
                    const choices = getGuestMenuChoices(selectedGuest)
                    if (choices.length === 0) {
                      return (
                        <div className="text-center py-8 text-gray-500">
                          <FaUtensils className="text-4xl mx-auto mb-2 opacity-50" />
                          <p>Aucun choix de menu pour cet invité</p>
                        </div>
                      )
                    }

                    // Grouper les choix par catégorie
                    const choicesByCategory = {}
                    choices.forEach(choice => {
                      if (!choicesByCategory[choice.categoryName]) {
                        choicesByCategory[choice.categoryName] = []
                      }
                      choicesByCategory[choice.categoryName].push(choice)
                    })

                    const guestStats = getGuestServiceStats(selectedGuest)

                    return (
                      <div className="space-y-4">
                        {Object.entries(choicesByCategory).map(([categoryName, categoryChoices]) => {
                          const IconComponent = getCategoryIcon(categoryName)
                          const isBuffet = categoryName.toLowerCase().includes('buffet')
                          
                          return (
                            <div key={categoryName} className="border border-gray-200 rounded-lg p-4">
                              <div className="flex items-center gap-2 mb-3">
                                <IconComponent className="text-primary-600 text-xl" />
                                <h4 className="font-semibold text-gray-900">{categoryName}</h4>
                              </div>
                              
                              {isBuffet ? (
                                // Afficher les éléments buffet séparés par des virgules
                                <div className="space-y-2">
                                  <p className="text-gray-700">
                                    {categoryChoices.map(choice => choice.menuName).join(', ')}
                                  </p>
                                  <div className="flex items-center gap-2 text-xs">
                                    <FaMeal className="text-amber-500" />
                                    <span className="text-gray-600">Buffet: {guestStats.buffet}</span>
                                    {guestStats.buffet > 0 && (
                                      <span className="text-amber-600 font-medium">
                                        ({guestStats.buffetServed} servi{guestStats.buffetServed > 1 ? 's' : ''})
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ) : (
                                // Afficher les autres catégories normalement
                                <div className="space-y-2">
                                  {categoryChoices.map((choice) => (
                                    <div key={choice.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                                      <div className="flex items-center gap-3">
                                        <div>
                                          <h5 className="font-medium text-gray-900">{choice.menuName}</h5>
                                        </div>
                                      </div>
                                      <div className="text-right">
                                        {choice.served ? (
                                          <div className="text-green-600">
                                            <FaCheckCircle className="text-sm" />
                                            <p className="text-xs mt-1">Servi</p>
                                            {choice.servedAt && (
                                              <p className="text-xs text-gray-400">
                                                {format(new Date(choice.servedAt), 'HH:mm', { locale: fr })}
                                              </p>
                                            )}
                                          </div>
                                        ) : (
                                          <div className="text-gray-400">
                                            <FaTimesCircle className="text-sm" />
                                            <p className="text-xs mt-1">En attente</p>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                  
                                  {/* Statistiques pour les boissons */}
                                  {categoryName.toLowerCase().includes('boisson') && (
                                    <div className="flex items-center gap-2 text-xs mt-2">
                                      <FaWineBottle className="text-blue-500" />
                                      <span className="text-gray-600">Boisson: {guestStats.boisson}</span>
                                      {guestStats.boisson > 0 && (
                                        <span className="text-blue-600 font-medium">
                                          ({guestStats.boissonServed} servi{guestStats.boissonServed > 1 ? 's' : ''})
                                        </span>
                                      )}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )
                  })()}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )

  // Sinon, utiliser DashboardLayout (accès authentifié)
  return <DashboardLayout>{content}</DashboardLayout>
}

export default ProtocolPage
