import { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Loading from '../../components/common/Loading'
import { tablesService } from '../../services/tablesService'
import { eventsService } from '../../services/eventsService'
import { guestsService } from '../../services/guestsService'
import { motion } from 'framer-motion'
import {
  FaArrowLeft,
  FaPlus,
  FaEdit,
  FaTrash,
  FaTable,
  FaUsers,
} from 'react-icons/fa'

function TablesListPage() {
  const { eventId } = useParams()
  const navigate = useNavigate()
  const { userRole } = useAuth()
  const [tables, setTables] = useState([])
  const [event, setEvent] = useState(null)
  const [guestsCount, setGuestsCount] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tablesData, eventData] = await Promise.all([
          tablesService.getTablesByEvent(eventId),
          eventsService.getEventById(eventId),
        ])
        setTables(tablesData || [])
        setEvent(eventData)

        // Compter les invités par table
        const guestsData = await guestsService.getGuestsByEvent(eventId)
        const count = {}
        guestsData?.forEach(guest => {
          if (guest.table_id) {
            count[guest.table_id] = (count[guest.table_id] || 0) + 1
          }
        })
        setGuestsCount(count)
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

  const handleDelete = async (tableId) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette table ? Les invités assignés à cette table ne seront pas supprimés, mais leur table sera réinitialisée.')) {
      return
    }

    try {
      await tablesService.deleteTable(tableId)
      setTables(tables.filter(t => t.id !== tableId))
    } catch (err) {
      console.error('Error deleting table:', err)
      alert('Erreur lors de la suppression. Cette table ne peut peut-être pas être supprimée car elle est utilisée.')
    }
  }

  const isOrganizer = userRole?.roles?.name === 'organizer' || userRole?.role?.name === 'organizer'
  const isSuperAdmin = userRole?.roles?.name === 'super_admin' || userRole?.role?.name === 'super_admin'

  if (loading) {
    return (
      <DashboardLayout>
        <Loading />
      </DashboardLayout>
    )
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-red-600">{error}</p>
          <Link to="/events" className="text-primary-600 hover:underline mt-4 inline-block">
            Retour aux événements
          </Link>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 p-3">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to={`/events/${eventId}`}
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              <FaArrowLeft className="text-xl" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Gestion des Tables</h1>
              {event && (
                <p className="text-gray-600 mt-1">{event.title}</p>
              )}
            </div>
          </div>
          {(isOrganizer || isSuperAdmin) && (
            <Link to={`/events/${eventId}/tables/new`}>
              <Button variant="primary">
                <FaPlus className="mr-2" />
                Nouvelle Table
              </Button>
            </Link>
          )}
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-primary-100 rounded-lg">
                <FaTable className="text-primary-600 text-xl" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Tables</p>
                <p className="text-2xl font-bold text-gray-900">{tables.length}</p>
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-secondary-100 rounded-lg">
                <FaUsers className="text-secondary-600 text-xl" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Invités Assignés</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Object.values(guestsCount).reduce((sum, count) => sum + count, 0)}
                </p>
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <FaTable className="text-green-600 text-xl" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Tables Utilisées</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Object.keys(guestsCount).length}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Liste des tables */}
        {tables.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <FaTable className="text-6xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Aucune table créée
              </h3>
              <p className="text-gray-600 mb-6">
                Commencez par créer votre première table pour organiser vos invités.
              </p>
              {(isOrganizer || isSuperAdmin) && (
                <Link to={`/events/${eventId}/tables/new`}>
                  <Button variant="primary">
                    <FaPlus className="mr-2" />
                    Créer une Table
                  </Button>
                </Link>
              )}
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tables.map((table, index) => (
              <motion.div
                key={table.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary-100 rounded-lg">
                        <FaTable className="text-primary-600" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">{table.name}</h3>
                        {table.capacity && (
                          <p className="text-sm text-gray-600">
                            Capacité: {table.capacity} places
                          </p>
                        )}
                      </div>
                    </div>
                    {(isOrganizer || isSuperAdmin) && (
                      <div className="flex gap-2">
                        <Link to={`/events/${eventId}/tables/${table.id}/edit`}>
                          <button className="p-2 text-gray-600 hover:text-primary-600 transition-colors">
                            <FaEdit />
                          </button>
                        </Link>
                        <button
                          onClick={() => handleDelete(table.id)}
                          className="p-2 text-gray-600 hover:text-red-600 transition-colors"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Invités assignés</span>
                      <span className="font-semibold text-gray-900">
                        {guestsCount[table.id] || 0}
                        {table.capacity && ` / ${table.capacity}`}
                      </span>
                    </div>
                    {table.capacity && (
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-primary-600 h-2 rounded-full transition-all"
                          style={{
                            width: `${Math.min(
                              ((guestsCount[table.id] || 0) / table.capacity) * 100,
                              100
                            )}%`,
                          }}
                        />
                      </div>
                    )}
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* Bouton flottant pour créer une table */}
        {(isOrganizer || isSuperAdmin) && (
          <Link
            to={`/events/${eventId}/tables/new`}
            className="fixed bottom-8 right-8 z-50"
          >
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <Button
                variant="primary"
                size="lg"
                className="rounded-full w-16 h-16 shadow-lg flex items-center justify-center"
              >
                <FaPlus className="text-2xl" />
              </Button>
            </motion.div>
          </Link>
        )}
      </div>
    </DashboardLayout>
  )
}

export default TablesListPage
