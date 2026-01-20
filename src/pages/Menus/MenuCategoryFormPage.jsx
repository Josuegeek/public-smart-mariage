import { useState, useEffect } from 'react'
import { toast } from '../../utils/toast'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Loading from '../../components/common/Loading'
import { menusService } from '../../services/menusService'
import { eventsService } from '../../services/eventsService'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { FaArrowLeft, FaSave, FaInfo } from 'react-icons/fa'

const categorySchema = z.object({
  name: z.string().min(1, 'Le nom de la catégorie est requis').min(2, 'Le nom doit contenir au moins 2 caractères'),
})

function MenuCategoryFormPage() {
  const { eventId, id: categoryId } = useParams()
  const navigate = useNavigate()
  const { userRole, user } = useAuth()
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const isEdit = !!categoryId
  const isOrganizer = userRole?.role?.name === 'organizer'
  const isSuperAdmin = userRole?.role?.name === 'super_admin'

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: '',
    },
  })

  useEffect(() => {
    const fetchData = async () => {
      if (!eventId) {
        setError('ID de l\'événement manquant.')
        setLoading(false)
        return
      }
      try {
        const eventData = await eventsService.getEventById(eventId)
        setEvent(eventData)

        if (isEdit) {
          const categoryData = await menusService.getCategoryById(categoryId)
          if (categoryData) {
            reset({
              name: categoryData.name,
            })
          }
        }
      } catch (err) {
        console.error('Error fetching data:', err)
        setError('Erreur lors du chargement des données')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [eventId, categoryId, isEdit])

  const onSubmit = async (data) => {
    // Les catégories sont maintenant fixes, on ne peut plus les créer/modifier
    toast.error('Les catégories de menu sont maintenant fixes et ne peuvent plus être créées ou modifiées.')
    navigate(`/events/${eventId}/menus`)
  }

  if (loading) {
    return (
      <DashboardLayout>
        <Loading />
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link
            to={`/events/${eventId}/menus`}
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            <FaArrowLeft className="text-xl" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Gestion des Catégories
            </h1>
            {event && (
              <p className="text-gray-600 mt-1">{event.title}</p>
            )}
          </div>
        </div>

        {/* Message d'information */}
        <Card>
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <FaInfo className="text-2xl text-amber-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Catégories Fixes
            </h2>
            <p className="text-gray-600 mb-6">
              Les catégories de menu sont maintenant prédéfinies et fixes. 
              Vous n'avez plus besoin de les gérer manuellement.
            </p>
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">
                Catégories disponibles :
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                {menusService.getFixedCategories().map((category) => (
                  <div key={category.id} className="text-center p-3 bg-white rounded border">
                    <p className="font-medium text-gray-900">{category.name}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-6">
              <Link to={`/events/${eventId}/menus`}>
                <Button variant="primary" className="w-full">
                  Retour à la gestion des menus
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  )
}

export default MenuCategoryFormPage
