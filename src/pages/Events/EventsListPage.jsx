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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Mes Événements</h1>
            <p className="text-gray-600">Gérez tous vos événements en un seul endroit</p>
          </div>
          {(isOrganizer || isSuperAdmin) && (
            <Link to="/events/new">
              <Button variant="primary"
              className="flex flex-row justify-start items-center"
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
          <Card>
            <p className="text-red-600">{error}</p>
          </Card>
        ) : events.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <FaCalendarAlt className="text-6xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Aucun événement pour le moment
              </h3>
              <p className="text-gray-600 mb-6">
                Créez votre premier événement pour commencer à gérer vos mariages
              </p>
              {(isOrganizer || isSuperAdmin) && (
                <Link to="/events/new" className="flex flex-row justify-center">
                  <Button variant="primary"
                  className="flex flex-row items-center"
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
                <Card hover className="h-full flex flex-col">
                  <img
                    src={event.cover_image || '/imgs/mariage-cover.jpg'}
                    alt={event.title}
                    className="w-full h-48 object-cover rounded-t-lg mb-4"
                  />
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{event.title}</h3>
                    <div className="space-y-2 mb-4 text-sm text-gray-600">
                      <p>
                        <span className="font-medium">Mariés :</span> {event.groom_name} & {event.bride_name}
                      </p>
                      <p className="flex items-center gap-2">
                        <FaCalendarAlt className="text-gray-400" />
                        {format(new Date(event.event_date), 'PPP', { locale: fr })}
                      </p>
                      {event.location && (
                        <p className="flex items-center gap-2">
                          <FaMapMarkerAlt className="text-gray-400" />
                          {event.location}
                        </p>
                      )}
                      <p>
                        <span className="font-medium">Statut :</span>{' '}
                        <span className={`px-2 py-1 rounded text-xs ${
                          event.status === 'published' ? 'bg-green-100 text-green-800' :
                          event.status === 'draft' ? 'bg-gray-100 text-gray-800' :
                          event.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {event.status === 'published' ? 'Publié' :
                           event.status === 'draft' ? 'Brouillon' :
                           event.status === 'completed' ? 'Terminé' :
                           'Annulé'}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 pt-4 border-t border-gray-200">
                    <Link
                      to={`/events/${event.id}`}
                      className="flex-1"
                    >
                      <Button variant="outline" size="sm" className="flex items-center justify-center w-full">
                        <FaEye className="mr-2" />
                        Voir
                      </Button>
                    </Link>
                    <Link
                      to={`/events/${event.id}/edit`}
                      className="flex-1"
                    >
                      <Button variant="ghost" size="sm" className="flex items-center justify-center w-full">
                        <FaEdit className="mr-2" />
                        Modifier
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteEvent(event.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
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
