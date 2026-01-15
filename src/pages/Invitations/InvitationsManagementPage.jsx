import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Loading from '../../components/common/Loading'
import { invitationsService } from '../../services/invitationsService'
import { eventsService } from '../../services/eventsService'
import { guestsService } from '../../services/guestsService'
import { menusService } from '../../services/menusService'
import { supabase } from '../../lib/supabase'
import { openWhatsApp, generateInvitationMessage } from '../../utils/whatsapp'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale/fr'
import { motion, AnimatePresence } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import {
  FaQrcode,
  FaCheckCircle,
  FaTimesCircle,
  FaWhatsapp,
  FaCopy,
  FaSync,
  FaLock,
  FaUnlock,
  FaArrowLeft,
  FaSearch,
  FaDownload,
  FaEye,
  FaEyeSlash,
  FaUsers,
  FaTable,
  FaPhone,
  FaUtensils,
  FaTimes,
  FaEllipsisV,
} from 'react-icons/fa'

function InvitationsManagementPage() {
  const { eventId } = useParams()
  const { userRole } = useAuth()
  const [invitations, setInvitations] = useState([])
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedInvitation, setSelectedInvitation] = useState(null)
  const [showQRCode, setShowQRCode] = useState(false)
  const [showGuestDetails, setShowGuestDetails] = useState(false)
  const [guestDetails, setGuestDetails] = useState(null)
  const [loadingDetails, setLoadingDetails] = useState(false)
  const [openActionMenu, setOpenActionMenu] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all') // all, valid, invalid, entered, not_entered
  const [viewMode, setViewMode] = useState('table') // table, cards

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [invitationsData, eventData] = await Promise.all([
          invitationsService.getInvitationsByEvent(eventId),
          eventsService.getEventById(eventId),
        ])
        setInvitations(invitationsData || [])
        setEvent(eventData)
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

  const handleToggleValid = async (invitation) => {
    try {
      if (invitation.is_valid) {
        await invitationsService.deactivateInvitation(invitation.id)
      } else {
        await invitationsService.activateInvitation(invitation.id)
      }
      
      // Rafraîchir les données
      const data = await invitationsService.getInvitationsByEvent(eventId)
      setInvitations(data || [])
    } catch (err) {
      console.error('Error toggling invitation:', err)
      alert('Erreur lors de la mise à jour')
    }
  }

  const handleRegenerateToken = async (invitation) => {
    if (!confirm('Êtes-vous sûr de vouloir régénérer le token ? L\'ancien lien ne fonctionnera plus.')) {
      return
    }

    try {
      await invitationsService.regenerateToken(invitation.id)
      
      // Rafraîchir les données
      const data = await invitationsService.getInvitationsByEvent(eventId)
      setInvitations(data || [])
      alert('Token régénéré avec succès')
    } catch (err) {
      console.error('Error regenerating token:', err)
      alert('Erreur lors de la régénération')
    }
  }

  const handleCopyLink = (invitation) => {
    const link = `${window.location.origin}/invitation/${invitation.token}`
    navigator.clipboard.writeText(link)
    alert('Lien copié dans le presse-papiers !')
  }

  const handleSendWhatsApp = (invitation) => {
    if (!invitation.guest?.phone) {
      alert('Aucun numéro de téléphone enregistré pour cet invité')
      return
    }

    const invitationUrl = `${window.location.origin}/invitation/${invitation.token}`
    const message = generateInvitationMessage(
      invitation.guest.full_name,
      invitationUrl,
      event?.title
    )
    openWhatsApp(invitation.guest.phone, message)
  }

  const handleShowQRCode = (invitation) => {
    setSelectedInvitation(invitation)
    setShowQRCode(true)
  }

  const generateQRCodeUrl = (token) => {
    return `${window.location.origin}/invitation/${token}`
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

  // Filtrage
  const filteredInvitations = invitations.filter(inv => {
    // Recherche par nom
    if (searchTerm && !inv.guest?.full_name?.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false
    }

    // Filtre par statut
    if (filterStatus === 'valid' && !inv.is_valid) return false
    if (filterStatus === 'invalid' && inv.is_valid) return false
    if (filterStatus === 'entered' && !inv.entry_time) return false
    if (filterStatus === 'not_entered' && inv.entry_time) return false

    return true
  })

  // Statistiques
  const stats = {
    total: invitations.length,
    valid: invitations.filter(inv => inv.is_valid).length,
    invalid: invitations.filter(inv => !inv.is_valid).length,
    entered: invitations.filter(inv => inv.entry_time).length,
    notEntered: invitations.filter(inv => !inv.entry_time).length,
    confirmed: invitations.filter(inv => inv.guest?.confirmed).length,
    notConfirmed: invitations.filter(inv => !inv.guest?.confirmed).length,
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
            to={`/events/${eventId}`}
            className="text-primary-600 hover:text-primary-700 flex items-center gap-2 mb-4"
          >
            <FaArrowLeft />
            Retour à l'événement
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Gestion des invitations - {event.title}
              </h1>
              <p className="text-gray-600">
                {filteredInvitations.length} invitation{filteredInvitations.length > 1 ? 's' : ''} affichée{filteredInvitations.length > 1 ? 's' : ''}
              </p>
            </div>
          </div>
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-6">
          <Card>
            <div className="text-center">
              <p className="text-sm text-gray-600">Total</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-sm text-gray-600">Confirmés</p>
              <p className="text-2xl font-bold text-blue-600">{stats.confirmed}</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-sm text-gray-600">Non confirmés</p>
              <p className="text-2xl font-bold text-amber-600">{stats.notConfirmed}</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-sm text-gray-600">Valides</p>
              <p className="text-2xl font-bold text-green-600">{stats.valid}</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-sm text-gray-600">Invalides</p>
              <p className="text-2xl font-bold text-red-600">{stats.invalid}</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-sm text-gray-600">Entrés</p>
              <p className="text-2xl font-bold text-green-600">{stats.entered}</p>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <p className="text-sm text-gray-600">Non entrés</p>
              <p className="text-2xl font-bold text-amber-600">{stats.notEntered}</p>
            </div>
          </Card>
        </div>

        {/* Filtres et recherche */}
        <Card className="mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rechercher
              </label>
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Nom de l'invité..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Filtrer par statut
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="all">Tous</option>
                <option value="valid">Valides</option>
                <option value="invalid">Invalides</option>
                <option value="entered">Entrés</option>
                <option value="not_entered">Non entrés</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Vue
              </label>
              <div className="flex gap-2">
                <Button
                  variant={viewMode === 'table' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('table')}
                  className="flex-1"
                >
                  <FaEye className="mr-2" />
                  Tableau
                </Button>
                <Button
                  variant={viewMode === 'cards' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('cards')}
                  className="flex-1"
                >
                  <FaEyeSlash className="mr-2" />
                  Cards
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* QR Code Modal */}
        {showQRCode && selectedInvitation && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-lg p-8 max-w-md w-full"
            >
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  QR Code - {selectedInvitation.guest?.full_name}
                </h3>
                <div className="flex justify-center mb-4">
                  <QRCodeSVG
                    value={generateQRCodeUrl(selectedInvitation.token)}
                    size={200}
                    level="H"
                  />
                </div>
                <p className="text-sm text-gray-500 mb-4 break-all">
                  {generateQRCodeUrl(selectedInvitation.token)}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => handleCopyLink(selectedInvitation)}
                    className="flex-1"
                  >
                    <FaCopy className="mr-2" />
                    Copier le lien
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => setShowQRCode(false)}
                    className="flex-1"
                  >
                    Fermer
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {filteredInvitations.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <FaQrcode className="text-6xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Aucune invitation trouvée
              </h3>
              <p className="text-gray-600">
                {searchTerm || filterStatus !== 'all'
                  ? 'Essayez de modifier vos filtres'
                  : 'Les invitations sont créées automatiquement lors de l\'ajout d\'invités'}
              </p>
            </div>
          </Card>
        ) : viewMode === 'table' ? (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Invité
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Token
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Statut
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Entrée/Sortie
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredInvitations.map((invitation) => (
                    <tr 
                      key={invitation.id} 
                      className="hover:bg-gray-50 cursor-pointer active:bg-gray-100"
                      onClick={() => handleViewGuestDetails(invitation)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {invitation.guest?.full_name || 'Inconnu'}
                        </div>
                        {invitation.guest?.phone && (
                          <div className="text-xs text-gray-500">
                            {invitation.guest.phone}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-xs font-mono text-gray-600">
                          {invitation.token.substring(0, 20)}...
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          invitation.is_valid
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {invitation.is_valid ? 'Valide' : 'Invalide'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {invitation.entry_time ? (
                          <div>
                            <div className="flex items-center gap-1 text-green-600">
                              <FaCheckCircle className="text-xs" />
                              Entré {format(new Date(invitation.entry_time), 'HH:mm', { locale: fr })}
                            </div>
                            {invitation.exit_time && (
                              <div className="flex items-center gap-1 text-gray-500">
                                <FaTimesCircle className="text-xs" />
                                Sorti {format(new Date(invitation.exit_time), 'HH:mm', { locale: fr })}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400">Non entré</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        {/* Actions pour grands écrans */}
                        <div className="hidden md:flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => handleShowQRCode(invitation)}
                            className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                            title="Voir QR Code"
                          >
                            <FaQrcode className="text-lg" />
                          </button>
                          <button
                            onClick={() => handleCopyLink(invitation)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Copier le lien"
                          >
                            <FaCopy className="text-lg" />
                          </button>
                          {invitation.guest?.phone && (
                            <button
                              onClick={() => handleSendWhatsApp(invitation)}
                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              title="Envoyer via WhatsApp"
                            >
                              <FaWhatsapp className="text-lg" />
                            </button>
                          )}
                          <button
                            onClick={() => handleRegenerateToken(invitation)}
                            className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            title="Régénérer le token"
                          >
                            <FaSync className="text-lg" />
                          </button>
                          <button
                            onClick={() => handleToggleValid(invitation)}
                            className={`p-2 rounded-lg transition-colors ${invitation.is_valid ? 'text-red-600 hover:bg-red-50' : 'text-green-600 hover:bg-green-50'}`}
                            title={invitation.is_valid ? 'Désactiver' : 'Activer'}
                          >
                            {invitation.is_valid ? <FaLock className="text-lg" /> : <FaUnlock className="text-lg" />}
                          </button>
                        </div>

                        {/* Menu 3 points pour petits écrans */}
                        <div className="md:hidden relative" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => setOpenActionMenu(openActionMenu === invitation.id ? null : invitation.id)}
                            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Actions"
                          >
                            <FaEllipsisV className="text-lg" />
                          </button>

                          {openActionMenu === invitation.id && (
                            <>
                              <div
                                className="fixed inset-0 z-40"
                                onClick={() => setOpenActionMenu(null)}
                              />
                              <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: -10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 z-50 py-2"
                              >
                                <button
                                  onClick={() => {
                                    handleShowQRCode(invitation)
                                    setOpenActionMenu(null)
                                  }}
                                  className="w-full px-4 py-3 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                                >
                                  <FaQrcode className="text-primary-600 text-lg" />
                                  <span>Voir QR Code</span>
                                </button>
                                <button
                                  onClick={() => {
                                    handleCopyLink(invitation)
                                    setOpenActionMenu(null)
                                  }}
                                  className="w-full px-4 py-3 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                                >
                                  <FaCopy className="text-blue-600 text-lg" />
                                  <span>Copier le lien</span>
                                </button>
                                {invitation.guest?.phone && (
                                  <button
                                    onClick={() => {
                                      handleSendWhatsApp(invitation)
                                      setOpenActionMenu(null)
                                    }}
                                    className="w-full px-4 py-3 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                                  >
                                    <FaWhatsapp className="text-green-600 text-lg" />
                                    <span>Envoyer WhatsApp</span>
                                  </button>
                                )}
                                <button
                                  onClick={() => {
                                    handleRegenerateToken(invitation)
                                    setOpenActionMenu(null)
                                  }}
                                  className="w-full px-4 py-3 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                                >
                                  <FaSync className="text-amber-600 text-lg" />
                                  <span>Régénérer le token</span>
                                </button>
                                <button
                                  onClick={() => {
                                    handleToggleValid(invitation)
                                    setOpenActionMenu(null)
                                  }}
                                  className={`w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3 transition-colors ${invitation.is_valid ? 'text-red-600' : 'text-green-600'}`}
                                >
                                  {invitation.is_valid ? (
                                    <>
                                      <FaLock className="text-lg" />
                                      <span>Désactiver</span>
                                    </>
                                  ) : (
                                    <>
                                      <FaUnlock className="text-lg" />
                                      <span>Activer</span>
                                    </>
                                  )}
                                </button>
                              </motion.div>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredInvitations.map((invitation) => (
              <Card 
                key={invitation.id} 
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => handleViewGuestDetails(invitation)}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {invitation.guest?.full_name || 'Inconnu'}
                      </h3>
                      {invitation.guest?.phone && (
                        <p className="text-sm text-gray-500">{invitation.guest.phone}</p>
                      )}
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      invitation.is_valid
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {invitation.is_valid ? 'Valide' : 'Invalide'}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <FaQrcode className="text-primary-600" />
                      <span className="font-mono text-xs break-all">
                        {invitation.token.substring(0, 20)}...
                      </span>
                    </div>
                    {invitation.entry_time && (
                      <div className="flex items-center gap-2 text-green-600">
                        <FaCheckCircle />
                        <span>
                          Entré le {format(new Date(invitation.entry_time), 'PPP à HH:mm', { locale: fr })}
                        </span>
                      </div>
                    )}
                    {invitation.exit_time && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <FaTimesCircle />
                        <span>
                          Sorti le {format(new Date(invitation.exit_time), 'PPP à HH:mm', { locale: fr })}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-gray-200">
                    {/* Actions pour grands écrans */}
                    <div className="hidden md:flex flex-wrap gap-2" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleShowQRCode(invitation)}
                        className="flex-1"
                      >
                        <FaQrcode className="mr-1" />
                        QR
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCopyLink(invitation)}
                        className="flex-1"
                      >
                        <FaCopy className="mr-1" />
                        Lien
                      </Button>
                      {invitation.guest?.phone && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleSendWhatsApp(invitation)}
                          className="flex-1"
                        >
                          <FaWhatsapp className="mr-1" />
                          WhatsApp
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRegenerateToken(invitation)}
                        title="Régénérer le token"
                      >
                        <FaSync />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleValid(invitation)}
                        title={invitation.is_valid ? 'Désactiver' : 'Activer'}
                      >
                        {invitation.is_valid ? <FaLock /> : <FaUnlock />}
                      </Button>
                    </div>

                    {/* Menu 3 points pour petits écrans */}
                    <div className="md:hidden flex items-center justify-end" onClick={(e) => e.stopPropagation()}>
                      <div className="relative">
                        <button
                          onClick={() => setOpenActionMenu(openActionMenu === invitation.id ? null : invitation.id)}
                          className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                          title="Actions"
                        >
                          <FaEllipsisV className="text-lg" />
                        </button>

                        {openActionMenu === invitation.id && (
                          <>
                            <div
                              className="fixed inset-0 z-40"
                              onClick={() => setOpenActionMenu(null)}
                            />
                            <motion.div
                              initial={{ opacity: 0, scale: 0.95, y: -10 }}
                              animate={{ opacity: 1, scale: 1, y: 0 }}
                              className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 z-50 py-2"
                            >
                              <button
                                onClick={() => {
                                  handleShowQRCode(invitation)
                                  setOpenActionMenu(null)
                                }}
                                className="w-full px-4 py-3 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                              >
                                <FaQrcode className="text-primary-600 text-lg" />
                                <span>Voir QR Code</span>
                              </button>
                              <button
                                onClick={() => {
                                  handleCopyLink(invitation)
                                  setOpenActionMenu(null)
                                }}
                                className="w-full px-4 py-3 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                              >
                                <FaCopy className="text-blue-600 text-lg" />
                                <span>Copier le lien</span>
                              </button>
                              {invitation.guest?.phone && (
                                <button
                                  onClick={() => {
                                    handleSendWhatsApp(invitation)
                                    setOpenActionMenu(null)
                                  }}
                                  className="w-full px-4 py-3 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                                >
                                  <FaWhatsapp className="text-green-600 text-lg" />
                                  <span>Envoyer WhatsApp</span>
                                </button>
                              )}
                              <button
                                onClick={() => {
                                  handleRegenerateToken(invitation)
                                  setOpenActionMenu(null)
                                }}
                                className="w-full px-4 py-3 text-left text-gray-700 hover:bg-gray-50 flex items-center gap-3 transition-colors"
                              >
                                <FaSync className="text-amber-600 text-lg" />
                                <span>Régénérer le token</span>
                              </button>
                              <button
                                onClick={() => {
                                  handleToggleValid(invitation)
                                  setOpenActionMenu(null)
                                }}
                                className={`w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3 transition-colors ${invitation.is_valid ? 'text-red-600' : 'text-green-600'}`}
                              >
                                {invitation.is_valid ? (
                                  <>
                                    <FaLock className="text-lg" />
                                    <span>Désactiver</span>
                                  </>
                                ) : (
                                  <>
                                    <FaUnlock className="text-lg" />
                                    <span>Activer</span>
                                  </>
                                )}
                              </button>
                            </motion.div>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default InvitationsManagementPage
