import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Loading from '../../components/common/Loading'
import { eventsService } from '../../services/eventsService'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale/fr'
import {
  FaCalendarAlt,
  FaPlus,
  FaEye,
  FaEdit,
  FaTrash,
  FaMapMarkerAlt,
} from 'react-icons/fa'

function EventsListPage() {
  const { userRole, isOrganizer, isSuperAdmin } = useAuth()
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
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet événement ? Cette action est irréversible.')) {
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
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Mes Événements</h1>
            <p className="text-gray-300">Gérez tous vos événements en un seul endroit</p>
          </div>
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
          <div className="flex justify-center py-12">
            <Loading size="lg" />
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
                Créez votre premier événement pour commencer à gérer vos mariages
              </p>
              {(isOrganizer || isSuperAdmin) && (
                <Link to="/events/new" className="flex flex-row justify-center">
                  <Button variant="primary"
                  className="flex flex-row items-center bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0 shadow-lg shadow-purple-500/25"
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
                      <p className="flex items-center gap-2">
                        <FaCalendarAlt className="text-gray-500" />
                        {format(new Date(event.event_date), 'PPP', { locale: fr })}
                      </p>
                      {event.location && (
                        <p className="flex items-center gap-2">
                          <FaMapMarkerAlt className="text-gray-500" />
                          {event.location}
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
    </DashboardLayout>
  )
}

export default EventsListPage
