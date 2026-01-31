import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale/fr'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaCheckCircle,
  FaUtensils,
  FaWineGlass,
  FaUserCheck,
  FaEnvelope,
  FaSearch,
  FaTimes,
  FaHeart,
  FaBook,
  FaPen,
} from 'react-icons/fa'
import { QRCodeSVG } from 'qrcode.react'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import Loading from '../../components/common/Loading'
import GuestbookForm from '../../components/GuestbookForm'
import { invitationsService } from '../../services/invitationsService'
import { menusService } from '../../services/menusService'
import { guestbookService } from '../../services/guestbookService'
import { guestsService } from '../../services/guestsService'
import { supabase } from '../../lib/supabase'
import greatvibesFont from '../../assets/fonts/greatvibes.woff2'
import alexBrushFont from '../../assets/fonts/alexbrush.woff2'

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
  const [searchTerm, setSearchTerm] = useState('')
  const [otherChoices, setOtherChoices] = useState({}) // Pour stocker les choix "autres"
  const [showGuestbookForm, setShowGuestbookForm] = useState(false) // Pour afficher le formulaire de témoignage
  const [guestTestimonials, setGuestTestimonials] = useState([]) // Témoignages de l'invité
  const [editingTestimonial, setEditingTestimonial] = useState(null) // Témoignage en cours d'édition

  // Styles pour les polices personnalisées
  const fontStyles = `
    @font-face {
      font-family: 'GreatVibes';
      src: url(${greatvibesFont}) format('woff2');
      font-weight: normal;
      font-style: normal;
    }
    
    @font-face {
      font-family: 'AlexBrush';
      src: url(${alexBrushFont}) format('woff2');
      font-weight: normal;
      font-style: normal;
    }
  `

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

          // Récupérer les témoignages de l'invité
          try {
            const testimonials = await guestbookService.getTestimonialsByGuest(data.guest.id)
            setGuestTestimonials(testimonials || [])
          } catch (testimonialsError) {
            console.error('Error fetching guest testimonials:', testimonialsError)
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

  const handleEditTestimonial = (testimonial) => {
    setEditingTestimonial(testimonial)
    setShowGuestbookForm(true)
  }

  const handleGuestbookSuccess = async () => {
    setShowGuestbookForm(false)
    setEditingTestimonial(null)
    
    // Rafraîchir les témoignages de l'invité
    if (invitation?.guest?.id) {
      try {
        const testimonials = await guestbookService.getTestimonialsByGuest(invitation.guest.id)
        setGuestTestimonials(testimonials || [])
      } catch (error) {
        console.error('Error refreshing testimonials:', error)
      }
    }
    
    alert(editingTestimonial ? 'Votre témoignage a été mis à jour !' : 'Merci pour votre témoignage ! Il sera visible après validation.')
  }

  const handleGuestbookCancel = () => {
    setShowGuestbookForm(false)
    setEditingTestimonial(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-800/90 backdrop-blur-md flex items-center justify-center">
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
            <h2 className="text-2xl font-bold text-white mb-2">Smart Invitation</h2>
            <div className="text-lg text-gray-300 min-h-[2rem] flex items-center justify-center">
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
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 flex items-center justify-center px-4">
        {/* Effets lumineux */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-64 h-64 bg-purple-500/10 rounded-full filter blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-64 h-64 bg-pink-500/10 rounded-full filter blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        </div>
        
        <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-2xl shadow-purple-500/25 relative z-10">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-white mb-4">Invitation invalide</h1>
            <p className="text-gray-300">{error || 'Cette invitation n\'existe pas ou a expiré.'}</p>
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

  // Filtrer les menus selon le terme de recherche
  const filteredMenusByCategory = {}
  Object.keys(menusByCategory).forEach(categoryName => {
    const filteredMenus = menusByCategory[categoryName].filter(menu => {
      if (!searchTerm) return true
      const lowerSearchTerm = searchTerm.toLowerCase()
      return menu.name.toLowerCase().includes(lowerSearchTerm)
    })
    if (filteredMenus.length > 0) {
      filteredMenusByCategory[categoryName] = filteredMenus
    }
  })

  // Gérer les choix "autres"
  const handleOtherChoice = (categoryId, value) => {
    setOtherChoices(prev => ({
      ...prev,
      [categoryId]: value
    }))
  }

  // Vérifier si une catégorie a un choix "autres"
  const hasOtherChoice = (categoryId) => {
    return otherChoices[categoryId] && otherChoices[categoryId].trim() !== ''
  }

  return (
    <div className="min-h-screen relative bg-gray-900">
      <style>{fontStyles}</style>
      {/* Background flouté avec effets lumineux */}
      <div className="fixed inset-0 z-0">
        {event?.room_image && (
          <img
            src={event.room_image}
            alt={`${event.groom_name} & ${event.bride_name}`}
            className="w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-purple-900/40 to-black/80 backdrop-blur-sm"></div>
        
        {/* Effets lumineux animés */}
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 w-96 h-96 bg-purple-500/20 rounded-full filter blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-pink-500/20 rounded-full filter blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
          <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-blue-500/10 rounded-full filter blur-3xl animate-pulse" style={{ animationDelay: '4s' }}></div>
        </div>
      </div>

      {/* Contenu */}
      <div className="relative z-10">
        <div className="bg-gradient-to-br from-gray-800/80 via-purple-900/20 to-gray-800/80 shadow-md backdrop-blur-sm">
          {/* Hero Section avec image */}
          {event?.couple_image && (
            <div className="relative h-96 overflow-hidden">
              <img
                src={event.couple_image}
                alt={`${event.groom_name} & ${event.bride_name}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute w-full inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end justify-center">
                <div className="container mx-auto px-4 pb-8 text-white">
                  <h1 className="text-4xl text-center md:text-5xl font-bold mb-2" style={{ fontFamily: "'AlexBrush', cursive" }}>
                    {event.groom_name} & {event.bride_name}
                  </h1>
                  <p className="text-xl" style={{ fontFamily: "'AlexBrush', cursive" }}>{event.title}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="container mx-auto px-4 py-12 max-w-4xl">
          {/* Confirmation de présence */}
          {invitation?.guest && (
            <Card className="mb-8 bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white mb-2" style={{ fontFamily: "'GreatVibes', cursive" }}>Confirmez votre présence</h2>
                  <p className="text-gray-300" style={{ fontFamily: "'GreatVibes', cursive" }}>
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
              <p className="text-lg text-gray-900 whitespace-pre-line text-center" style={{ fontFamily: "'GreatVibes', cursive" }}>
                {event.welcome_message}
              </p>
            </Card>
          )}

          {/* Informations événement */}
          <Card className="mb-8 bg-white/70 backdrop-blur-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-6" style={{ fontFamily: "cursive" }}>Informations</h2>
            <div className="space-y-4">
              {/* <div className="flex items-start gap-3">
                <FaCalendarAlt className="text-primary-600 mt-1" />
                <div>
                  <p className="text-sm text-gray-600" style={{ fontFamily: "cursive" }}>Date et heure</p>
                  <p className="text-lg font-semibold text-gray-900" style={{ fontFamily: "cursive" }}>
                    {format(new Date(event.event_date), 'PPP à HH:mm', { locale: fr })}
                  </p>
                </div>
              </div> */}

              {event.start_at && (
                <div className="flex items-start gap-3">
                  <FaCalendarAlt className="text-primary-600 mt-1" />
                  <div>
                    <p className="text-sm text-gray-800" style={{ fontFamily: "'GreatVibes', cursive" }}>Début de l'événement</p>
                    <p className="text-lg font-semibold text-gray-900" style={{ fontFamily: "cursive" }}>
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
                    <p className="text-sm text-gray-800" style={{ fontFamily: "'GreatVibes', cursive" }}>Fin de l'événement</p>
                    <p className="text-lg font-semibold text-gray-900" style={{ fontFamily: "cursive" }}>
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
                    <p className="text-sm text-gray-600" style={{ fontFamily: "'GreatVibes', cursive" }}>Lieu</p>
                    <p className="text-lg font-semibold text-gray-900" style={{ fontFamily: "cursive" }}>{event.location}</p>
                  </div>
                </div>
              )}

              {guest?.table && (
                <div className="flex items-start gap-3">
                  <FaUtensils className="text-primary-600 mt-1" />
                  <div>
                    <p className="text-sm text-gray-800" style={{ fontFamily: "'GreatVibes', cursive" }}>Votre table</p>
                    <p className="text-lg font-semibold text-gray-900" style={{ fontFamily: "cursive" }}>{guest.table.name}</p>
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Programme */}
          {event?.program && (
            <Card className="mb-8 bg-white/70 backdrop-blur-sm">
              <h2 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: "'GreatVibes', cursive" }}>Programme</h2>
              <div className="prose max-w-none">
                <p className="text-gray-700 whitespace-pre-line" style={{ fontFamily: "cursive" }}>{event.program}</p>
              </div>
            </Card>
          )}

          {/* Sélection des menus */}
          <Card className="mb-8 bg-white/70 backdrop-blur-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-6" style={{ fontFamily: "'GreatVibes', cursive" }}>Choisissez vos menus</h2>

            {/* Barre de recherche */}
            <div className="mb-6">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Rechercher un menu..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  style={{ fontFamily: "cursive" }}
                />
                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                  <FaSearch />
                </div>
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <FaTimes />
                  </button>
                )}
              </div>
            </div>

            {success && (
              <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg mb-6">
                Vos choix ont été enregistrés avec succès !
              </div>
            )}

            {Object.keys(filteredMenusByCategory).length > 0 ? (
              <>
                <div className="space-y-6">
                  {Object.entries(filteredMenusByCategory).map(([categoryName, categoryMenus]) => (
                    <div key={categoryName}>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2" style={{ fontFamily: "'GreatVibes', cursive" }}>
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
                            <span className="flex-1 font-medium text-gray-900" style={{ fontFamily: "cursive" }}>{menu.name}</span>
                            {selectedMenus[menu.id] && (
                              <FaCheckCircle className="text-primary-600" />
                            )}
                          </label>
                        ))}
                        
                        {/* Option "Autres" */}
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                          <div className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={hasOtherChoice(categoryName)}
                              onChange={(e) => {
                                if (!e.target.checked) {
                                  handleOtherChoice(categoryName, '')
                                }
                              }}
                              className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
                            />
                            <div className="flex-1">
                              <input
                                type="text"
                                placeholder="Autre (précisez)..."
                                value={otherChoices[categoryName] || ''}
                                onChange={(e) => {
                                  handleOtherChoice(categoryName, e.target.value)
                                  if (e.target.value.trim() !== '') {
                                    setSelectedMenus(prev => ({
                                      ...prev,
                                      [`other-${categoryName}`]: true
                                    }))
                                  } else {
                                    setSelectedMenus(prev => {
                                      const newSelected = { ...prev }
                                      delete newSelected[`other-${categoryName}`]
                                      return newSelected
                                    })
                                  }
                                }}
                                className="w-full px-3 py-1 border border-gray-300 rounded focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                style={{ fontFamily: "cursive" }}
                              />
                            </div>
                          </div>
                        </div>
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
                    <span style={{ fontFamily: "cursive" }}>Enregistrer mes choix</span>
                  )}
                </Button>
              </>
            ) : (
              <div className="text-center py-8">
                <FaUtensils className="text-4xl text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600" style={{ fontFamily: "'GreatVibes', cursive" }}>
                  {searchTerm 
                    ? 'Aucun menu trouvé pour votre recherche. Essayez avec un autre terme.' 
                    : 'Aucun menu disponible pour le moment. Les menus seront ajoutés par l\'organisateur.'
                  }
                </p>
              </div>
            )}
          </Card>

          {/* Livre d'or */}
          <Card className="mb-8 bg-white/70 backdrop-blur-sm">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: "'GreatVibes', cursive" }}>
                <FaHeart className="text-red-500 mr-2" />
                Livre d'or
              </h2>
              <p className="text-gray-600 mb-6" style={{ fontFamily: "'GreatVibes', cursive" }}>
                Partagez vos vœux et souvenirs pour ce moment spécial
              </p>
              
              {/* Affichage des témoignages existants */}
              {guestTestimonials.length > 0 && !showGuestbookForm && (
                <div className="mb-6 space-y-4">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">Vos témoignages</h3>
                  {guestTestimonials.map((testimonial) => (
                    <div key={testimonial.id} className="bg-white/50 p-4 rounded-lg border border-gray-200">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <p className="text-sm text-gray-600 mb-1">
                            {format(new Date(testimonial.created_at), 'PPP à HH:mm', { locale: fr })}
                          </p>
                          <p className="text-gray-800 whitespace-pre-line">{testimonial.message}</p>
                          {testimonial.rating && (
                            <div className="flex items-center mt-2">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <span key={star} className="text-sm">
                                  {star <= testimonial.rating ? '⭐' : '☆'}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditTestimonial(testimonial)}
                          className="ml-3"
                        >
                          <FaPen className="mr-1" />
                          Modifier
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {!showGuestbookForm ? (
                <Button
                  variant="primary"
                  onClick={() => setShowGuestbookForm(true)}
                  className="mb-4"
                >
                  <FaPen className="mr-2" />
                  {guestTestimonials.length > 0 ? 'Ajouter un autre témoignage' : 'Écrire un témoignage'}
                </Button>
              ) : (
                <GuestbookForm
                  eventId={invitation?.guest?.event?.id}
                  guest={invitation?.guest}
                  existingTestimonial={editingTestimonial}
                  onSuccess={handleGuestbookSuccess}
                  onCancel={handleGuestbookCancel}
                />
              )}
            </div>
          </Card>

          {/* QR Code */}
          <Card className="text-center bg-gray-100/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
            <h2 className="text-2xl font-bold text-black mb-4" style={{ fontFamily: "'GreatVibes', cursive" }}>Votre QR Code</h2>
            <p className="text-gray-300 mb-6" style={{ fontFamily: "'GreatVibes', cursive" }}>
              Présentez ce code à l'entrée de l'événement
            </p>
            <div className="flex justify-center mb-4">
              <QRCodeSVG
                value={`${window.location.origin}/invitation/${token}`}
                size={200}
                level="H"
              />
            </div>
            <p className="text-sm text-gray-800" style={{ fontFamily: "cursive" }}>
              {guest.full_name}
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default PublicInvitationPage
