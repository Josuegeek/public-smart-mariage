import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { FaHeart, FaArrowLeft } from 'react-icons/fa'
import { motion } from 'framer-motion'
import Button from '../../components/common/Button'
import GuestbookManager from '../../components/GuestbookManager'
import { eventsService } from '../../services/eventsService'
import Loading from '../../components/common/Loading'

const GuestbookPage = () => {
  const { eventId } = useParams()
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadEvent()
  }, [eventId])

  const loadEvent = async () => {
    try {
      setLoading(true)
      const eventData = await eventsService.getEventById(eventId)
      setEvent(eventData)
    } catch (error) {
      console.error('Erreur lors du chargement de l\'événement:', error)
      setError('Impossible de charger les informations de l\'événement')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loading size="lg" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <FaHeart className="text-6xl text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Erreur</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <Button className='flex items-center' onClick={() => window.history.back()}>
            <FaArrowLeft className="mr-2" />
            Retour
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 relative">
      {/* Background image */}
      <div className="fixed inset-0 z-0">
        {event?.couple_image && (
          <img
            src={event.couple_image}
            alt={`${event.groom_name} & ${event.bride_name}`}
            className="w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm"></div>
      </div>

      {/* En-tête */}
      <div className="relative p-2 z-10 bg-white/70 backdrop-blur-sm shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.history.back()}
              >
                <FaArrowLeft className="mr-2" />
                Retour
              </Button>
              
              <div className="flex items-center gap-3">
                <FaHeart className="text-2xl text-red-500" />
                <div>
                  <h1 className="text-xl font-bold text-gray-900">
                    Livre d'or - {event?.title}
                  </h1>
                  <p className="text-sm text-gray-600">
                    {event?.groom_name} & {event?.bride_name}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
        >
          <GuestbookManager eventId={eventId} eventData={event} />
        </motion.div>
      </div>
    </div>
  )
}

export default GuestbookPage
