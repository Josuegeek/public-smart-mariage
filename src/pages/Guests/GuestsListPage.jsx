import { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Loading from '../../components/common/Loading'
import { guestsService } from '../../services/guestsService'
import { eventsService } from '../../services/eventsService'
import { invitationsService } from '../../services/invitationsService'
import { menusService } from '../../services/menusService'
import { supabase } from '../../lib/supabase'
import { sendInvitationWithCoverAndQRCode } from '../../utils/whatsapp'
import { toast } from '../../utils/toast'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale/fr'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaUsers,
  FaPlus,
  FaEdit,
  FaTrash,
  FaWhatsapp,
  FaQrcode,
  FaTable,
  FaPhone,
  FaCheckCircle,
  FaTimesCircle,
  FaUtensils,
  FaEye,
  FaTimes,
  FaEllipsisV,
} from 'react-icons/fa'
import { QRCodeSVG } from 'qrcode.react'

function GuestsListPage() {
  const { eventId } = useParams()
  const navigate = useNavigate()
  const { userRole } = useAuth()
  const [guests, setGuests] = useState([])
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedGuest, setSelectedGuest] = useState(null)
  const [showQRCode, setShowQRCode] = useState(false)
  const [showGuestDetails, setShowGuestDetails] = useState(false)
  const [guestDetails, setGuestDetails] = useState(null)
  const [loadingDetails, setLoadingDetails] = useState(false)
  const [showActionModal, setShowActionModal] = useState(false)
  const [selectedGuestForActions, setSelectedGuestForActions] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      if (!eventId) {
        setError('ID d\'événement manquant')
        setLoading(false)
        return
      }

      try {
        const [guestsData, eventData] = await Promise.all([
          guestsService.getGuestsByEvent(eventId),
          eventsService.getEventById(eventId),
        ])
        setGuests(guestsData || [])
        setEvent(eventData)
      } catch (err) {
        console.error('Error fetching data:', err)
        setError(`Erreur lors du chargement des données: ${err.message || err}`)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [eventId])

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
        event?.title || '',
        event?.whatsapp_message || '',
        event?.cover_image || null,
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

  const handleViewGuestDetails = async (guest) => {
    setShowGuestDetails(true)
    setLoadingDetails(true)
    setGuestDetails(null)

    try {
      // Récupérer les détails complets de l'invité
      const guestData = await guestsService.getGuestById(guest.id)

      // Récupérer les choix de menus
      const { data: menuChoices, error: choicesError } = await supabase
        .from('menu_choices')
        .select(`
          *,
          menu:menu_id (
            id,
            name,
            category_id
          )
        `)
        .eq('guest_id', guest.id)

      if (choicesError) {
        console.error('Error fetching menu choices:', choicesError)
      }

      // Récupérer les catégories pour afficher les menus groupés
      let menusByCategory = {}
      if (menuChoices && menuChoices.length > 0) {
        const categoryIds = [...new Set(menuChoices.map(mc => mc.menu?.category_id).filter(Boolean))]
        for (const categoryId of categoryIds) {
          const { data: category } = await supabase
            .from('menu_categories')
            .select('*')
            .eq('id', categoryId)
            .single()

          if (category) {
            const menus = menuChoices
              .filter(mc => mc.menu?.category_id === categoryId)
              .map(mc => mc.menu)
              .filter(Boolean)

            menusByCategory[category.name] = menus
          }
        }
      }

      setGuestDetails({
        ...guestData,
        menuChoices: menuChoices || [],
        menusByCategory,
      })
    } catch (err) {
      console.error('Error fetching guest details:', err)
      alert('Erreur lors du chargement des détails')
    } finally {
      setLoadingDetails(false)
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
          <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
            <p className="text-red-400">{error || 'Événement non trouvé'}</p>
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
            to={`/events/${eventId}`}
            className="text-purple-400 hover:text-purple-300 flex items-center gap-2 mb-4 transition-colors"
          >
            ← Retour à l'événement
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">
                Invités - {event.title}
              </h1>
              <p className="text-gray-300">
                {guests.length} invité{guests.length > 1 ? 's' : ''}
              </p>
            </div>
            <Link to={`/events/${eventId}/guests/new`}>
              <Button variant="primary">
                <FaPlus className="mr-2" />
                Ajouter un invité
              </Button>
            </Link>
          </div>
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50">
            <div className="text-center">
              <p className="text-sm text-gray-300">Total</p>
              <p className="text-2xl font-bold text-white">{guests.length}</p>
            </div>
          </Card>
          <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50">
            <div className="text-center">
              <p className="text-sm text-gray-300">Confirmés</p>
              <p className="text-2xl font-bold text-blue-400">
                {guests.filter(g => g.confirmed).length}
              </p>
            </div>
          </Card>
          <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50">
            <div className="text-center">
              <p className="text-sm text-gray-300">Non confirmés</p>
              <p className="text-2xl font-bold text-amber-400">
                {guests.filter(g => !g.confirmed).length}
              </p>
            </div>
          </Card>
          <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50">
            <div className="text-center">
              <p className="text-sm text-gray-300">Entrés</p>
              <p className="text-2xl font-bold text-green-400">
                {guests.filter(g => g.has_entered).length}
              </p>
            </div>
          </Card>
        </div>

        {/* QR Code Modal */}
        {showQRCode && selectedGuest && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white/60 backdrop-blur-md border border-gray-700/50 rounded-lg p-8 max-w-md w-full"
            >
              <div className="text-center">
                <h3 className="text-2xl font-bold text-white mb-2">
                  QR Code - {selectedGuest.full_name}
                </h3>
                <div className="flex justify-center mb-4">
                  <QRCodeSVG
                    value={generateQRCodeUrl(selectedGuest.invitation[0].token)}
                    size={200}
                    level="H"
                  />
                </div>
                <p className="text-sm text-gray-300 mb-4">
                  {generateQRCodeUrl(selectedGuest.invitation[0].token)}
                </p>
                <Button
                  variant="primary"
                  onClick={() => setShowQRCode(false)}
                  className="w-full"
                >
                  Fermer
                </Button>
              </div>
            </motion.div>
          </div>
        )}

        {guests.length === 0 ? (
          <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
            <div className="text-center py-12">
              <FaUsers className="text-6xl text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">
                Aucun invité pour le moment
              </h3>
              <p className="text-gray-400 mb-6">
                Commencez par ajouter des invités à votre événement
              </p>
              <Link to={`/events/${eventId}/guests/new`}>
                <Button variant="primary">
                  <FaPlus className="mr-2" />
                  Ajouter un invité
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 rounded-lg h-max overflow-y-visible">
            <div className="overflow-x-auto overflow-y-visible">
              <table className="min-w-full divide-y divide-gray-700">
                <thead className="bg-gray-800/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Noms
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Téléphone
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Table
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                      Confirmation / Entrée
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-gray-800/30 divide-y divide-gray-700">
                          {guests.map((guest) => (
                            <tr 
                              key={guest.id} 
                              className="hover:bg-gray-700/50 cursor-pointer active:bg-gray-600/50 touch-manipulation relative"
                              onClick={(e) => {
                                // Ne pas ouvrir les détails si on clique sur le menu
                                const target = e.target
                                const isMenuClick = target.closest('.action-menu-container')
                                if (!isMenuClick) {
                                  handleViewGuestDetails(guest)
                                }
                              }}
                            >
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        {/* Actions pour grands écrans */}
                        <div className="hidden md:flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => handleShowQRCode(guest)}
                            className="p-2 text-purple-400 hover:bg-purple-900/50 rounded-lg transition-colors"
                            title="Voir QR Code"
                          >
                            <FaQrcode className="text-lg" />
                          </button>
                          {guest.phone && (
                            <button
                              onClick={() => handleSendWhatsApp(guest)}
                              className="p-2 text-green-400 hover:bg-green-900/50 rounded-lg transition-colors"
                              title="Envoyer via WhatsApp"
                            >
                              <FaWhatsapp className="text-lg" />
                            </button>
                          )}
                          <Link
                            to={`/events/${eventId}/guests/${guest.id}/edit`}
                            className="p-2 text-purple-400 hover:bg-purple-900/50 rounded-lg transition-colors"
                            title="Modifier"
                          >
                            <FaEdit className="text-lg" />
                          </Link>
                          <button
                            onClick={() => handleDelete(guest.id)}
                            className="p-2 text-red-400 hover:bg-red-900/50 rounded-lg transition-colors"
                            title="Supprimer"
                          >
                            <FaTrash className="text-lg" />
                          </button>
                        </div>

                        {/* Menu 3 points pour petits écrans */}
                        <div 
                          className="md:hidden relative action-menu-container" 
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              setSelectedGuestForActions(guest)
                              setShowActionModal(true)
                            }}
                            className="p-2 text-gray-400 hover:bg-gray-700 rounded-lg transition-colors action-menu-button relative z-30"
                            title="Actions"
                          >
                            <FaEllipsisV className="text-lg" />
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-white">
                          {guest.full_name}
                        </div>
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
                        <div className="flex flex-col gap-1">
                          {guest.confirmed ? (
                            <span className="flex items-center gap-1 text-blue-400 text-xs">
                              <FaCheckCircle />
                              <span>Confirmé</span>
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-gray-500 text-xs">
                              <FaTimesCircle />
                              <span>Non confirmé</span>
                            </span>
                          )}
                          {guest.has_entered ? (
                            <span className="flex items-center gap-1 text-green-400 text-xs">
                              <FaCheckCircle />
                              <span>Entré</span>
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-gray-500 text-xs">
                              <FaTimesCircle />
                              <span>Non entré</span>
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Modal de détails de l'invité */}
        <AnimatePresence>
          {showGuestDetails && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
                onClick={() => {
                  setShowGuestDetails(false)
                  setGuestDetails(null)
                }}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-gray-800/90 backdrop-blur-md border border-gray-700/50 rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl shadow-purple-500/25"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-white">Détails de l'invité</h2>
                    <button
                      onClick={() => {
                        setShowGuestDetails(false)
                        setGuestDetails(null)
                      }}
                      className="text-gray-400 hover:text-gray-300 transition-colors"
                    >
                      <FaTimes className="text-xl" />
                    </button>
                  </div>

                  {loadingDetails ? (
                    <div className="flex justify-center py-8">
                      <Loading />
                    </div>
                  ) : guestDetails ? (
                    <div className="space-y-6">
                      {/* Informations de base */}
                      <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
                        <h3 className="text-lg font-bold text-white mb-4">Informations</h3>
                        <div className="space-y-3">
                          <div className="flex items-center gap-3">
                            <FaUsers className="text-purple-400" />
                            <div>
                              <p className="text-sm text-gray-400">Nom complet</p>
                              <p className="font-medium text-white">{guestDetails.full_name}</p>
                            </div>
                          </div>
                          {guestDetails.phone && (
                            <div className="flex items-center gap-3">
                              <FaPhone className="text-purple-400" />
                              <div>
                                <p className="text-sm text-gray-400">Téléphone</p>
                                <p className="font-medium text-white">{guestDetails.phone}</p>
                              </div>
                            </div>
                          )}
                          {guestDetails.table && (
                            <div className="flex items-center gap-3">
                              <FaTable className="text-purple-400" />
                              <div>
                                <p className="text-sm text-gray-400">Table assignée</p>
                                <p className="font-medium text-white">{guestDetails.table.name}</p>
                              </div>
                            </div>
                          )}
                          <div className="flex items-center gap-3">
                            <FaCheckCircle className={guestDetails.confirmed ? 'text-blue-400' : 'text-gray-500'} />
                            <div>
                              <p className="text-sm text-gray-400">Confirmation</p>
                              <p className={`font-medium ${guestDetails.confirmed ? 'text-blue-400' : 'text-gray-500'}`}>
                                {guestDetails.confirmed ? 'Confirmé' : 'Non confirmé'}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <FaCheckCircle className={guestDetails.has_entered ? 'text-green-400' : 'text-gray-500'} />
                            <div>
                              <p className="text-sm text-gray-400">Entrée</p>
                              <p className={`font-medium ${guestDetails.has_entered ? 'text-green-400' : 'text-gray-500'}`}>
                                {guestDetails.has_entered ? 'Entré' : 'Non entré'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </Card>

                      {/* Choix de menus */}
                      {Object.keys(guestDetails.menusByCategory || {}).length > 0 ? (
                        <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
                          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                            <FaUtensils className="text-purple-400" />
                            Menus choisis
                          </h3>
                          <div className="space-y-4">
                            {Object.entries(guestDetails.menusByCategory).map(([categoryName, menus]) => (
                              <div key={categoryName}>
                                <h4 className="font-semibold text-gray-300 mb-2">{categoryName}</h4>
                                <div className="space-y-2">
                                  {menus.map((menu) => (
                                    <div
                                      key={menu.id}
                                      className="flex items-center gap-2 p-2 bg-gray-700/50 rounded-lg"
                                    >
                                      <FaCheckCircle className="text-green-400" />
                                      <span className="text-white">{menu.name}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </Card>
                      ) : (
                        <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
                          <div className="text-center py-6">
                            <FaUtensils className="text-4xl text-gray-500 mx-auto mb-3" />
                            <p className="text-gray-400">Aucun menu sélectionné</p>
                          </div>
                        </Card>
                      )}

                      {/* QR Code */}
                      {guestDetails.invitation && guestDetails.invitation.length > 0 && (
                        <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
                          <h3 className="text-lg font-bold text-white mb-4">QR Code</h3>
                          <div className="flex justify-center">
                            <QRCodeSVG
                              value={generateQRCodeUrl(guestDetails.invitation[0].token)}
                              size={150}
                              level="H"
                            />
                          </div>
                          <p className="text-xs text-gray-400 text-center mt-2">
                            {generateQRCodeUrl(guestDetails.invitation[0].token)}
                          </p>
                        </Card>
                      )}

                      {/* Actions */}
                      <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
                        <h3 className="text-lg font-bold text-white mb-4">Actions</h3>
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            onClick={() => {
                              const guest = guests.find(g => g.id === guestDetails.id)
                              if (guest) {
                                handleShowQRCode(guest)
                              }
                            }}
                            className="flex items-center justify-center gap-2 px-4 py-3 bg-purple-900/50 text-purple-400 rounded-lg hover:bg-purple-900/70 transition-colors"
                          >
                            <FaQrcode className="text-lg" />
                            <span>QR Code</span>
                          </button>
                          {guestDetails.phone && (
                            <button
                              onClick={() => {
                                const guest = guests.find(g => g.id === guestDetails.id)
                                if (guest) {
                                  handleSendWhatsApp(guest)
                                }
                              }}
                              className="flex items-center justify-center gap-2 px-4 py-3 bg-green-900/50 text-green-400 rounded-lg hover:bg-green-900/70 transition-colors"
                            >
                              <FaWhatsapp className="text-lg" />
                              <span>WhatsApp</span>
                            </button>
                          )}
                          <Link
                            to={`/events/${eventId}/guests/${guestDetails.id}/edit`}
                            className="flex items-center justify-center gap-2 px-4 py-3 bg-purple-900/50 text-purple-400 rounded-lg hover:bg-purple-900/70 transition-colors"
                          >
                            <FaEdit className="text-lg" />
                            <span>Modifier</span>
                          </Link>
                          <button
                            onClick={() => {
                              if (confirm('Êtes-vous sûr de vouloir supprimer cet invité ?')) {
                                handleDelete(guestDetails.id)
                                setShowGuestDetails(false)
                                setGuestDetails(null)
                              }
                            }}
                            className="flex items-center justify-center gap-2 px-4 py-3 bg-red-900/50 text-red-400 rounded-lg hover:bg-red-900/70 transition-colors"
                          >
                            <FaTrash className="text-lg" />
                            <span>Supprimer</span>
                          </button>
                        </div>
                      </Card>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-600">Aucune donnée disponible</p>
                    </div>
                  )}
                </motion.div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Modal d'actions pour mobile */}
        <AnimatePresence>
          {showActionModal && selectedGuestForActions && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end md:items-center justify-center p-4"
                onClick={() => {
                  setShowActionModal(false)
                  setSelectedGuestForActions(null)
                }}
              >
                <motion.div
                  initial={{ opacity: 0, y: 100 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 100 }}
                  className="bg-white rounded-t-lg md:rounded-lg p-6 w-full max-w-md"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-900">
                      Actions - {selectedGuestForActions.full_name}
                    </h3>
                    <button
                      onClick={() => {
                        setShowActionModal(false)
                        setSelectedGuestForActions(null)
                      }}
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <FaTimes className="text-xl" />
                    </button>
                  </div>

                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        handleShowQRCode(selectedGuestForActions)
                        setShowActionModal(false)
                        setSelectedGuestForActions(null)
                      }}
                      className="w-full px-4 py-4 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors rounded-lg border border-gray-200"
                    >
                      <FaQrcode className="text-primary-600 text-xl" />
                      <span className="font-medium">Voir QR Code</span>
                    </button>
                    {selectedGuestForActions.phone && (
                      <button
                        onClick={() => {
                          handleSendWhatsApp(selectedGuestForActions)
                          setShowActionModal(false)
                          setSelectedGuestForActions(null)
                        }}
                        className="w-full px-4 py-4 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors rounded-lg border border-gray-200"
                      >
                        <FaWhatsapp className="text-green-600 text-xl" />
                        <span className="font-medium">Envoyer WhatsApp</span>
                      </button>
                    )}
                    <Link
                      to={`/events/${eventId}/guests/${selectedGuestForActions.id}/edit`}
                      className="w-full px-4 py-4 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors rounded-lg border border-gray-200"
                      onClick={() => {
                        setShowActionModal(false)
                        setSelectedGuestForActions(null)
                      }}
                    >
                      <FaEdit className="text-primary-600 text-xl" />
                      <span className="font-medium">Modifier</span>
                    </Link>
                    <button
                      onClick={() => {
                        if (confirm('Êtes-vous sûr de vouloir supprimer cet invité ?')) {
                          handleDelete(selectedGuestForActions.id)
                          setShowActionModal(false)
                          setSelectedGuestForActions(null)
                        }
                      }}
                      className="w-full px-4 py-4 text-left text-red-600 hover:bg-red-50 flex items-center gap-3 transition-colors rounded-lg border border-red-200"
                    >
                      <FaTrash className="text-xl" />
                      <span className="font-medium">Supprimer</span>
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  )
}

export default GuestsListPage
