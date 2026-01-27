import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Loading from '../../components/common/Loading'
import { guestsService } from '../../services/guestsService'
import { eventsService } from '../../services/eventsService'
import { sendInvitationWithCoverAndQRCode } from '../../utils/whatsapp'
import { toast } from '../../utils/toast'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale/fr'
import { motion } from 'framer-motion'
import {
  FaUsers,
  FaPlus,
  FaEdit,
  FaTrash,
  FaWhatsapp,
  FaQrcode,
  FaTable,
  FaCheckCircle,
  FaTimesCircle,
  FaCalendarAlt,
} from 'react-icons/fa'
import { QRCodeSVG } from 'qrcode.react'

function AllGuestsPage() {
  const { userRole } = useAuth()
  const [guests, setGuests] = useState([])
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedGuest, setSelectedGuest] = useState(null)
  const [showQRCode, setShowQRCode] = useState(false)
  const [filterEventId, setFilterEventId] = useState('all')

  useEffect(() => {
    const fetchData = async () => {
      if (!userRole?.organizer_id) {
        setLoading(false)
        return
      }

      try {
        // Récupérer tous les événements de l'organisateur
        const eventsData = await eventsService.getEvents(userRole.organizer_id)
        setEvents(eventsData || [])

        // Récupérer tous les invités de tous les événements
        const allGuests = []
        for (const event of eventsData || []) {
          try {
            const guestsData = await guestsService.getGuestsByEvent(event.id)
            if (guestsData) {
              allGuests.push(...guestsData.map(guest => ({ ...guest, event })))
            }
          } catch (err) {
            console.error(`Error fetching guests for event ${event.id}:`, err)
          }
        }
        setGuests(allGuests)
      } catch (err) {
        console.error('Error fetching data:', err)
        setError('Erreur lors du chargement des données')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [userRole])

  const handleDelete = async (guestId) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet invité ?')) {
      return
    }

    try {
      await guestsService.deleteGuest(guestId)
      setGuests(guests.filter(g => g.id !== guestId))
    } catch (err) {
      console.error('Error deleting guest:', err)
      alert('Erreur lors de la suppression')
    }
  }

  const handleSendWhatsApp = async (guest) => {
    if (!guest.phone) {
      toast.error('Aucun numéro de téléphone enregistré pour cet invité')
      return
    }

    const invitation = guest.invitation?.[0]
    if (!invitation) {
      toast.error('Aucune invitation générée pour cet invité')
      return
    }

    try {
      const invitationUrl = `${window.location.origin}/invitation/${invitation.token}`
      await sendInvitationWithCoverAndQRCode(
        guest.phone,
        guest.full_name,
        invitationUrl,
        guest.event?.title || '',
        guest.event?.whatsapp_message || '',
        guest.event?.cover_image || null,
        invitation.id
      )
      toast.success('Message WhatsApp envoyé avec succès')
    } catch (error) {
      console.error('Erreur lors de l\'envoi WhatsApp:', error)
      toast.error(error.message || 'Erreur lors de l\'envoi du message WhatsApp')
    }
  }

  const handleShowQRCode = async (guest) => {
    // Si pas d'invitation, en créer une
    if (!guest.invitation || guest.invitation.length === 0) {
      try {
        const { invitationsService } = await import('../../services/invitationsService')
        const token = invitationsService.generateToken()
        const invitation = await invitationsService.createInvitation(guest.id, token)
        setGuests(guests.map(g => 
          g.id === guest.id 
            ? { ...g, invitation: [invitation] }
            : g
        ))
        setSelectedGuest({ ...guest, invitation: [invitation] })
      } catch (err) {
        console.error('Error creating invitation:', err)
        alert('Erreur lors de la création de l\'invitation')
        return
      }
    } else {
      setSelectedGuest(guest)
    }
    setShowQRCode(true)
  }

  const generateQRCodeUrl = (token) => {
    return `${window.location.origin}/invitation/${token}`
  }

  const filteredGuests = filterEventId === 'all' 
    ? guests 
    : guests.filter(g => g.event_id === filterEventId)

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center min-h-screen">
          <Loading size="lg" />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">
                Tous les invités
              </h1>
              <p className="text-gray-300">
                {filteredGuests.length} invité{filteredGuests.length > 1 ? 's' : ''}
              </p>
            </div>
          </div>

          {/* Filtre par événement */}
          {events.length > 0 && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Filtrer par événement
              </label>
              <select
                value={filterEventId}
                onChange={(e) => setFilterEventId(e.target.value)}
                className="px-4 py-2 bg-gray-800/50 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-white"
              >
                <option value="all">Tous les événements</option>
                {events.map((event) => (
                  <option key={event.id} value={event.id}>
                    {event.title}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* QR Code Modal */}
        {showQRCode && selectedGuest && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-gray-800/90 backdrop-blur-md border border-gray-700/50 rounded-xl p-8 max-w-md w-full shadow-2xl shadow-purple-500/25"
            >
              <div className="text-center">
                <h3 className="text-2xl font-bold text-white mb-2">
                  QR Code - {selectedGuest.full_name}
                </h3>
                <p className="text-sm text-gray-400 mb-4">{selectedGuest.event?.title}</p>
                <div className="flex justify-center mb-4">
                  <QRCodeSVG
                    value={generateQRCodeUrl(selectedGuest.invitation[0].token)}
                    size={200}
                    level="H"
                  />
                </div>
                <p className="text-sm text-gray-500 mb-4">
                  {generateQRCodeUrl(selectedGuest.invitation[0].token)}
                </p>
                <Button
                  variant="primary"
                  onClick={() => setShowQRCode(false)}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0"
                >
                  Fermer
                </Button>
              </div>
            </motion.div>
          </div>
        )}

        {filteredGuests.length === 0 ? (
          <Card dark>
            <div className="text-center py-12">
              <FaUsers className="text-6xl text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">
                Aucun invité pour le moment
              </h3>
              <p className="text-gray-400 mb-6">
                {filterEventId === 'all' 
                  ? 'Créez un événement et ajoutez vos premiers invités'
                  : 'Aucun invité pour cet événement'
                }
              </p>
              {events.length > 0 && (
                <Link to="/events">
                  <Button variant="primary" className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0">
                    <FaCalendarAlt className="mr-2" />
                    Voir les événements
                  </Button>
                </Link>
              )}
            </div>
          </Card>
        ) : (
          <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-700/50">
                <thead className="bg-gray-900/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Nom
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Événement
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Téléphone
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Table
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Statut
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700/50">
                  {filteredGuests.map((guest) => (
                    <tr key={guest.id} className="hover:bg-gray-700/30 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-white">
                          {guest.full_name}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Link
                          to={`/events/${guest.event_id}`}
                          className="text-sm text-purple-400 hover:text-purple-300 flex items-center gap-1"
                        >
                          <FaCalendarAlt className="text-xs" />
                          {guest.event?.title || 'Événement inconnu'}
                        </Link>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-400">
                          {guest.phone || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-400">
                          {guest.table?.name || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          {guest.has_entered ? (
                            <span className="flex items-center gap-1 text-green-400">
                              <FaCheckCircle />
                              <span className="text-xs">Entré</span>
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-gray-500">
                              <FaTimesCircle />
                              <span className="text-xs">Non entré</span>
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleShowQRCode(guest)}
                            className="text-purple-400 hover:text-purple-300 transition-colors"
                            title="Voir QR Code"
                          >
                            <FaQrcode />
                          </button>
                          {guest.phone && (
                            <button
                              onClick={() => handleSendWhatsApp(guest)}
                              className="text-green-400 hover:text-green-300 transition-colors"
                              title="Envoyer via WhatsApp"
                            >
                              <FaWhatsapp />
                            </button>
                          )}
                          <Link
                            to={`/events/${guest.event_id}/guests/${guest.id}/edit`}
                            className="text-purple-400 hover:text-purple-300 transition-colors"
                          >
                            <FaEdit />
                          </Link>
                          <button
                            onClick={() => handleDelete(guest.id)}
                            className="text-red-400 hover:text-red-300 transition-colors"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default AllGuestsPage
