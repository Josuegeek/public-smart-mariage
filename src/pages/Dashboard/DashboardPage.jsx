import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Loading from '../../components/common/Loading'
import { StatCardSkeleton, EventCardSkeleton } from '../../components/common/Skeleton'
import { useStatistics } from '../../hooks/useStatistics'
import { eventsService } from '../../services/eventsService'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale/fr'
import {
  FaCalendarAlt,
  FaUsers,
  FaQrcode,
  FaCheckCircle,
  FaPlus,
  FaEye,
  FaEdit,
  FaTrash,
} from 'react-icons/fa'

function DashboardPage() {
  const { user, userRole, isOrganizer, isSuperAdmin } = useAuth()
  const stats = useStatistics()
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchEvents = async () => {
      if (!userRole?.organizer_id) {
        setLoading(false)
        return
      }

      try {
        const data = await eventsService.getEvents(userRole.organizer_id)
        setEvents(data || [])
      } catch (err) {
        console.error('Error fetching events:', err)
        setError('Erreur lors du chargement des événements')
      } finally {
        setLoading(false)
      }
    }

    fetchEvents()
  }, [userRole])

  const handleDeleteEvent = async (eventId) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet événement ?')) {
      return
    }

    try {
      await eventsService.deleteEvent(eventId)
      setEvents(events.filter(e => e.id !== eventId))
    } catch (err) {
      console.error('Error deleting event:', err)
      alert('Erreur lors de la suppression')
    }
  }

  return (
    <DashboardLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-white mb-2">
            Bienvenue {userRole?.organizer?.name || user?.email} !
          </h1>
          <p className="text-gray-300">
            Gérez vos événements et suivez vos statistiques en temps réel
          </p>
        </motion.div>

        {/* Statistics Cards */}
        {stats.loading ? (
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <StatCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card dark hover>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-300 mb-1">Événements</p>
                    <p className="text-3xl font-bold text-purple-400">{stats.totalEvents}</p>
                  </div>
                  <FaCalendarAlt className="text-4xl text-purple-500/30" />
                </div>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card dark hover>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-300 mb-1">Invités</p>
                    <p className="text-3xl font-bold text-pink-400">{stats.totalGuests}</p>
                  </div>
                  <FaUsers className="text-4xl text-pink-500/30" />
                </div>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card dark hover>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-300 mb-1">Invitations</p>
                    <p className="text-3xl font-bold text-blue-400">{stats.totalInvitations}</p>
                  </div>
                  <FaQrcode className="text-4xl text-blue-500/30" />
                </div>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card dark hover>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-300 mb-1">Confirmations</p>
                    <p className="text-3xl font-bold text-green-400">{stats.confirmedGuests}</p>
                  </div>
                  <FaCheckCircle className="text-4xl text-green-500/30" />
                </div>
              </Card>
            </motion.div>
          </div>
        )}

        {/* Events Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">Mes Événements</h2>
            {(isOrganizer || isSuperAdmin) && (
              <Link to="/events/new">
                <Button variant="primary"
                className="flex flex-row justify-start items-center bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0 shadow-lg shadow-purple-500/25"
                >
                  <FaPlus className="mr-2" />
                  Créer un événement
                </Button>
              </Link>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <EventCardSkeleton key={i} />
              ))}
            </div>
          ) : error ? (
            <Card dark>
              <p className="text-red-400">{error}</p>
            </Card>
          ) : events.length === 0 ? (
            <Card dark>
              <div className="text-center py-12">
                <FaCalendarAlt className="text-6xl text-gray-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">
                  Aucun événement pour le moment
                </h3>
                <p className="text-gray-400 mb-6">
                  Créez votre premier événement pour commencer
                </p>
                {(isOrganizer || isSuperAdmin) && (
                  <Link to="/events/new">
                    <Button variant="primary"
                    className="flex flex-row mx-auto items-center bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0 shadow-lg shadow-purple-500/25"
                    >
                      <FaPlus className="mr-2" />
                      Créer mon premier événement
                    </Button>
                  </Link>
                )}
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event, index) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card dark hover className="h-full flex flex-col">
                    <img
                      src={event.cover_image || '/imgs/mariage-cover.jpg'}
                      alt={event.title}
                      className="w-full h-48 object-cover rounded-t-lg mb-4"
                    />
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-white mb-2">{event.title}</h3>
                      <div className="space-y-2 mb-4 text-sm text-gray-400">
                        <p>
                          <span className="font-medium text-gray-300">Mariés :</span> {event.groom_name} & {event.bride_name}
                        </p>
                        <p>
                          <span className="font-medium text-gray-300">Date :</span>{' '}
                          {format(new Date(event.event_date), 'PPP', { locale: fr })}
                        </p>
                        {event.location && (
                          <p>
                            <span className="font-medium text-gray-300">Lieu :</span> {event.location}
                          </p>
                        )}
                        <p>
                          <span className="font-medium text-gray-300">Statut :</span>{' '}
                          <span className={`px-2 py-1 rounded text-xs ${
                            event.status === 'published' ? 'bg-green-900/50 text-green-300 border border-green-500/30' :
                            event.status === 'draft' ? 'bg-gray-700/50 text-gray-300 border border-gray-500/30' :
                            event.status === 'completed' ? 'bg-blue-900/50 text-blue-300 border border-blue-500/30' :
                            'bg-red-900/50 text-red-300 border border-red-500/30'
                          }`}>
                            {event.status === 'published' ? 'Publié' :
                             event.status === 'draft' ? 'Brouillon' :
                             event.status === 'completed' ? 'Terminé' :
                             'Annulé'}
                          </span>
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2 pt-4 border-t border-gray-700/50">
                      <Link
                        to={`/events/${event.id}`}
                        className="flex-1"
                      >
                        <Button variant="outline" size="sm" className="flex items-center justify-center w-full border-gray-600 text-gray-300 hover:border-purple-500 hover:text-purple-400">
                          <FaEye className="mr-2" />
                          Voir
                        </Button>
                      </Link>
                      <Link
                        to={`/events/${event.id}/edit`}
                        className="flex-1"
                      >
                        <Button variant="ghost" size="sm" className="flex items-center justify-center w-full text-gray-300 hover:text-purple-400 hover:bg-gray-700/50">
                          <FaEdit className="mr-2" />
                          Modifier
                        </Button>
                      </Link>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteEvent(event.id)}
                        className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                      >
                        <FaTrash />
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}

export default DashboardPage
