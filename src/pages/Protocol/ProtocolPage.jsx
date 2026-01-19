import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Loading from '../../components/common/Loading'
import { protocolService } from '../../services/protocolService'
import { eventsService } from '../../services/eventsService'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale/fr'
import { motion } from 'framer-motion'
import {
  FaUtensils,
  FaWineGlass,
  FaCheckCircle,
  FaTimesCircle,
  FaClock,
  FaTable,
  FaUsers,
  FaArrowLeft,
  FaChartBar,
  FaGlassCheers,
  FaPlus,
  FaMinus,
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
  const [selectedTable, setSelectedTable] = useState(null)
  const [activeTab, setActiveTab] = useState('tables') // tables, drinks

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tablesData, eventData, stats] = await Promise.all([
          protocolService.getTablesWithGuestsAndMenus(eventId),
          eventsService.getEventById(eventId),
          protocolService.getServiceStatistics(eventId),
        ])
        setTables(tablesData || [])
        setEvent(eventData)
        setStatistics(stats)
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
    return member || userRole?.role === 'protocol' || userRole?.role === 'super_admin'
  }

  const handleMarkMenuServed = async (tableId, menuId, isServed) => {
    try {
      // Si pas de membre (organisateur accédant directement), créer un membre automatique
      let memberId = member?.id
      if (!memberId && userRole?.organizer_id) {
        try {
          const { protocolMembersService } = await import('../../services/protocolMembersService')
          // Vérifier si un membre existe déjà pour cet organisateur et événement
          const existingMembers = await protocolMembersService.getMembersByEvent(eventId)
          const organizerMember = existingMembers.find(m => m.name === `Organisateur - ${userRole.organizer?.name || 'Système'}`)

          if (organizerMember) {
            memberId = organizerMember.id
          } else {
            // Créer un membre automatique pour l'organisateur
            const code = protocolMembersService.generateCode()
            const newMember = await protocolMembersService.createMember({
              event_id: eventId,
              name: `Organisateur - ${userRole.organizer?.name || 'Système'}`,
              code: code,
            })
            memberId = newMember.id
          }
        } catch (err) {
          console.error('Error creating organizer member:', err)
          throw new Error('Impossible de créer un membre pour l\'organisateur. Veuillez créer un membre de protocole pour cet événement.')
        }
      }

      if (!memberId) {
        throw new Error('Un membre de protocole est requis pour marquer les menus. Veuillez créer un membre ou utiliser un code d\'accès.')
      }

      if (!canManageService()) {
        throw new Error('Vous n\'avez pas les permissions nécessaires pour gérer le service.')
      }

      if (isServed) {
        await protocolService.markMenuAsNotServed(tableId, menuId, memberId)
      } else {
        await protocolService.markMenuAsServed(tableId, menuId, memberId)
      }

      // Rafraîchir les données
      const [tablesData, stats] = await Promise.all([
        protocolService.getTablesWithGuestsAndMenus(eventId),
        protocolService.getServiceStatistics(eventId),
      ])
      setTables(tablesData || [])
      setStatistics(stats)
    } catch (err) {
      console.error('Error marking menu:', err)
      alert('Erreur lors de la mise à jour')
    }
  }

  // Gérer le statut de la table (buffet/nourriture)
  const handleTableStatusChange = async (tableId, newStatus) => {
    if (!canManageService()) {
      alert('Vous n\'avez pas les permissions nécessaires pour modifier le statut des tables.')
      return
    }

    try {
      await protocolService.updateTableStatus(tableId, newStatus)

      // Rafraîchir les données
      const [tablesData, stats] = await Promise.all([
        protocolService.getTablesWithGuestsAndMenus(eventId),
        protocolService.getServiceStatistics(eventId),
      ])
      setTables(tablesData || [])
      setStatistics(stats)
    } catch (err) {
      console.error('Error updating table status:', err)
      alert('Erreur lors de la mise à jour du statut')
    }
  }

  // Gérer les boissons (commandes et servis)
  const handleDrinkOrder = async (menuId, action) => {
    if (!canManageService()) {
      alert('Vous n\'avez pas les permissions nécessaires pour gérer les boissons.')
      return
    }

    try {
      if (action === 'order') {
        await protocolService.incrementDrinkOrder(menuId)
      } else if (action === 'serve') {
        await protocolService.incrementDrinkServed(menuId)
      }

      // Rafraîchir les données
      const [tablesData, stats] = await Promise.all([
        protocolService.getTablesWithGuestsAndMenus(eventId),
        protocolService.getServiceStatistics(eventId),
      ])
      setTables(tablesData || [])
      setStatistics(stats)
    } catch (err) {
      console.error('Error managing drink:', err)
      alert('Erreur lors de la mise à jour des boissons')
    }
  }

  // Extraire les boissons de toutes les tables
  const getAllDrinks = () => {
    const allDrinks = {}

    tables.forEach(table => {
      const menusByCategory = groupMenusByCategory(table.guests || [])
      const drinks = menusByCategory['boisson'] || []

      drinks.forEach(drink => {
        if (!allDrinks[drink.menuId]) {
          allDrinks[drink.menuId] = {
            menuId: drink.menuId,
            menuName: drink.menuName,
            categoryName: drink.categoryName,
            totalOrdered: 0,
            totalServed: 0,
            tables: []
          }
        }

        allDrinks[drink.menuId].totalOrdered += drink.count
        if (drink.served) {
          allDrinks[drink.menuId].totalServed += drink.count
        }

        if (!allDrinks[drink.menuId].tables.find(t => t.id === table.id)) {
          allDrinks[drink.menuId].tables.push({
            id: table.id,
            name: table.name,
            ordered: drink.count,
            served: drink.served ? drink.count : 0
          })
        }
      })
    })

    return Object.values(allDrinks)
  }

  // Grouper les menus par catégorie pour une table
  const groupMenusByCategory = (guests) => {
    const menusByCategory = {}

    guests.forEach(guest => {
      guest.menuChoices?.forEach(choice => {
        if (choice.menu) {
          const categoryName = choice.menu.category?.name || 'Autres'
          if (!menusByCategory[categoryName]) {
            menusByCategory[categoryName] = []
          }

          // Éviter les doublons (même menu pour plusieurs invités)
          const existingMenu = menusByCategory[categoryName].find(
            m => m.menuId === choice.menu_id
          )

          if (existingMenu) {
            existingMenu.count++
            existingMenu.guests.push(guest.full_name)
            // Si au moins un invité a ce menu servi, considérer comme servi
            if (choice.served) {
              existingMenu.served = true
              existingMenu.servedAt = choice.servedAt
              existingMenu.servedBy = choice.servedBy
            }
          } else {
            menusByCategory[categoryName].push({
              menuId: choice.menu_id,
              menuName: choice.menu.name,
              categoryName,
              count: 1,
              guests: [guest.full_name],
              served: choice.served,
              servedAt: choice.servedAt,
              servedBy: choice.servedBy,
              tableId: guest.table_id,
            })
          }
        }
      })
    })

    return menusByCategory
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
        <Card>
          <p className="text-red-600">{error || 'Événement non trouvé'}</p>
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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Protocole - {event.title}
            </h1>
            <p className="text-gray-600">
              Gestion du service des tables et menus
            </p>
          </div>
        </div>
      </div>

      {/* Statistiques */}
      {statistics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Menus totaux</p>
                <p className="text-2xl font-bold text-gray-900">{statistics.totalMenus}</p>
              </div>
              <FaUtensils className="text-3xl text-primary-600 opacity-50" />
            </div>
          </Card>
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Menus servis</p>
                <p className="text-2xl font-bold text-green-600">{statistics.servedMenus}</p>
              </div>
              <FaCheckCircle className="text-3xl text-green-600 opacity-50" />
            </div>
          </Card>
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">En attente</p>
                <p className="text-2xl font-bold text-amber-600">{statistics.pendingMenus}</p>
              </div>
              <FaClock className="text-3xl text-amber-600 opacity-50" />
            </div>
          </Card>
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Tables servies</p>
                <p className="text-2xl font-bold text-primary-600">
                  {statistics.tablesServed}/{statistics.totalTables}
                </p>
              </div>
            </div>
            <p className="text-gray-600">
              Créez d'abord des tables pour cet événement
            </p>
          </Card>
        </div>
      )
      }

      (
      <div className="space-y-6">
        {tables.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <FaTable className="text-6xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Aucune table pour cet événement
              </h3>
              <p className="text-gray-600">
                Créez d'abord des tables pour cet événement
              </p>
            </div>
          </Card>
        ) : activeTab === 'tables' ? (
          <div className="space-y-6">
            {tables.map((table) => {
              const menusByCategory = groupMenusByCategory(table.guests || [])
              const hasMenus = Object.keys(menusByCategory).length > 0

              return (
                <Card key={table.id} className="overflow-hidden">
                  <div className="bg-primary-50 px-6 py-4 border-b border-primary-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                          <FaTable className="text-primary-600" />
                          Table {table.name}
                        </h2>
                        {table.capacity && (
                          <p className="text-sm text-gray-600 mt-1">
                            Capacité : {table.capacity} places
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Invités</p>
                        <p className="text-xl font-bold text-gray-900">
                          {table.guests?.length || 0}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-6">
                    {/* Statut de la table */}
                    <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">Statut du service</span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleTableStatusChange(table.id, 'buffet')}
                            disabled={!canManageService()}
                            className={`px-3 py-1 rounded text-sm font-medium transition-colors ${table.service_status === 'buffet'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                              } ${!canManageService() ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                            Buffet
                          </button>
                          <button
                            onClick={() => handleTableStatusChange(table.id, 'nourriture')}
                            disabled={!canManageService()}
                            className={`px-3 py-1 rounded text-sm font-medium transition-colors ${table.service_status === 'nourriture'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                              } ${!canManageService() ? 'opacity-50 cursor-not-allowed' : ''}`}
                          >
                            Nourriture
                          </button>
                        </div>
                      </div>
                    </div>

                    {!hasMenus ? (
                      <div className="text-center py-8 text-gray-500">
                        <FaUtensils className="text-4xl mx-auto mb-2 opacity-50" />
                        <p>Aucun menu sélectionné pour cette table</p>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {Object.entries(menusByCategory).map(([categoryName, menus]) => (
                          <div key={categoryName}>
                            <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                              {categoryName.includes('Nourriture') || categoryName.includes('Plat') ? (
                                <FaUtensils className="text-primary-600" />
                              ) : (
                                <FaWineGlass className="text-secondary-600" />
                              )}
                              {categoryName}
                            </h3>
                            <div className="space-y-2">
                              {menus.map((menu) => (
                                <div
                                  key={menu.menuId}
                                  className={`
                                        flex items-center justify-between p-4 rounded-lg border-2 transition-all
                                        ${menu.served
                                      ? 'border-green-200 bg-green-50'
                                      : 'border-gray-200 bg-white hover:border-primary-300'
                                    }
                                      `}
                                >
                                  <div className="flex-1">
                                    <div className="flex items-center gap-3">
                                      <span className="font-semibold text-gray-900">
                                        {menu.menuName}
                                      </span>
                                      <span className="text-sm text-gray-500">
                                        (×{menu.count})
                                      </span>
                                      {menu.served && (
                                        <span className="flex items-center gap-1 text-green-600 text-sm">
                                          <FaCheckCircle />
                                          Servi
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">
                                      {menu.guests.join(', ')}
                                    </p>
                                    {menu.served && menu.servedAt && (
                                      <p className="text-xs text-gray-400 mt-1">
                                        Servi le {format(new Date(menu.servedAt), 'PPP à HH:mm', { locale: fr })}
                                        {menu.servedBy && (
                                          <span className="ml-2">par {menu.servedBy.name}</span>
                                        )}
                                      </p>
                                    )}
                                  </div>
                                  <Button
                                    variant={menu.served ? 'outline' : 'primary'}
                                    size="sm"
                                    onClick={() => handleMarkMenuServed(menu.tableId, menu.menuId, menu.served)}
                                    disabled={!canManageService()}
                                  >
                                    {menu.served ? (
                                      <>
                                        <FaTimesCircle className="mr-2" />
                                        Annuler
                                      </>
                                    ) : (
                                      <>
                                        <FaCheckCircle className="mr-2" />
                                        Marquer servi
                                      </>
                                    )}
                                  </Button>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Liste des invités */}
                    {table.guests && table.guests.length > 0 && (
                      <div className="mt-6 pt-6 border-t border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                          <FaUsers className="text-primary-600" />
                          Invités ({table.guests.length})
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {table.guests.map((guest) => (
                            <div
                              key={guest.id}
                              className="flex items-center gap-2 p-2 bg-gray-50 rounded"
                            >
                              <span className="text-sm text-gray-900">{guest.full_name}</span>
                              {guest.has_entered && (
                                <FaCheckCircle className="text-green-600 text-xs" />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              )
            })}
          </div>
        ) : (
          /* Section Boissons */
          <Card>
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <FaGlassCheers className="text-secondary-600" />
                Gestion des Boissons
              </h2>

              {getAllDrinks().length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <FaWineGlass className="text-6xl mx-auto mb-4 opacity-50" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Aucune boisson commandée
                  </h3>
                  <p className="text-gray-600">
                    Les boissons commandées apparaîtront ici
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {getAllDrinks().map((drink) => (
                    <div key={drink.menuId} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {drink.menuName}
                          </h3>
                          <p className="text-sm text-gray-500">
                            {drink.categoryName}
                          </p>
                        </div>
                        <div className="flex gap-4">
                          <div className="text-center">
                            <p className="text-sm text-gray-600">Commandées</p>
                            <p className="text-xl font-bold text-blue-600">
                              {drink.totalOrdered}
                            </p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-gray-600">Servies</p>
                            <p className="text-xl font-bold text-green-600 border-2 border-green-300 rounded px-2 py-1">
                              {drink.totalServed}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Tables où cette boisson est commandée */}
                      <div className="space-y-2">
                        <p className="text-sm font-medium text-gray-700 mb-2">Tables concernées:</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                          {drink.tables.map((tableInfo) => (
                            <div key={tableInfo.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <span className="text-sm text-gray-900">{tableInfo.name}</span>
                              <div className="flex gap-2">
                                <span className="text-xs text-blue-600">
                                  Commandé: {tableInfo.ordered}
                                </span>
                                <span className="text-xs text-green-600 font-medium">
                                  Servi: {tableInfo.served}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Actions pour gérer les boissons */}
                      {canManageService() && (
                        <div className="flex gap-2 mt-4">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDrinkOrder(drink.menuId, 'order')}
                          >
                            <FaPlus className="mr-2" />
                            Ajouter commande
                          </Button>
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handleDrinkOrder(drink.menuId, 'serve')}
                          >
                            <FaCheckCircle className="mr-2" />
                            Marquer servi
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        )}
      </div>
      )
    </div>
  )
// Sinon, utiliser DashboardLayout (accès authentifié)
return <DashboardLayout>{content}</DashboardLayout>
}

export default ProtocolPage
