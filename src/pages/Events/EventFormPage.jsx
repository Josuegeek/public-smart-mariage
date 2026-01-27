import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useAuth } from '../../contexts/AuthContext'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Loading from '../../components/common/Loading'
import Card from '../../components/common/Card'
import { eventsService } from '../../services/eventsService'
import { useStorage } from '../../hooks/useStorage'
import { eventSchema } from '../../utils/validations'
import { STORAGE_BUCKETS } from '../../utils/constants'
import { toast } from '../../utils/toast'
import { FaUpload, FaImage, FaTimes, FaArrowLeft } from 'react-icons/fa'

function EventFormPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = !!id
  const { userRole } = useAuth()
  const { upload, uploading } = useStorage()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(isEdit)
  const [error, setError] = useState(null)
  const [event, setEvent] = useState(null)

  const [coupleImage, setCoupleImage] = useState(null)
  const [coupleImagePreview, setCoupleImagePreview] = useState(null)
  const [coverImage, setCoverImage] = useState(null)
  const [coverImagePreview, setCoverImagePreview] = useState(null)
  const [groomImage, setGroomImage] = useState(null)
  const [groomImagePreview, setGroomImagePreview] = useState(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm({
    resolver: zodResolver(eventSchema),
  })

  useEffect(() => {
    if (isEdit) {
      const fetchEvent = async () => {
        try {
          const data = await eventsService.getEventById(id)
          setEvent(data)
          
          // Pré-remplir le formulaire
          setValue('title', data.title)
          setValue('groom_name', data.groom_name)
          setValue('bride_name', data.bride_name)
          setValue('event_date', new Date(data.event_date).toISOString().slice(0, 16))
          // Pour les champs time, extraire uniquement l'heure (HH:mm)
          setValue('start_at', data.start_at ? (typeof data.start_at === 'string' && data.start_at.includes('T') 
            ? new Date(data.start_at).toTimeString().slice(0, 5) 
            : data.start_at.slice(0, 5)) : '')
          setValue('end_at', data.end_at ? (typeof data.end_at === 'string' && data.end_at.includes('T')
            ? new Date(data.end_at).toTimeString().slice(0, 5)
            : data.end_at.slice(0, 5)) : '')
          setValue('location', data.location || '')
          setValue('program', data.program || '')
          setValue('welcome_message', data.welcome_message || '')
          setValue('whatsapp_message', data.whatsapp_message || '')
          setValue('status', data.status || 'draft')
          setValue('room_address', data.room_address || '')

          // Prévisualiser les images existantes
          if (data.couple_image) setCoupleImagePreview(data.couple_image)
          if (data.cover_image) setCoverImagePreview(data.cover_image)
          if (data.room_image) setGroomImagePreview(data.room_image)
        } catch (err) {
          console.error('Error fetching event:', err)
          const errorMsg = 'Erreur lors du chargement de l\'événement'
          setError(errorMsg)
          toast.error(errorMsg)
        } finally {
          setFetching(false)
        }
      }
      fetchEvent()
    } else {
      // Pour la création, définir le message WhatsApp par défaut
      const defaultWhatsAppMessage = "Cher {guest}, avec tout l'honneur qu'on vous doit, nous vous informons que vous êtes invités à notre mariage. Cliquez sur ce lien pour accéder à votre invitation : {link}"
      setValue('whatsapp_message', defaultWhatsAppMessage)
    }
  }, [id, isEdit, setValue])

  const handleImageChange = async (e, setImage, setPreview, isCoverImage = false) => {
    const file = e.target.files[0]
    if (file) {
      try {
        let processedFile = file
        
        // Pour l'image de couverture, valider et redimensionner si nécessaire
        if (isCoverImage) {
          const { checkImageDimensions, resizeImage } = await import('../../utils/imageUtils')
          
          // Vérifier les dimensions
          const hasCorrectDimensions = await checkImageDimensions(file, 1024, 650).catch(() => false)
          
          if (!hasCorrectDimensions) {
            // Redimensionner l'image
            const resizedBlob = await resizeImage(file, 1024, 650)
            processedFile = new File([resizedBlob], file.name, { type: 'image/jpeg' })
          }
        }
        
        setImage(processedFile)
        const reader = new FileReader()
        reader.onloadend = () => {
          setPreview(reader.result)
        }
        reader.readAsDataURL(processedFile)
      } catch (error) {
        console.error('Erreur lors du traitement de l\'image:', error)
        toast.error('Erreur lors du traitement de l\'image')
      }
    }
  }

  const removeImage = (setImage, setPreview) => {
    setImage(null)
    setPreview(null)
  }

  const onSubmit = async (data) => {
    if (!userRole?.organizer_id) {
      const errorMsg = 'Organisateur non trouvé'
      setError(errorMsg)
      toast.error(errorMsg)
      return
    }

    setLoading(true)
    setError(null)

    try {
      // Upload des images
      let coupleImageUrl = event?.couple_image || null
      let coverImageUrl = event?.cover_image || null
      let groomImageUrl = event?.room_image || null

      if (coupleImage) {
        coupleImageUrl = await upload(coupleImage, STORAGE_BUCKETS.INVITATIONS_IMAGES, 'couples')
      }
      if (coverImage) {
        coverImageUrl = await upload(coverImage, STORAGE_BUCKETS.EVENTS_IMAGES, 'covers')
      }
      if (groomImage) {
        groomImageUrl = await upload(groomImage, STORAGE_BUCKETS.INVITATIONS_IMAGES, 'grooms')
      }

      const eventData = {
        ...data,
        organizer_id: userRole.organizer_id,
        couple_image: coupleImageUrl,
        cover_image: coverImageUrl,
        room_image: groomImageUrl,
        event_date: new Date(data.event_date).toISOString(),
        // Pour les champs time, envoyer uniquement l'heure au format HH:mm:ss
        start_at: data.start_at ? (data.start_at.length === 5 ? `${data.start_at}:00` : data.start_at) : null,
        end_at: data.end_at ? (data.end_at.length === 5 ? `${data.end_at}:00` : data.end_at) : null,
      }

      if (isEdit) {
        await eventsService.updateEvent(id, eventData)
        toast.success('Événement modifié avec succès')
      } else {
        await eventsService.createEvent(eventData)
        toast.success('Événement créé avec succès')
      }

      navigate('/events')
    } catch (err) {
      console.error('Error saving event:', err)
      const errorMsg = err.message || 'Erreur lors de la sauvegarde'
      setError(errorMsg)
      toast.error(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  if (fetching) {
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
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-6">
          <Link
            to="/events"
            className="text-purple-400 hover:text-purple-300 flex items-center gap-2 mb-4 transition-colors"
          >
            <FaArrowLeft />
            Retour aux événements
          </Link>
          <h1 className="text-3xl font-bold text-white">
            {isEdit ? 'Modifier l\'événement' : 'Créer un événement'}
          </h1>
        </div>

        <Card dark>
          {error && (
            <div className="bg-red-900/50 border border-red-500/50 text-red-300 px-4 py-3 rounded-lg mb-6 backdrop-blur-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Informations générales */}
            <div>
              <h2 className="text-xl font-semibold text-white mb-4">Informations générales</h2>
              <div className="space-y-4">
                <Input
                  label="Titre de l'événement"
                  name="title"
                  placeholder="Mariage de..."
                  register={register}
                  error={errors.title?.message}
                  required
                  className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-purple-500 focus:ring-purple-500"
                  labelClassName="text-gray-300"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Nom du marié"
                    name="groom_name"
                    placeholder="Prénom Nom"
                    register={register}
                    error={errors.groom_name?.message}
                    required
                    className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-purple-500 focus:ring-purple-500"
                    labelClassName="text-gray-300"
                  />

                  <Input
                    label="Nom de la mariée"
                    name="bride_name"
                    placeholder="Prénom Nom"
                    register={register}
                    error={errors.bride_name?.message}
                    required
                    className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-purple-500 focus:ring-purple-500"
                    labelClassName="text-gray-300"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Date et heure de l'événement"
                    type="datetime-local"
                    name="event_date"
                    register={register}
                    error={errors.event_date?.message}
                    required
                    className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-purple-500 focus:ring-purple-500"
                    labelClassName="text-gray-300"
                  />

                  <Input
                    label="Lieu"
                    name="location"
                    placeholder="Adresse complète"
                    register={register}
                    error={errors.location?.message}
                    required
                    className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-purple-500 focus:ring-purple-500"
                    labelClassName="text-gray-300"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Début de l'événement"
                    type="time"
                    name="start_at"
                    register={register}
                    error={errors.start_at?.message}
                    className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-purple-500 focus:ring-purple-500"
                    labelClassName="text-gray-300"
                  />

                  <Input
                    label="Fin de l'événement"
                    type="time"
                    name="end_at"
                    register={register}
                    error={errors.end_at?.message}
                    className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-purple-500 focus:ring-purple-500"
                    labelClassName="text-gray-300"
                  />
                </div>

                <Input
                  label="Adresse de la salle/lieu de mariage"
                  name="room_address"
                  placeholder="Adresse complète"
                  register={register}
                  error={errors.room_address?.message}
                  className="bg-gray-700/50 border-gray-600 text-white placeholder-gray-400 focus:border-purple-500 focus:ring-purple-500"
                  labelClassName="text-gray-300"
                />
              </div>
            </div>

            {/* Images */}
            <div>
              <h2 className="text-xl font-semibold text-white mb-4">Images</h2>
              <div className="space-y-6">
                {/* Image du couple */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Photo du couple
                  </label>
                  {coupleImagePreview ? (
                    <div className="relative inline-block">
                      <img
                        src={coupleImagePreview}
                        alt="Preview couple"
                        className="w-48 h-48 object-cover rounded-lg border-2 border-gray-600"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(setCoupleImage, setCoupleImagePreview)}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600 transition-colors"
                      >
                        <FaTimes />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center w-48 h-48 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-purple-500 transition-colors">
                      <FaUpload className="text-4xl text-gray-500 mb-2" />
                      <span className="text-sm text-gray-400">Cliquez pour uploader</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImageChange(e, setCoupleImage, setCoupleImagePreview)}
                      />
                    </label>
                  )}
                </div>

                {/* Image de couverture */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Image de l'invitation <span className="text-gray-500 text-xs">(recommandé: 1024px × 650px)</span>
                  </label>
                  <p className="text-xs text-gray-500 mb-2">
                    La photo sera automatiquement redimensionnée à 1024px × 650px si nécessaire.
                  </p>
                  {coverImagePreview ? (
                    <div className="relative inline-block">
                      <img
                        src={coverImagePreview}
                        alt="Preview couverture"
                        className="w-full max-w-md h-48 object-cover rounded-lg border-2 border-gray-600"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(setCoverImage, setCoverImagePreview)}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600 transition-colors"
                      >
                        <FaTimes />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center w-full max-w-md h-48 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-purple-500 transition-colors">
                      <FaUpload className="text-4xl text-gray-500 mb-2" />
                      <span className="text-sm text-gray-400">Cliquez pour uploader</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImageChange(e, setCoverImage, setCoverImagePreview, true)}
                      />
                    </label>
                  )}
                </div>

                {/* Image du marié */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Photo de la salle/lieu de mariage
                  </label>
                  {groomImagePreview ? (
                    <div className="relative inline-block">
                      <img
                        src={groomImagePreview}
                        alt="Preview salle/lieu de mariage"
                        className="w-48 h-48 object-cover rounded-lg border-2 border-gray-600"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(setGroomImage, setGroomImagePreview)}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-2 hover:bg-red-600 transition-colors"
                      >
                        <FaTimes />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center w-48 h-48 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-purple-500 transition-colors">
                      <FaUpload className="text-4xl text-gray-500 mb-2" />
                      <span className="text-sm text-gray-400">Cliquez pour uploader</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImageChange(e, setGroomImage, setGroomImagePreview)}
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* Programme et message */}
            <div>
              <h2 className="text-xl font-semibold text-white mb-4">Détails</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Programme
                  </label>
                  <textarea
                    {...register('program')}
                    rows={4}
                    className="w-full px-4 py-2 bg-gray-700/50 border border-gray-600 text-white placeholder-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Détails du programme de la journée..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Message de bienvenue
                  </label>
                  <textarea
                    {...register('welcome_message')}
                    rows={4}
                    className="w-full px-4 py-2 bg-gray-700/50 border border-gray-600 text-white placeholder-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Message personnalisé pour vos invités..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Message WhatsApp
                  </label>
                  <div className="mb-2 p-3 bg-blue-900/30 border border-blue-500/30 rounded-lg backdrop-blur-sm">
                    <p className="text-sm text-blue-300">
                      <strong>💡 Astuce :</strong> Utilisez <code className="bg-blue-100 px-1 rounded">{'{guest}'}</code> dans votre message pour indiquer l'endroit où le nom de l'invité sera automatiquement inséré. 
                      Par exemple : &quot;Cher {'{guest}'}, avec tout l'honneur qu'on vous doit, nous vous informons que vous êtes invités à notre mariage...&quot; Vous pouvez aussi utiliser {'{link}'} pour insérer automatiquement le lien d'invitation.
                    </p>
                  </div>
                  <textarea
                    {...register('whatsapp_message')}
                    rows={6}
                    className="w-full px-4 py-2 bg-gray-700/50 border border-gray-600 text-white placeholder-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Cher {guest}, avec tout l'honneur qu'on vous doit, nous vous informons que vous êtes invités à notre mariage..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Statut
                  </label>
                  <select
                    {...register('status')}
                    className="w-full px-4 py-2 bg-gray-700/50 border border-gray-600 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="draft">Brouillon</option>
                    <option value="published">Publié</option>
                    <option value="completed">Terminé</option>
                    <option value="cancelled">Annulé</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4 pt-6 border-t border-gray-700/50">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={loading || uploading}
                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 border-0 shadow-lg shadow-purple-500/25"
              >
                {loading || uploading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loading size="sm" />
                    {uploading ? 'Upload en cours...' : 'Enregistrement...'}
                  </span>
                ) : (
                  isEdit ? 'Modifier l\'événement' : 'Créer l\'événement'
                )}
              </Button>
              <Link to="/events" className="flex-1">
                <Button 
                  type="button" 
                  variant="outline" 
                  size="lg" 
                  className="w-full border-gray-600 text-gray-300 hover:border-purple-500 hover:text-purple-400"
                >
                  Annuler
                </Button>
              </Link>
            </div>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  )
}

export default EventFormPage
