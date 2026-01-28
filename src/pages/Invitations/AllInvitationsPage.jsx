import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Card from '../../components/common/Card'
import Loading from '../../components/common/Loading'
import { eventsService } from '../../services/eventsService'
import { guestsService } from '../../services/guestsService'
import { menusService } from '../../services/menusService'
import { supabase } from '../../lib/supabase'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale/fr'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaQrcode,
  FaUsers,
  FaCalendarAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaTable,
  FaPhone,
  FaUtensils,
  FaTimes,
} from 'react-icons/fa'
import { QRCodeSVG } from 'qrcode.react'

function AllInvitationsPage() {
  const { userRole } = useAuth()
  const [invitations, setInvitations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filterEventId, setFilterEventId] = useState('all')
  const [events, setEvents] = useState([])
  const [showGuestDetails, setShowGuestDetails] = useState(false)
  const [guestDetails, setGuestDetails] = useState(null)
  const [loadingDetails, setLoadingDetails] = useState(false)

  useEffect(() => {
    const fetchData = async () => {
      if (!userRole?.organizer_id) {
        setLoading(false)
        return
      }

      try {
        // Récupérer tous les événements
        const eventsData = await eventsService.getEvents(userRole.organizer_id)
        setEvents(eventsData || [])

        // Récupérer tous les invités avec leurs invitations
        const allInvitations = []
        for (const event of eventsData || []) {
          try {
            const guestsData = await guestsService.getGuestsByEvent(event.id)
            if (guestsData) {
              guestsData.forEach(guest => {
                if (guest.invitation && guest.invitation.length > 0) {
                  guest.invitation.forEach(inv => {
                    allInvitations.push({
                      ...inv,
                      guest: {
                        ...guest,
                        event,
                      },
                    })
                  })
                }
              })
            }
          } catch (err) {
            console.error(`Error fetching invitations for event ${event.id}:`, err)
          }
        }
        setInvitations(allInvitations)
      } catch (err) {
        console.error('Error fetching data:', err)
        setError('Erreur lors du chargement des données')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [userRole])

  const filteredInvitations = filterEventId === 'all'
    ? invitations
    : invitations.filter(inv => inv.guest?.event_id === filterEventId)

  // Statistiques
  const stats = {
    total: filteredInvitations.length,
    confirmed: filteredInvitations.filter(inv => inv.guest?.confirmed).length,
    notConfirmed: filteredInvitations.filter(inv => !inv.guest?.confirmed).length,
    entered: filteredInvitations.filter(inv => inv.entry_time).length,
    notEntered: filteredInvitations.filter(inv => !inv.entry_time).length,
  }

  const handleViewGuestDetails = async (invitation) => {
    if (!invitation.guest?.id) return

    setShowGuestDetails(true)
    setLoadingDetails(true)
    setGuestDetails(null)

    try {
      // Récupérer les détails complets de l'invité
      const guestData = await guestsService.getGuestById(invitation.guest.id)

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
        .eq('guest_id', invitation.guest.id)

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
        invitation,
      })
    } catch (err) {
      console.error('Error fetching guest details:', err)
      alert('Erreur lors du chargement des détails')
    } finally {
      setLoadingDetails(false)
    }
  }

  const generateQRCodeUrl = (token) => {
    return `${window.location.origin}/invitation/${token}`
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

  return (
    <DashboardLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">
                Toutes les invitations
              </h1>
              <p className="text-gray-300">
                {filteredInvitations.length} invitation{filteredInvitations.length > 1 ? 's' : ''}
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

        {/* Statistiques */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <Card dark className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-lg shadow-purple-500/10 hover:shadow-purple-500/20 transition-all duration-300">
            <div className="text-center">
              <p className="text-sm text-gray-300">Total</p>
              <p className="text-2xl font-bold text-white">{stats.total}</p>
            </div>
          </Card>
          <Card dark className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-lg shadow-blue-500/10 hover:shadow-blue-500/20 transition-all duration-300">
            <div className="text-center">
              <p className="text-sm text-gray-300">Confirmés</p>
              <p className="text-2xl font-bold text-blue-400">{stats.confirmed}</p>
            </div>
          </Card>
          <Card dark className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20 transition-all duration-300">
            <div className="text-center">
              <p className="text-sm text-gray-300">Non confirmés</p>
              <p className="text-2xl font-bold text-amber-400">{stats.notConfirmed}</p>
            </div>
          </Card>
          <Card dark className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-lg shadow-green-500/10 hover:shadow-green-500/20 transition-all duration-300">
            <div className="text-center">
              <p className="text-sm text-gray-300">Entrés</p>
              <p className="text-2xl font-bold text-green-400">{stats.entered}</p>
            </div>
          </Card>
          <Card dark className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-lg shadow-amber-500/10 hover:shadow-amber-500/20 transition-all duration-300">
            <div className="text-center">
              <p className="text-sm text-gray-300">Non entrés</p>
              <p className="text-2xl font-bold text-amber-400">{stats.notEntered}</p>
            </div>
          </Card>
        </div>

        {filteredInvitations.length === 0 ? (
          <Card dark className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
            <div className="text-center py-12">
              <FaQrcode className="text-6xl text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">
                Aucune invitation pour le moment
              </h3>
              <p className="text-gray-400 mb-6">
                Les invitations sont créées automatiquement lors de l'ajout d'invités
              </p>
              <Link to="/events" className="inline-block">
                <div className="flex items-center gap-2 text-purple-400 hover:text-purple-300 transition-colors">
                  <FaCalendarAlt />
                  <span>Voir les événements</span>
                </div>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredInvitations.map((invitation) => (
              <Card 
                key={invitation.id} 
                className="hover:shadow-xl hover:shadow-purple-500/20 transition-all duration-300 cursor-pointer bg-gray-800/80 backdrop-blur-md border border-gray-700/50 hover:border-purple-500/30"
                onClick={() => handleViewGuestDetails(invitation)}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        {invitation.guest?.full_name}
                      </h3>
                      <Link
                        to={`/events/${invitation.guest?.event_id}`}
                        className="text-sm text-purple-400 hover:text-purple-300 flex items-center gap-1 mt-1"
                      >
                        <FaCalendarAlt className="text-xs" />
                        {invitation.guest?.event?.title}
                      </Link>
                    </div>
                    <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                      invitation.is_valid
                        ? 'bg-green-900/50 text-green-300 border border-green-500/30'
                        : 'bg-red-900/50 text-red-300 border border-red-500/30'
                    }`}>
                      {invitation.is_valid ? 'Valide' : 'Invalide'}
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-400">
                      <FaQrcode className="text-purple-400" />
                      <span className="font-mono text-xs break-all">
                        {invitation.token.substring(0, 20)}...
                      </span>
                    </div>
                    {invitation.entry_time && (
                      <div className="flex items-center gap-2 text-green-400">
                        <FaCheckCircle />
                        <span>
                          Entré le {format(new Date(invitation.entry_time), 'PPP à HH:mm', { locale: fr })}
                        </span>
                      </div>
                    )}
                    {invitation.exit_time && (
                      <div className="flex items-center gap-2 text-gray-400">
                        <FaTimesCircle />
                        <span>
                          Sorti le {format(new Date(invitation.exit_time), 'PPP à HH:mm', { locale: fr })}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-gray-700/50" onClick={(e) => e.stopPropagation()}>
                    <Link
                      to={`/invitation/${invitation.token}`}
                      target="_blank"
                      className="text-purple-400 hover:text-purple-300 text-sm font-medium"
                    >
                      Voir l'invitation →
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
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
                  className="bg-gray-800/90 backdrop-blur-md border border-gray-700/50 rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl shadow-purple-500/25"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-white">Détails de l'invité</h2>
                    <button
                      onClick={() => {
                        setShowGuestDetails(false)
                        setGuestDetails(null)
                      }}
                      className="text-gray-400 hover:text-gray-200 transition-colors"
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
                      <Card dark>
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
                          {guestDetails.invitation?.entry_time && (
                            <div className="flex items-center gap-3">
                              <FaCheckCircle className="text-green-400" />
                              <div>
                                <p className="text-sm text-gray-400">Heure d'entrée</p>
                                <p className="font-medium text-white">
                                  {format(new Date(guestDetails.invitation.entry_time), 'PPP à HH:mm', { locale: fr })}
                                </p>
                              </div>
                            </div>
                          )}
                          {guestDetails.invitation?.exit_time && (
                            <div className="flex items-center gap-3">
                              <FaTimesCircle className="text-gray-500" />
                              <div>
                                <p className="text-sm text-gray-400">Heure de sortie</p>
                                <p className="font-medium text-gray-900">
                                  {format(new Date(guestDetails.invitation.exit_time), 'PPP à HH:mm', { locale: fr })}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </Card>

                      {/* Choix de menus */}
                      {Object.keys(guestDetails.menusByCategory || {}).length > 0 ? (
                        <Card>
                          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <FaUtensils className="text-primary-600" />
                            Menus choisis
                          </h3>
                          <div className="space-y-4">
                            {Object.entries(guestDetails.menusByCategory).map(([categoryName, menus]) => (
                              <div key={categoryName}>
                                <h4 className="font-semibold text-gray-700 mb-2">{categoryName}</h4>
                                <div className="space-y-2">
                                  {menus.map((menu) => (
                                    <div
                                      key={menu.id}
                                      className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg"
                                    >
                                      <FaCheckCircle className="text-green-600" />
                                      <span className="text-gray-900">{menu.name}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </Card>
                      ) : (
                        <Card>
                          <div className="text-center py-6">
                            <FaUtensils className="text-4xl text-gray-300 mx-auto mb-3" />
                            <p className="text-gray-600">Aucun menu sélectionné</p>
                          </div>
                        </Card>
                      )}

                      {/* QR Code */}
                      {guestDetails.invitation && (
                        <Card>
                          <h3 className="text-lg font-bold text-gray-900 mb-4">QR Code</h3>
                          <div className="flex justify-center">
                            <QRCodeSVG
                              value={generateQRCodeUrl(guestDetails.invitation.token)}
                              size={150}
                              level="H"
                            />
                          </div>
                          <p className="text-xs text-gray-500 text-center mt-2">
                            {generateQRCodeUrl(guestDetails.invitation.token)}
                          </p>
                        </Card>
                      )}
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
      </div>
    </DashboardLayout>
  )
}

export default AllInvitationsPage
