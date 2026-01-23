import { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Loading from '../../components/common/Loading'
import { eventsService } from '../../services/eventsService'
import { useStatistics } from '../../hooks/useStatistics'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale/fr'
import { motion } from 'framer-motion'
import {
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaEdit,
  FaArrowLeft,
  FaUsers,
  FaQrcode,
  FaCheckCircle,
  FaUser,
  FaUserFriends,
  FaUtensils,
  FaTable,
  FaUserShield,
  FaShieldAlt,
  FaUserCheck,
  FaHeart,
} from 'react-icons/fa'

function EventDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { userRole, isOrganizer, isSuperAdmin } = useAuth()
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const stats = useStatistics(id)

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const data = await eventsService.getEventById(id)
        setEvent(data)
      } catch (err) {
        console.error('Error fetching event:', err)
        setError('Erreur lors du chargement de l\'événement')
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchEvent()
    }
  }, [id])

  const handleDelete = async () => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet événement ? Cette action est irréversible.')) {
      return
    }

    try {
      await eventsService.deleteEvent(id)
      navigate('/events')
    } catch (err) {
      console.error('Error deleting event:', err)
      alert('Erreur lors de la suppression')
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center min-h-screen">
          <Loading size="lg" />
        </div>
      </DashboardLayout>
    )
  }

  if (error || !event) {
    return (
      <DashboardLayout>
        <div className="container mx-auto px-4 py-8">
          <Card>
            <p className="text-red-600">{error || 'Événement non trouvé'}</p>
            <Link to="/events" className="mt-4 inline-block">
              <Button variant="primary">Retour aux événements</Button>
            </Link>
          </Card>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <Link
            to="/events"
            className="text-primary-600 hover:text-primary-700 flex items-center gap-2 mb-4"
          >
            <FaArrowLeft />
            Retour aux événements
          </Link>
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold text-gray-900">{event.title}</h1>
            {(isOrganizer || isSuperAdmin) && (
              <div className="flex gap-3">
                <Link to={`/events/${id}/edit`}>
                  <Button variant="primary">
                    <FaEdit className="mr-2" />
                    Modifier
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Image de couverture */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <img
            src={event.cover_image || '/imgs/mariage-cover.jpg'}
            alt={event.title}
            className="w-full h-64 md:h-96 object-cover rounded-lg shadow-lg"
          />
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Colonne principale */}
          <div className="lg:col-span-2 space-y-6">
            {/* Informations principales */}
            <Card>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Informations</h2>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <FaUser className="text-primary-600 mt-1" />
                  <div>
                    <p className="text-sm text-gray-600">Mariés</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {event.groom_name} & {event.bride_name}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <FaCalendarAlt className="text-primary-600 mt-1" />
                  <div>
                    <p className="text-sm text-gray-600">Date et heure</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {format(new Date(event.event_date), 'PPP à HH:mm', { locale: fr })}
                    </p>
                  </div>
                </div>

                {event.location && (
                  <div className="flex items-start gap-3">
                    <FaMapMarkerAlt className="text-primary-600 mt-1" />
                    <div>
                      <p className="text-sm text-gray-600">Lieu</p>
                      <p className="text-lg font-semibold text-gray-900">{event.location}</p>
                    </div>
                  </div>
                )}

                {event.room_address && (
                  <div className="flex items-start gap-3">
                    <FaMapMarkerAlt className="text-primary-600 mt-1" />
                    <div>
                      <p className="text-sm text-gray-600">Adresse de la salle/lieu de mariage</p>
                      <p className="text-lg font-semibold text-gray-900">{event.room_address}</p>
                    </div>
                  </div>
                )}

                <div>
                  <p className="text-sm text-gray-600 mb-1">Statut</p>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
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
                </div>
              </div>
            </Card>

            {/* Images */}
            {(event.couple_image || event.room_image) && (
              <Card>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Photos</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {event.couple_image && (
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Photo du couple</p>
                      <img
                        src={event.couple_image}
                        alt="Couple"
                        className="w-full h-64 object-cover rounded-lg"
                      />
                    </div>
                  )}
                  {event.room_image && (
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Photo de la salle/lieu de mariage</p>
                      <img
                        src={event.room_image}
                        alt="Salle/lieu de mariage"
                        className="w-full h-64 object-cover rounded-lg"
                      />
                    </div>
                  )}
                </div>
              </Card>
            )}

            {/* Programme */}
            {event.program && (
              <Card>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Programme</h2>
                <div className="prose max-w-none">
                  <p className="text-gray-700 whitespace-pre-line">{event.program}</p>
                </div>
              </Card>
            )}

            {/* Message de bienvenue */}
            {event.welcome_message && (
              <Card>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Message de bienvenue</h2>
                <p className="text-gray-700 whitespace-pre-line">{event.welcome_message}</p>
              </Card>
            )}
          </div>

          {/* Sidebar - Statistiques */}
          <div className="space-y-6">
            <Card>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Statistiques</h2>
              {stats.loading ? (
                <Loading size="sm" />
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FaUsers className="text-primary-600" />
                      <span className="text-gray-600">Invités</span>
                    </div>
                    <span className="font-bold text-gray-900">{stats.totalGuests}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FaQrcode className="text-primary-600" />
                      <span className="text-gray-600">Invitations</span>
                    </div>
                    <span className="font-bold text-gray-900">{stats.totalInvitations}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FaCheckCircle className="text-green-600" />
                      <span className="text-gray-600">Confirmations</span>
                    </div>
                    <span className="font-bold text-gray-900">{stats.confirmedGuests}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FaUsers className="text-blue-600" />
                      <span className="text-gray-600">Entrés</span>
                    </div>
                    <span className="font-bold text-gray-900">{stats.guestsEntered}</span>
                  </div>
                </div>
              )}
            </Card>

            {/* Actions rapides */}
            <Card>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Actions rapides</h2>
              <div className="space-y-3">
                <Link to={`/events/${id}/guests`} className="block">
                  <Button variant="outline" className="flex items-center justify-center w-full">
                    <FaUserFriends className="mr-2" />
                    Gérer les invités
                  </Button>
                </Link>
                <Link to={`/events/${id}/invitations`} className="block">
                  <Button variant="outline" className="flex items-center justify-center w-full">
                    <FaQrcode className="mr-2" />
                    Voir les invitations
                  </Button>
                </Link>
                <Link to={`/events/${id}/guestbook`} className="block">
                  <Button variant="outline" className="flex items-center justify-center w-full">
                    <FaHeart className="mr-2" />
                    Livre d'or
                  </Button>
                </Link>
                <Link to={`/protocol/${id}`} className="block">
                  <Button variant="outline" className="flex items-center justify-center w-full">
                    <FaUtensils className="mr-2" />
                    Protocole
                  </Button>
                </Link>
                <Link to={`/security/${id}`} className="block">
                  <Button variant="outline" className="flex items-center justify-center w-full">
                    <FaShieldAlt className="mr-2" />
                    Sécurité
                  </Button>
                </Link>
                <Link to={`/security/${id}/members`} className="block">
                  <Button variant="outline" className="flex items-center justify-center w-full">
                    <FaUsers className="mr-2" />
                    Membres Sécurité
                  </Button>
                </Link>
                <Link to={`/protocol/${id}/members`} className="block">
                  <Button variant="outline" className="flex items-center justify-center w-full">
                    <FaUsers className="mr-2" />
                    Membres Protocole
                  </Button>
                </Link>
                <Link to={`/events/${id}/tables`} className="block">
                  <Button variant="outline" className="flex items-center justify-center w-full">
                    <FaTable className="mr-2" />
                    Gérer les tables
                  </Button>
                </Link>
                <Link to={`/events/${id}/menus`} className="block">
                  <Button variant="outline" className="flex items-center justify-center w-full">
                    <FaUtensils className="mr-2" />
                    Gérer les menus
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default EventDetailPage
