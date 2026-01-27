import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { FaStar, FaRegStar, FaHeart, FaPaperPlane } from 'react-icons/fa'
import Button from './common/Button'
import Card from './common/Card'
import Loading from './common/Loading'
import { guestbookService } from '../services/guestbookService'

// Schéma de validation pour le formulaire de témoignage
const testimonialSchema = z.object({
  guest_name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  message: z.string().min(10, 'Le message doit contenir au moins 10 caractères').max(500, 'Le message ne peut pas dépasser 500 caractères'),
  rating: z.number().min(1).max(5).optional()
})

const GuestbookForm = ({ eventId, guest, onSuccess, onCancel, existingTestimonial = null }) => {
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [hoveredRating, setHoveredRating] = useState(0)

  const isEditing = !!existingTestimonial

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset
  } = useForm({
    resolver: zodResolver(testimonialSchema),
    defaultValues: {
      guest_name: existingTestimonial?.guest_name || guest?.full_name || '',
      message: existingTestimonial?.message || '',
      rating: existingTestimonial?.rating || 0
    }
  })

  // Pré-remplir le formulaire si édition
  useEffect(() => {
    if (existingTestimonial) {
      setValue('guest_name', existingTestimonial.guest_name)
      setValue('message', existingTestimonial.message)
      setValue('rating', existingTestimonial.rating || 0)
    }
  }, [existingTestimonial, setValue])

  const currentRating = watch('rating')

  const onSubmit = async (data) => {
    setSubmitting(true)
    setError('')
    
    try {
      if (isEditing) {
        // Mode édition
        await guestbookService.updateTestimonial(existingTestimonial.id, {
          guest_name: data.guest_name,
          message: data.message,
          rating: data.rating > 0 ? data.rating : null
        })
      } else {
        // Mode création
        await guestbookService.addTestimonial({
          event_id: eventId,
          guest_id: guest?.id || null,
          guest_name: data.guest_name,
          message: data.message,
          rating: data.rating > 0 ? data.rating : null,
          is_public: true,
          is_chosen: false
        })
      }

      reset()
      onSuccess?.()
    } catch (error) {
      console.error('Erreur lors de la soumission du témoignage:', error)
      setError('Une erreur est survenue. Veuillez réessayer.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleRatingClick = (rating) => {
    setValue('rating', rating === currentRating ? 0 : rating)
  }

  const renderStars = () => {
    return (
      <div className="flex items-center gap-1">
        <span className="text-sm text-gray-600 mr-2">Note:</span>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => handleRatingClick(star)}
            onMouseEnter={() => setHoveredRating(star)}
            onMouseLeave={() => setHoveredRating(0)}
            className="text-2xl transition-colors"
          >
            {(hoveredRating >= star || currentRating >= star) ? (
              <FaStar className="text-yellow-400" />
            ) : (
              <FaRegStar className="text-gray-300 hover:text-yellow-400" />
            )}
          </button>
        ))}
        {currentRating > 0 && (
          <span className="ml-2 text-sm text-gray-600">
            ({currentRating}/5)
          </span>
        )}
      </div>
    )
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <div className="text-center mb-6">
        <FaHeart className="text-4xl text-red-500 mx-auto mb-3" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {isEditing ? 'Modifier votre témoignage' : 'Laissez un témoignage'}
        </h2>
        <p className="text-gray-600">
          {isEditing 
            ? 'Modifiez votre message pour les mariés'
            : 'Partagez vos vœux et souvenirs pour ce moment spécial'
          }
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Nom de l'invité */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Votre nom *
          </label>
          <input
            type="text"
            {...register('guest_name')}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="Entrez votre nom"
            disabled={submitting}
          />
          {errors.guest_name && (
            <p className="mt-1 text-sm text-red-600">{errors.guest_name.message}</p>
          )}
        </div>

        {/* Message */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Votre témoignage *
          </label>
          <textarea
            {...register('message')}
            rows={5}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
            placeholder="Partagez vos vœux, souvenirs ou messages pour les mariés..."
            disabled={submitting}
          />
          <div className="mt-1 flex justify-between">
            {errors.message && (
              <p className="text-sm text-red-600">{errors.message.message}</p>
            )}
            <span className="text-sm text-gray-500">
              {watch('message')?.length || 0}/500 caractères
            </span>
          </div>
        </div>

        {/* Note optionnelle */}
        <div>
          {renderStars()}
          <p className="text-xs text-gray-500 mt-1">
            Optionnel : laissez une note de 1 à 5 étoiles
          </p>
        </div>

        {/* Boutons d'action */}
        <div className="flex gap-3 pt-4">
          <Button
            type="submit"
            variant="primary"
            disabled={submitting}
            className="flex-1"
          >
            {submitting ? (
              <>
                <Loading size="sm" />
                <span>Envoi en cours...</span>
              </>
            ) : (
              <>
                <FaPaperPlane className="mr-2" />
                {isEditing ? 'Mettre à jour' : 'Envoyer le témoignage'}
              </>
            )}
          </Button>
          
          {onCancel && (
            <Button
              type="button"
              variant="secondary"
              onClick={onCancel}
              disabled={submitting}
            >
              Annuler
            </Button>
          )}
        </div>
      </form>

      {/* Message d'erreur */}
      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {/* Message de confirmation */}
      {!isEditing && (
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-800 text-center">
            <strong>Merci !</strong> Votre témoignage sera visible après validation par les organisateurs.
          </p>
        </div>
      )}
    </Card>
  )
}

export default GuestbookForm
