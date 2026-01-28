import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Loading from '../../components/common/Loading'
import { securityService } from '../../services/securityService'
import { eventsService } from '../../services/eventsService'
import { guestsService } from '../../services/guestsService'
import QRCodeScanner from '../../components/common/QRCodeScanner'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale/fr'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaQrcode,
  FaCheckCircle,
  FaTimesCircle,
  FaArrowLeft,
  FaSearch,
  FaUserCheck,
  FaUserTimes,
  FaHistory,
  FaExclamationTriangle,
  FaKey,
  FaClock,
  FaCamera,
  FaTimes,
} from 'react-icons/fa'

function SecurityPage({ eventId: propEventId, member: propMember }) {
  const params = useParams()
  const eventId = propEventId || params?.eventId
  const { userRole } = useAuth()
  const member = propMember
  const [event, setEvent] = useState(null)
  const [statistics, setStatistics] = useState(null)
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [tokenInput, setTokenInput] = useState('')
  const [validating, setValidating] = useState(false)
  const [lastAction, setLastAction] = useState(null)
  const [activeTab, setActiveTab] = useState('scan') // scan, history, guests
  const [searchTerm, setSearchTerm] = useState('')
  const [showCamera, setShowCamera] = useState(false)
  const [cameraError, setCameraError] = useState(null)
  const [pendingGuest, setPendingGuest] = useState(null)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [previousToken, setPreviousToken] = useState('')
  const inputRef = useRef(null)
  const qrCodeRef = useRef(null)

  // useEffect pour afficher le modal quand le token change
  useEffect(() => {
    if (tokenInput.trim() && tokenInput !== previousToken) {
      verifyGuestForConfirmation()
    }
  }, [tokenInput, previousToken])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [eventData, stats, logsData] = await Promise.all([
          eventsService.getEventById(eventId),
          securityService.getSecurityStatistics(eventId),
          securityService.getSecurityLogsByEvent(eventId),
        ])
        setEvent(eventData)
        setStatistics(stats)
        setLogs(logsData || [])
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

  // Auto-focus sur l'input de token
  useEffect(() => {
    if (activeTab === 'scan' && inputRef.current) {
      inputRef.current.focus()
    }
  }, [activeTab])

  const handleValidateEntry = async (skipConfirmation = false) => {
    if (!tokenInput.trim()) {
      // Ne montrer l'alerte que pour la saisie manuelle, pas pour le scan
      if (!skipConfirmation && !pendingGuest) {
        alert('Veuillez entrer un token')
        return
      }

    }

    // Si on n'a pas encore vérifié l'invité et qu'on ne saute pas la confirmation
    if (!skipConfirmation && !pendingGuest) {
      await verifyGuestForConfirmation()
      return
    }

    setValidating(true)
    setError(null)
    setShowConfirmation(false)

    try {
      // Si pas de membre (organisateur accédant directement), créer un membre automatique
      let memberId = member?.id
      if (!memberId && userRole?.organizer_id) {
        try {
          const { securityMembersService } = await import('../../services/securityMembersService')
          // Vérifier si un membre existe déjà pour cet organisateur et événement
          const existingMembers = await securityMembersService.getMembersByEvent(eventId)
          const organizerMember = existingMembers.find(m => m.name === `Organisateur - ${userRole.organizer?.name || 'Système'}`)

          if (organizerMember) {
            memberId = organizerMember.id
          } else {
            // Créer un membre automatique pour l'organisateur
            const code = securityMembersService.generateCode()
            const newMember = await securityMembersService.createMember({
              event_id: eventId,
              name: `Organisateur - ${userRole.organizer?.name || 'Système'}`,
              code: code,
            })
            memberId = newMember.id
          }
        } catch (err) {
          console.error('Error creating organizer member:', err)
          throw new Error('Impossible de créer un membre pour l\'organisateur. Veuillez créer un membre de sécurité pour cet événement.')
        }
      }

      if (!memberId) {
        throw new Error('Un membre de sécurité est requis pour valider les entrées. Veuillez créer un membre ou utiliser un code d\'accès.')
      }

      const result = await securityService.validateEntry(tokenInput.trim(), memberId)
      setLastAction({
        type: 'success',
        action: 'entry',
        guest: result.guest,
        message: `${result.guest.full_name} est entré(e) avec succès`,
      })
      setTokenInput('')

      // Rafraîchir les données
      const [stats, logsData] = await Promise.all([
        securityService.getSecurityStatistics(eventId),
        securityService.getSecurityLogsByEvent(eventId),
      ])
      setStatistics(stats)
      setLogs(logsData || [])

      // Re-focus sur l'input
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus()
        }
      }, 100)
    } catch (err) {
      setLastAction({
        type: 'error',
        message: err.message || 'Erreur lors de la validation',
      })
    } finally {
      setValidating(false)
      setPendingGuest(null)
    }
  }

  const verifyGuestForConfirmation = async () => {
    if (!tokenInput.trim()) {
      return
    }

    // Vérifier seulement si le token a changé
    if (tokenInput === previousToken) {
      return
    }

    setValidating(true)
    setError(null)

    try {
      // Vérifier d'abord l'invité sans valider l'entrée
      const result = await securityService.verifyGuest(tokenInput.trim())

      if (result.success && result.guest) {
        setPendingGuest(result.guest)
        setShowConfirmation(true)
        setPreviousToken(tokenInput) // Mettre à jour le token précédent
      } else {
        setLastAction({
          type: 'error',
          message: result.message || 'Invité non trouvé',
        })
        setTokenInput('')
        setPreviousToken('') // Réinitialiser le token précédent
      }
    } catch (err) {
      setLastAction({
        type: 'error',
        message: err.message || 'Erreur lors de la vérification',
      })
      setPreviousToken('') // Réinitialiser le token précédent
    } finally {
      setValidating(false)
    }
  }

  const confirmEntry = async () => {
    if (pendingGuest.has_entered) {
      // Si déjà entré, valider la sortie
      await handleValidateExit()
    } else {
      // Sinon, valider l'entrée
      await handleValidateEntry(true)
    }
  }

  const cancelConfirmation = () => {
    setShowConfirmation(false)
    setPendingGuest(null)
    setTokenInput('')
    setPreviousToken('') // Réinitialiser le token précédent
    // Re-focus sur l'input
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus()
      }
    }, 100)
  }

  const handleValidateExit = async () => {
    if (!tokenInput.trim()) {
      alert('Veuillez entrer un token')
      return
    }

    setValidating(true)
    setError(null)

    try {
      // Si pas de membre (organisateur accédant directement), créer un membre automatique
      let memberId = member?.id
      if (!memberId && userRole?.organizer_id) {
        try {
          const { securityMembersService } = await import('../../services/securityMembersService')
          // Vérifier si un membre existe déjà pour cet organisateur et événement
          const existingMembers = await securityMembersService.getMembersByEvent(eventId)
          const organizerMember = existingMembers.find(m => m.name === `Organisateur - ${userRole.organizer?.name || 'Système'}`)

          if (organizerMember) {
            memberId = organizerMember.id
          } else {
            // Créer un membre automatique pour l'organisateur
            const code = securityMembersService.generateCode()
            const newMember = await securityMembersService.createMember({
              event_id: eventId,
              name: `Organisateur - ${userRole.organizer?.name || 'Système'}`,
              code: code,
            })
            memberId = newMember.id
          }
        } catch (err) {
          console.error('Error creating organizer member:', err)
          throw new Error('Impossible de créer un membre pour l\'organisateur. Veuillez créer un membre de sécurité pour cet événement.')
        }
      }

      if (!memberId) {
        throw new Error('Un membre de sécurité est requis pour valider les sorties. Veuillez créer un membre ou utiliser un code d\'accès.')
      }

      const result = await securityService.validateExit(tokenInput.trim(), memberId)
      setLastAction({
        type: 'success',
        action: 'exit',
        guest: result.guest,
        message: `${result.guest.full_name} est sorti(e) avec succès`,
      })
      setTokenInput('')

      // Rafraîchir les données
      const [stats, logsData] = await Promise.all([
        securityService.getSecurityStatistics(eventId),
        securityService.getSecurityLogsByEvent(eventId),
      ])
      setStatistics(stats)
      setLogs(logsData || [])

      // Re-focus sur l'input
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus()
        }
      }, 100)
    } catch (err) {
      setLastAction({
        type: 'error',
        message: err.message || 'Erreur lors de la validation',
      })
    } finally {
      setValidating(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleValidateEntry()
    }
  }

  // Filtrer les logs
  const filteredLogs = logs.filter(log => {
    if (searchTerm && !log.guest?.full_name?.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false
    }
    return true
  })

  // Récupérer les invités entrés/sortis
  const [enteredGuests, setEnteredGuests] = useState([])
  const [notEnteredGuests, setNotEnteredGuests] = useState([])

  useEffect(() => {
    const fetchGuests = async () => {
      try {
        const allGuests = await guestsService.getGuestsByEvent(eventId)
        setEnteredGuests(allGuests.filter(g => g.has_entered))
        setNotEnteredGuests(allGuests.filter(g => !g.has_entered))
      } catch (err) {
        console.error('Error fetching guests:', err)
      }
    }

    if (eventId) {
      fetchGuests()
    }
  }, [eventId, statistics])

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
              Sécurité - {event.title}
            </h1>
            <p className="text-gray-600">
              Validation d'entrée et de sortie
            </p>
          </div>
        </div>
      </div>

      {/* Statistiques */}
      {statistics && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
            <div className="text-center">
              <p className="text-sm text-gray-300">Total invités</p>
              <p className="text-2xl font-bold text-white">{statistics.totalGuests}</p>
            </div>
          </Card>
          <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-green-500/25">
            <div className="text-center">
              <p className="text-sm text-gray-300">Entrés</p>
              <p className="text-2xl font-bold text-green-400">{statistics.enteredGuests}</p>
            </div>
          </Card>
          <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-amber-500/25">
            <div className="text-center">
              <p className="text-sm text-gray-300">Non entrés</p>
              <p className="text-2xl font-bold text-amber-400">{statistics.notEnteredGuests}</p>
            </div>
          </Card>
          <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-blue-500/25">
            <div className="text-center">
              <p className="text-sm text-gray-300">Sortis</p>
              <p className="text-2xl font-bold text-blue-400">{statistics.exitLogs}</p>
            </div>
          </Card>
          <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
            <div className="text-center">
              <p className="text-sm text-gray-300">Actions</p>
              <p className="text-2xl font-bold text-purple-400">{statistics.totalActions}</p>
            </div>
          </Card>
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6">
        <div className="flex gap-2 border-b border-gray-200">
          <button
            onClick={() => setActiveTab('scan')}
            className={`px-6 py-3 font-medium transition-colors ${activeTab === 'scan'
              ? 'border-b-2 border-primary-600 text-primary-600'
              : 'text-gray-600 hover:text-gray-900'
              }`}
          >
            <FaQrcode className="inline mr-2" />
            Scanner
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-6 py-3 font-medium transition-colors ${activeTab === 'history'
              ? 'border-b-2 border-primary-600 text-primary-600'
              : 'text-gray-600 hover:text-gray-900'
              }`}
          >
            <FaHistory className="inline mr-2" />
            Historique
          </button>
          <button
            onClick={() => setActiveTab('guests')}
            className={`px-6 py-3 font-medium transition-colors ${activeTab === 'guests'
              ? 'border-b-2 border-primary-600 text-primary-600'
              : 'text-gray-600 hover:text-gray-900'
              }`}
          >
            <FaUserCheck className="inline mr-2" />
            Invités
          </button>
        </div>
      </div>

      {/* Dernière action */}
      <AnimatePresence>
        {lastAction && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`mb-6 p-4 rounded-lg ${lastAction.type === 'success'
              ? 'bg-green-50 border border-green-200'
              : 'bg-red-50 border border-red-200'
              }`}
          >
            <div className="flex items-center gap-3">
              {lastAction.type === 'success' ? (
                <FaCheckCircle className="text-green-600 text-xl" />
              ) : (
                <FaExclamationTriangle className="text-red-600 text-xl" />
              )}
              <div>
                <p className={`font-medium ${lastAction.type === 'success' ? 'text-green-800' : 'text-red-800'
                  }`}>
                  {lastAction.message}
                </p>
                {lastAction.guest && (
                  <p className="text-sm text-gray-600 mt-1">
                    {lastAction.action === 'entry' ? 'Entrée' : 'Sortie'} enregistrée
                  </p>
                )}
              </div>
              <button
                onClick={() => setLastAction(null)}
                className="ml-auto text-gray-400 hover:text-gray-600"
              >
                <FaTimesCircle />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Contenu selon l'onglet actif */}
      {activeTab === 'scan' && (
        <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
          <div className="space-y-6">
            <div>
              <h2 className="text-xl font-bold text-white mb-4">
                Scanner QR Code ou entrer le token
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Token d'invitation
                  </label>
                  <div className="flex gap-2">
                    <Input
                      ref={inputRef}
                      type="text"
                      placeholder="Scannez le QR code ou entrez le token..."
                      value={tokenInput}
                      onChange={(e) => setTokenInput(e.target.value)}
                      onKeyPress={handleKeyPress}
                      className="flex-1"
                      disabled={validating}
                    />
                    <Button
                      variant="outline"
                      onClick={() => setShowCamera(!showCamera)}
                      disabled={validating}
                      title={showCamera ? 'Fermer la caméra' : 'Ouvrir la caméra'}
                    >
                      {showCamera ? (
                        <>
                          <FaTimes className="mr-2" />
                          Fermer
                        </>
                      ) : (
                        <>
                          <FaCamera className="mr-2" />
                          Scanner
                        </>
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    Appuyez sur Entrée pour valider l'entrée ou utilisez le bouton Scanner
                  </p>
                </div>

                {/* Scanner QR Code avec caméra */}
                {showCamera && (
                  <div className="mt-4">
                    <QRCodeScanner
                      onScan={(scannedToken) => {
                        // Le token est déjà extrait par QRCodeScanner
                        // Mais on peut le nettoyer une dernière fois au cas où
                        const cleanToken = scannedToken.trim().split('?')[0].split('#')[0].split('/')[0]
                        setTokenInput(cleanToken)
                        setShowCamera(false)
                        setCameraError(null)
                        // Le useEffect s'occupera d'afficher le modal automatiquement
                      }}
                      onError={(error) => setCameraError(error)}
                      onClose={() => {
                        setShowCamera(false)
                        setCameraError(null)
                      }}
                    />
                    {cameraError && (
                      <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm text-red-600">{cameraError}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Modal de confirmation */}
                <AnimatePresence>
                  {showConfirmation && pendingGuest && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
                    >
                      <Card className="max-w-md w-full bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
                        <div className="text-center">
                          <div className="w-16 h-16 bg-green-900/50 rounded-full flex items-center justify-center mx-auto mb-4">
                            <FaUserCheck className="text-2xl text-green-400" />
                          </div>

                          <h3 className="text-xl font-bold text-gray-900 mb-4">
                            {pendingGuest.has_entered ? 'Valider la sortie' : 'Confirmer l\'entrée'}
                          </h3>

                          <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
                            <div className="space-y-3">
                              <div>
                                <p className="text-sm text-gray-600">Nom de l'invité</p>
                                <p className="font-semibold text-gray-900">{pendingGuest.full_name}</p>
                              </div>

                              {pendingGuest.phone && (
                                <div>
                                  <p className="text-sm text-gray-600">Téléphone</p>
                                  <p className="font-medium text-gray-900">{pendingGuest.phone}</p>
                                </div>
                              )}

                              {pendingGuest.table && (
                                <div>
                                  <p className="text-sm text-gray-600">Table assignée</p>
                                  <p className="font-medium text-gray-900">
                                    Table {pendingGuest.table.name}
                                    {pendingGuest.table.capacity && (
                                      <span className="text-sm text-gray-500 ml-2">
                                        ({pendingGuest.table.capacity} places)
                                      </span>
                                    )}
                                  </p>
                                </div>
                              )}

                              {pendingGuest.menu_choices && pendingGuest.menu_choices.length > 0 && (
                                <div>
                                  <p className="text-sm text-gray-600">Menu choisi</p>
                                  <p className="font-medium text-gray-900">
                                    {pendingGuest.menu_choices.join(', ')}
                                  </p>
                                </div>
                              )}

                              <div>
                                <p className="text-sm text-gray-600">Statut</p>
                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${pendingGuest.has_entered
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-amber-100 text-amber-800'
                                  }`}>
                                  {pendingGuest.has_entered ? 'Déjà entré' : 'Non encore entré'}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-3">
                            <Button
                              variant="outline"
                              onClick={cancelConfirmation}
                              disabled={validating}
                              className="flex-1"
                            >
                              Annuler
                            </Button>
                            <Button
                              variant="primary"
                              onClick={confirmEntry}
                              disabled={validating}
                              className="flex-1"
                            >
                              {validating ? (
                                <span className="flex items-center justify-center gap-2">
                                  <Loading size="sm" />
                                  Validation...
                                </span>
                              ) : pendingGuest.has_entered ? (
                                <>
                                  <FaUserTimes className="mr-2" />
                                  Valider la sortie
                                </>
                              ) : (
                                <>
                                  <FaUserCheck className="mr-2" />
                                  Confirmer l'entrée
                                </>
                              )}
                            </Button>
                          </div>

                          {pendingGuest.has_entered ? (
                            <p className="text-sm text-blue-600 mt-3">
                              Cet invité est déjà entré. Vous pouvez valider sa sortie.
                            </p>
                          ) : (
                            <p className="text-sm text-green-600 mt-3">
                              Cet invité n'est pas encore entré. Vous pouvez valider son entrée.
                            </p>
                          )}
                        </div>
                      </Card>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => setShowCamera(!showCamera)}
                    disabled={validating}
                    title={showCamera ? 'Fermer la caméra' : 'Ouvrir la caméra'}
                    className="flex-1"
                  >
                    {showCamera ? (
                      <>
                        <FaTimes className="mr-2" />
                        Fermer
                      </>
                    ) : (
                      <>
                        <FaCamera className="mr-2" />
                        Scanner
                      </>
                    )}
                  </Button>
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={verifyGuestForConfirmation}
                    disabled={validating || !tokenInput.trim()}
                    className="flex-1"
                  >
                    {validating ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loading size="sm" />
                        Vérification...
                      </span>
                    ) : (
                      <>
                        <FaSearch className="mr-2" />
                        Vérifier les informations
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}
      {
        activeTab === 'guests' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Invités entrés */}
            <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <FaUserCheck className="text-green-400" />
                  Entrés ({enteredGuests.length})
                </h2>
              </div>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {enteredGuests.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">Aucun invité entré</p>
                ) : (
                  enteredGuests.map((guest) => (
                    <div
                      key={guest.id}
                      className="flex items-center justify-between p-3 bg-green-50 rounded-lg"
                    >
                      <div>
                        <p className="font-medium text-gray-900">{guest.full_name}</p>
                        {guest.table && (
                          <p className="text-xs text-gray-600">Table: {guest.table.name}</p>
                        )}
                      </div>
                      <FaCheckCircle className="text-green-600" />
                    </div>
                  ))
                )}
              </div>
            </Card>

            {/* Invités non entrés */}
            <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <FaUserTimes className="text-amber-400" />
                  Non entrés ({notEnteredGuests.length})
                </h2>
              </div>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {notEnteredGuests.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">Tous les invités sont entrés</p>
                ) : (
                  notEnteredGuests.map((guest) => (
                    <div
                      key={guest.id}
                      className="flex items-center justify-between p-3 bg-amber-50 rounded-lg"
                    >
                      <div>
                        <p className="font-medium text-gray-900">{guest.full_name}</p>
                        {guest.table && (
                          <p className="text-xs text-gray-600">Table: {guest.table.name}</p>
                        )}
                      </div>
                      <FaTimesCircle className="text-amber-600" />
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        )
      }
      {
        activeTab === 'history' && (
          filteredLogs.length === 0 ? (
            <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
              <div className="text-center py-12">
                <FaHistory className="text-6xl text-gray-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">
                  Aucun historique
                </h3>
                <p className="text-gray-600">
                  Les actions de validation apparaîtront ici
                </p>
              </div>
            </Card>
          ) : (
            <div className="space-y-3">
              {filteredLogs.map((log) => (
                <Card key={log.id} className="hover:shadow-xl hover:shadow-purple-500/20 transition-all duration-300 bg-gray-800/80 backdrop-blur-md border border-gray-700/50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${log.action === 'entry'
                        ? 'bg-green-100 text-green-600'
                        : 'bg-blue-100 text-blue-600'
                        }`}>
                        {log.action === 'entry' ? (
                          <FaUserCheck className="text-xl" />
                        ) : (
                          <FaUserTimes className="text-xl" />
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {log.guest?.full_name || 'Inconnu'}
                        </p>
                        <p className="text-sm text-gray-600">
                          {log.action === 'entry' ? 'Entrée' : 'Sortie'} - {format(new Date(log.created_at), 'PPP à HH:mm:ss', { locale: fr })}
                        </p>
                        {log.member && (
                          <p className="text-xs text-gray-500 mt-1">
                            Par: {log.member.name}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${log.action === 'entry'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-blue-100 text-blue-800'
                        }`}>
                        {log.action === 'entry' ? 'Entrée' : 'Sortie'}
                      </span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )
        )
      }
    </div >
  )

  // Si accès via code (member présent), ne pas utiliser DashboardLayout
  if (member) {
    return <div className="min-h-screen bg-gray-50">{content}</div>
  }

  // Sinon, utiliser DashboardLayout (accès authentifié)
  return <DashboardLayout>{content}</DashboardLayout>
}

export default SecurityPage
