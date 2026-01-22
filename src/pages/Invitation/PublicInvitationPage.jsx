import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { invitationsService } from '../../services/invitationsService'
import { menusService } from '../../services/menusService'
import { guestsService } from '../../services/guestsService'
import { supabase } from '../../lib/supabase'
import Loading from '../../components/common/Loading'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale/fr'
import { QRCodeSVG } from 'qrcode.react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaCheckCircle,
  FaUtensils,
  FaWineGlass,
  FaUserCheck,
  FaEnvelope,
} from 'react-icons/fa'

// Importer Google Fonts
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Montserrat:wght@300;400;600;700&display=swap" rel="stylesheet" />

function PublicInvitationPage() {
  const { token } = useParams()
  const [invitation, setInvitation] = useState(null)
  const [menus, setMenus] = useState([])
  const [selectedMenus, setSelectedMenus] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [confirmationSuccess, setConfirmationSuccess] = useState(false)
  const [currentLoadingText, setCurrentLoadingText] = useState(0)

  const loadingTexts = [
    "Chargement de votre invitation intelligente 😊..",
    "Choisissez ce dont vous aurez besoin dans le menu 🍴",
    "Confirmez votre présence 🎉",
    "Visualisez votre code QR 🔗"
  ]

  // Rotation des textes de chargement
  useEffect(() => {
    if (loading) {
      const interval = setInterval(() => {
        setCurrentLoadingText((prev) => (prev + 1) % loadingTexts.length)
      }, 1500) // Change toutes les 1.5 secondes

      return () => clearInterval(interval)
    }
  }, [loading, loadingTexts.length])

  useEffect(() => {
    const fetchInvitation = async () => {
      try {
        const data = await invitationsService.getInvitationByToken(token)
        setInvitation(data)

        // Récupérer les menus de l'événement
        if (data?.guest?.event?.id) {
          const menusData = await menusService.getMenusByEvent(data.guest.event.id)
          setMenus(menusData || [])

          // Récupérer les choix existants
          const { data: choices, error: choicesError } = await supabase
            .from('menu_choices')
            .select('*')
            .eq('guest_id', data.guest.id)

          if (choicesError) {
            console.error('Error fetching menu choices:', choicesError)
          }

          if (choices) {
            const selected = {}
            choices.forEach(choice => {
              if (choice.menu_id) {
                selected[choice.menu_id] = true
              }
            })
            setSelectedMenus(selected)
          }
        }
      } catch (err) {
        console.error('Error fetching invitation:', err)
        setError('Invitation invalide ou expirée')
      } finally {
        setLoading(false)
      }
    }

    if (token) {
      fetchInvitation()
    }
  }, [token])

  const handleMenuToggle = (menuId) => {
    setSelectedMenus(prev => ({
      ...prev,
      [menuId]: !prev[menuId],
    }))
  }

  const handleSaveMenus = async () => {
    if (!invitation?.guest?.id) return

    setSaving(true)
    try {
      // Supprimer les anciens choix
      await supabase
        .from('menu_choices')
        .delete()
        .eq('guest_id', invitation.guest.id)

      // Créer les nouveaux choix
      const menuIds = Object.keys(selectedMenus).filter(id => selectedMenus[id])
      if (menuIds.length > 0) {
        const choices = menuIds.map(menuId => ({
          guest_id: invitation.guest.id,
          menu_id: menuId,
        }))

        await supabase
          .from('menu_choices')
          .insert(choices)
      }

      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      console.error('Error saving menus:', err)
      alert('Erreur lors de la sauvegarde')
    } finally {
      setSaving(false)
    }
  }

  const handleConfirmPresence = async () => {
    if (!invitation?.guest?.id) return

    setConfirming(true)
    try {
      await guestsService.confirmGuest(invitation.guest.id)
      setInvitation({
        ...invitation,
        guest: {
          ...invitation.guest,
          confirmed: true,
        },
      })
      setConfirmationSuccess(true)
      setTimeout(() => setConfirmationSuccess(false), 3000)
    } catch (err) {
      console.error('Error confirming presence:', err)
      alert('Erreur lors de la confirmation')
    } finally {
      setConfirming(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-amber-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center space-y-6"
        >
          {/* Icône de l'application */}
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{
              duration: 0.5,
              repeat: Infinity,
              repeatType: "reverse",
              repeatDelay: 0.3
            }}
            className="bg-primary-600 rounded-full p-6 shadow-lg"
          >
            <FaEnvelope className="text-6xl text-white" />
          </motion.div>

          {/* Texte de chargement */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-center"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Smart Invitation</h2>
            <div className="text-lg text-gray-600 min-h-[2rem] flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.p
                  key={currentLoadingText}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                >
                  {loadingTexts[currentLoadingText]}
                </motion.p>
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Spinner */}
          <Loading size="lg" />
        </motion.div>
      </div>
    )
  }

  if (error || !invitation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-amber-50 flex items-center justify-center px-4">
        <Card>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Invitation invalide</h1>
            <p className="text-gray-600">{error || 'Cette invitation n\'existe pas ou a expiré.'}</p>
          </div>
        </Card>
      </div>
    )
  }

  const event = invitation.guest?.event
  const guest = invitation.guest

  // Grouper les menus par catégorie
  const menusByCategory = {}
  menus.forEach(menu => {
    const categoryName = menu.category?.name || 'Autres'
    if (!menusByCategory[categoryName]) {
      menusByCategory[categoryName] = []
    }
    menusByCategory[categoryName].push(menu)
  })

  return (
    <div className="min-h-screen relative" style={{ fontFamily: "'Playfair Display', serif" }}>
      {/* Background flouté */}
      <div className="fixed inset-0 z-0">
        {event?.room_image && (
          <img
            src={event.room_image}
            alt={`${event.groom_name} & ${event.bride_name}`}
            className="w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm"></div>
      </div>

      {/* Contenu */}
      <div className="relative z-10">
        <div className="bg-gradient-to-br from-blue-50 via-white to-amber-50 shadow-md">
          {/* Hero Section avec image */}
          {event?.couple_image && (
            <div className="relative h-96 overflow-hidden">
              <img
                src={event.couple_image}
                alt={`${event.groom_name} & ${event.bride_name}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end">
                <div className="container mx-auto px-4 pb-8 text-white">
                  <h1 className="text-4xl md:text-5xl font-bold mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
                    {event.groom_name} & {event.bride_name}
                  </h1>
                  <p className="text-xl">{event.title}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="container mx-auto px-4 py-12 max-w-4xl">
          {/* Confirmation de présence */}
          {invitation?.guest && (
            <Card className="mb-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-2" style={{ fontFamily: "'Montserrat', sans-serif" }}>Confirmez votre présence</h2>
                  <p className="text-gray-600" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                    {invitation.guest.confirmed
                      ? '✅ Vous avez confirmé votre présence. Nous avons hâte de vous voir !'
                      : 'Merci de confirmer votre présence pour nous aider à mieux organiser l\'événement.'}
                  </p>
                </div>
                {!invitation.guest.confirmed && (
                  <Button
                    variant="primary"
                    onClick={handleConfirmPresence}
                    disabled={confirming}
                  >
                    <FaUserCheck className="mr-2" />
                    {confirming ? 'Confirmation...' : 'Confirmer ma présence'}
                  </Button>
                )}
              </div>
              {confirmationSuccess && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-800"
                >
                  ✅ Votre présence a été confirmée avec succès !
                </motion.div>
              )}
            </Card>
          )}

          {/* Message de bienvenue */}
          {event?.welcome_message && (
            <Card className="mb-8 bg-white/70 backdrop-blur-sm">
              <p className="text-lg text-gray-700 whitespace-pre-line text-center">
                {event.welcome_message}
              </p>
            </Card>
          )}

          {/* Informations événement */}
          <Card className="mb-8 bg-white/70 backdrop-blur-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Informations</h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <FaCalendarAlt className="text-primary-600 mt-1" />
                <div>
                  <p className="text-sm text-gray-600">Date et heure</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {format(new Date(event.event_date), 'PPP à HH:mm', { locale: fr })}
                  </p>
                </div>
              </div>

              {event.start_at && (
                <div className="flex items-start gap-3">
                  <FaCalendarAlt className="text-primary-600 mt-1" />
                  <div>
                    <p className="text-sm text-gray-600">Début de l'événement</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {(() => {
                        // Combiner la date de l'événement avec l'heure de début
                        const eventDate = new Date(event.event_date)
                        const [hours, minutes] = event.start_at.split(':')
                        const startDateTime = new Date(eventDate)
                        startDateTime.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0)
                        return format(startDateTime, 'PPP à HH:mm', { locale: fr })
                      })()}
                    </p>
                  </div>
                </div>
              )}

              {event.end_at && (
                <div className="flex items-start gap-3">
                  <FaCalendarAlt className="text-primary-600 mt-1" />
                  <div>
                    <p className="text-sm text-gray-600">Fin de l'événement</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {(() => {
                        // Combiner la date de l'événement avec l'heure de fin
                        const eventDate = new Date(event.event_date)
                        const [hours, minutes] = event.end_at.split(':')
                        const endDateTime = new Date(eventDate)
                        endDateTime.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0)
                        return format(endDateTime, 'PPP à HH:mm', { locale: fr })
                      })()}
                    </p>
                  </div>
                </div>
              )}

              {event.location && (
                <div className="flex items-start gap-3">
                  <FaMapMarkerAlt className="text-primary-600 mt-1" />
                  <div>
                    <p className="text-sm text-gray-600">Lieu</p>
                    <p className="text-lg font-semibold text-gray-900">{event.location}</p>
                  </div>
                </div>
              )}

              {guest?.table && (
                <div className="flex items-start gap-3">
                  <FaUtensils className="text-primary-600 mt-1" />
                  <div>
                    <p className="text-sm text-gray-600">Votre table</p>
                    <p className="text-lg font-semibold text-gray-900">{guest.table.name}</p>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Programme */}
          {event?.program && (
            <Card className="mb-8 bg-white/70 backdrop-blur-sm">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Programme</h2>
              <div className="prose max-w-none">
                <p className="text-gray-700 whitespace-pre-line">{event.program}</p>
              </div>
            </Card>
          )}

          {/* Sélection des menus */}
          <Card className="mb-8 bg-white/70 backdrop-blur-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Choisissez vos menus</h2>

            {success && (
              <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg mb-6">
                Vos choix ont été enregistrés avec succès !
              </div>
            )}

            {Object.keys(menusByCategory).length > 0 ? (
              <>
                <div className="space-y-6">
                  {Object.entries(menusByCategory).map(([categoryName, categoryMenus]) => (
                    <div key={categoryName}>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                        {categoryName.includes('Nourriture') || categoryName.includes('Plat') ? (
                          <FaUtensils className="text-primary-600" />
                        ) : (
                          <FaWineGlass className="text-secondary-600" />
                        )}
                        {categoryName}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {categoryMenus.map((menu) => (
                          <label
                            key={menu.id}
                            className={`
                            flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all
                            ${selectedMenus[menu.id]
                                ? 'border-primary-500 bg-primary-50'
                                : 'border-gray-200 hover:border-primary-300'
                              }
                          `}
                          >
                            <input
                              type="checkbox"
                              checked={selectedMenus[menu.id] || false}
                              onChange={() => handleMenuToggle(menu.id)}
                              className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
                            />
                            <span className="flex-1 font-medium text-gray-900" style={{ fontFamily: "'Montserrat', sans-serif" }}>{menu.name}</span>
                            {selectedMenus[menu.id] && (
                              <FaCheckCircle className="text-primary-600" />
                            )}
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <Button
                  variant="primary"
                  size="lg"
                  onClick={handleSaveMenus}
                  disabled={saving}
                  className="mt-6 w-full"
                >
                  {saving ? (
                    <span className="flex items-center justify-center gap-2" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                      <Loading size="sm" />
                      <span>Enregistrement...</span>
                    </span>
                  ) : (
                    <span style={{ fontFamily: "'Montserrat', sans-serif" }}>Enregistrer mes choix</span>
                  )}
                </Button>
              </>
            ) : (
              <div className="text-center py-8">
                <FaUtensils className="text-4xl text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                  Aucun menu disponible pour le moment. Les menus seront ajoutés par l'organisateur.
                </p>
              </div>
            )}
          </Card>

          {/* QR Code */}
          <Card className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: "'Montserrat', sans-serif" }}>Votre QR Code</h2>
            <p className="text-gray-600 mb-6" style={{ fontFamily: "'Montserrat', sans-serif" }}>
              Présentez ce code à l'entrée de l'événement
            </p>
            <div className="flex justify-center mb-4">
              <QRCodeSVG
                value={`${window.location.origin}/invitation/${token}`}
                size={200}
                level="H"
              />
            </div>
            <p className="text-sm text-gray-500" style={{ fontFamily: "'Montserrat', sans-serif" }}>
              {guest.full_name}
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default PublicInvitationPage
