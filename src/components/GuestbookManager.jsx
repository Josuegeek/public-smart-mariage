import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { 
  FaHeart, 
  FaStar, 
  FaRegStar, 
  FaEye, 
  FaEyeSlash, 
  FaCheck, 
  FaTimes,
  FaDownload,
  FaFilter,
  FaSearch,
  FaTrash,
  FaEdit
} from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'
import Button from './common/Button'
import Card from './common/Card'
import Loading from './common/Loading'
import { guestbookService } from '../services/guestbookService'
import { pdfService } from '../services/pdfService'

const GuestbookManager = ({ eventId, eventData }) => {
  const [testimonials, setTestimonials] = useState([])
  const [filteredTestimonials, setFilteredTestimonials] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [generatingPDF, setGeneratingPDF] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [filter, setFilter] = useState('all') // all, chosen, public, private
  const [selectedTestimonial, setSelectedTestimonial] = useState(null)
  const [showEditModal, setShowEditModal] = useState(false)

  useEffect(() => {
    loadData()
  }, [eventId])

  useEffect(() => {
    applyFilters()
  }, [testimonials, searchTerm, filter])

  const loadData = async () => {
    try {
      setLoading(true)
      const [testimonialsData, statsData] = await Promise.all([
        guestbookService.getTestimonials(eventId),
        guestbookService.getTestimonialsStats(eventId)
      ])
      
      setTestimonials(testimonialsData)
      setStats(statsData)
    } catch (error) {
      console.error('Erreur lors du chargement des témoignages:', error)
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...testimonials]

    // Filtrer par terme de recherche
    if (searchTerm) {
      filtered = filtered.filter(testimonial =>
        testimonial.guest_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        testimonial.message.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Filtrer par statut
    switch (filter) {
      case 'chosen':
        filtered = filtered.filter(t => t.is_chosen)
        break
      case 'public':
        filtered = filtered.filter(t => t.is_public)
        break
      case 'private':
        filtered = filtered.filter(t => !t.is_public)
        break
    }

    setFilteredTestimonials(filtered)
  }

  const handleToggleChosen = async (testimonialId) => {
    try {
      await guestbookService.toggleChosenStatus(testimonialId)
      loadData()
    } catch (error) {
      console.error('Erreur lors de la mise à jour du statut:', error)
      alert('Une erreur est survenue lors de la mise à jour du statut.')
    }
  }

  const handleTogglePublic = async (testimonialId) => {
    try {
      await guestbookService.togglePublicStatus(testimonialId)
      loadData()
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la visibilité:', error)
      alert('Une erreur est survenue lors de la mise à jour de la visibilité.')
    }
  }

  const handleDelete = async (testimonialId) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce témoignage ?')) {
      return
    }

    try {
      await guestbookService.deleteTestimonial(testimonialId)
      loadData()
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
      alert('Une erreur est survenue lors de la suppression du témoignage.')
    }
  }

  const handleGeneratePDF = async () => {
    if (!eventData) {
      alert('Les données de l\'événement sont requises pour générer le PDF.')
      return
    }

    try {
      setGeneratingPDF(true)
      const chosenTestimonials = await guestbookService.getChosenTestimonialsForPDF(eventId)
      
      if (chosenTestimonials.length === 0) {
        alert('Aucun témoignage sélectionné pour générer le PDF.')
        return
      }

      await pdfService.downloadGuestbookPDF(eventData, chosenTestimonials)
    } catch (error) {
      console.error('Erreur lors de la génération du PDF:', error)
      alert('Une erreur est survenue lors de la génération du PDF.')
    } finally {
      setGeneratingPDF(false)
    }
  }

  const renderStars = (rating) => {
    if (!rating) return null
    
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <span key={star} className="text-sm">
            {star <= rating ? (
              <FaStar className="text-yellow-400" />
            ) : (
              <FaRegStar className="text-gray-300" />
            )}
          </span>
        ))}
      </div>
    )
  }

  const renderTestimonialCard = (testimonial) => (
    <motion.div
      key={testimonial.id}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow"
    >
      {/* En-tête */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="font-semibold text-lg text-gray-900">
              {testimonial.guest_name}
            </h3>
            {testimonial.guest && (
              <span className="text-sm text-gray-500">
                ({testimonial.guest.full_name})
              </span>
            )}
            {testimonial.guest?.table && (
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                Table {testimonial.guest.table.name}
              </span>
            )}
          </div>
          
          {renderStars(testimonial.rating)}
          
          <p className="text-sm text-gray-500 mt-1">
            {format(new Date(testimonial.created_at), 'PPP à HH:mm', { locale: fr })}
          </p>
        </div>

        {/* Actions rapides */}
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={testimonial.is_chosen ? 'primary' : 'secondary'}
            onClick={() => handleToggleChosen(testimonial.id)}
            title={testimonial.is_chosen ? 'Retirer de la sélection' : 'Sélectionner pour la lecture'}
          >
            <FaCheck />
          </Button>
          
          <Button
            size="sm"
            variant={testimonial.is_public ? 'secondary' : 'outline'}
            onClick={() => handleTogglePublic(testimonial.id)}
            title={testimonial.is_public ? 'Rendre privé' : 'Rendre public'}
          >
            {testimonial.is_public ? <FaEye /> : <FaEyeSlash />}
          </Button>
          
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleDelete(testimonial.id)}
            title="Supprimer"
          >
            <FaTrash />
          </Button>
        </div>
      </div>

      {/* Message */}
      <div className="mb-4">
        <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
          {testimonial.message}
        </p>
      </div>

      {/* Badges de statut */}
      <div className="flex items-center gap-2">
        {testimonial.is_chosen && (
          <span className="inline-flex items-center gap-1 px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
            <FaCheck className="text-xs" />
            Sélectionné
          </span>
        )}
        {testimonial.is_public ? (
          <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
            <FaEye className="text-xs" />
            Public
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">
            <FaEyeSlash className="text-xs" />
            Privé
          </span>
        )}
      </div>
    </motion.div>
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12 bg-gray-800/80 backdrop-blur-md">
        <Loading size="lg" />
      </div>
    )
  }

  return (
    <div className="space-y-6 z-50">
      {/* En-tête avec statistiques */}
      <Card className='bg-white/70 backdrop-blur-sm'>
        <div className="flex flex-col md:flex-row items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <FaHeart className="text-3xl text-red-500" />
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Livre d'or</h2>
              <p className="text-gray-600">Gérez les témoignages de vos invités</p>
            </div>
          </div>
          
          <Button
            variant="primary"
            onClick={handleGeneratePDF}
            disabled={!stats || stats.chosen === 0 || generatingPDF}
          >
            {generatingPDF ? (
              <>
                <Loading size="sm" />
                <span>Génération...</span>
              </>
            ) : (
              <>
                <FaDownload className="mr-2" />
                Générer le PDF ({stats?.chosen || 0} sélectionnés)
              </>
            )}
          </Button>
        </div>

        {/* Statistiques */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
              <div className="text-sm text-gray-600">Total</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{stats.chosen}</div>
              <div className="text-sm text-gray-600">Sélectionnés</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{stats.public}</div>
              <div className="text-sm text-gray-600">Publics</div>
            </div>
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-yellow-600">
                {stats.averageRating > 0 ? stats.averageRating.toFixed(1) : '-'}
              </div>
              <div className="text-sm text-gray-600">Note moyenne</div>
            </div>
          </div>
        )}
      </Card>

      {/* Filtres et recherche */}
      <Card className='bg-white/70 backdrop-blur-sm'>
        <div className="flex flex-col md:flex-row gap-4">
          {/* Recherche */}
          <div className="flex-1">
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un témoignage..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Filtres */}
          <div className="flex gap-2 overflow-x-auto">
            <Button
              variant={filter === 'all' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setFilter('all')}
            >
              Tous ({testimonials.length})
            </Button>
            <Button
              variant={filter === 'chosen' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setFilter('chosen')}
            >
              Sélectionnés ({stats?.chosen || 0})
            </Button>
            <Button
              variant={filter === 'public' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setFilter('public')}
            >
              Publics ({stats?.public || 0})
            </Button>
            <Button
              variant={filter === 'private' ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setFilter('private')}
            >
              Privés ({testimonials.length - (stats?.public || 0)})
            </Button>
          </div>
        </div>
      </Card>

      {/* Liste des témoignages */}
      <div className="space-y-4 z">
        {filteredTestimonials.length === 0 ? (
          <Card className='bg-white/70 backdrop-blur-sm'>
            <div className="text-center py-12">
              <FaHeart className="text-4xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {searchTerm || filter !== 'all' ? 'Aucun témoignage trouvé' : 'Aucun témoignage pour le moment'}
              </h3>
              <p className="text-gray-600">
                {searchTerm || filter !== 'all' 
                  ? 'Essayez de modifier votre recherche ou vos filtres'
                  : 'Les témoignages apparaîtront ici quand les invités commenceront à les écrire'
                }
              </p>
            </div>
          </Card>
        ) : (
          <AnimatePresence>
            {filteredTestimonials.map(renderTestimonialCard)}
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}

export default GuestbookManager
