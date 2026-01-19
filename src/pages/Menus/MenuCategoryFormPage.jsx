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
import { FaArrowLeft, FaSave } from 'react-icons/fa'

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
      try {
        const eventData = await eventsService.getEventById(eventId)
        setEvent(eventData)

        if (isEdit) {
          const categoryData = await menusService.getCategoryById(categoryId)
          reset({
            name: categoryData.name || '',
          })
        }
        } catch (err) {
          console.error('Error fetching data:', err)
          const errorMsg = 'Erreur lors du chargement des données'
          setError(errorMsg)
          toast.error(errorMsg)
        } finally {
        setLoading(false)
      }
    }

    if (eventId) {
      fetchData()
    }
  }, [eventId, categoryId, isEdit, reset])

  const onSubmit = async (data) => {
    console.log("User ", user, "User Role ", userRole)
    // if (!isOrganizer && !isSuperAdmin) {
    //   const errorMsg = 'Vous n\'avez pas les permissions nécessaires à cela'
    //   setError(errorMsg)
    //   toast.error(errorMsg)
    //   return
    // }

    setSaving(true)
    setError(null)

    try {
      const categoryData = {
        event_id: eventId,
        name: data.name.trim(),
      }

      if (isEdit) {
        await menusService.updateCategory(categoryId, categoryData)
        toast.success('Catégorie modifiée avec succès')
      } else {
        await menusService.createCategory(categoryData)
        toast.success('Catégorie créée avec succès')
      }

      navigate(`/events/${eventId}/menus`)
    } catch (err) {
      console.error('Error saving category:', err)
      const errorMsg = err.message || 'Erreur lors de la sauvegarde'
      setError(errorMsg)
      toast.error(errorMsg)
    } finally {
      setSaving(false)
    }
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
              {isEdit ? 'Modifier la Catégorie' : 'Nouvelle Catégorie'}
            </h1>
            {event && (
              <p className="text-gray-600 mt-1">{event.title}</p>
            )}
          </div>
        </div>

        {/* Formulaire */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              )}

              {/* Nom de la catégorie */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Nom de la catégorie <span className="text-red-500">*</span>
                </label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Ex: Nourriture, Boissons, Desserts..."
                  {...register('name')}
                  error={errors.name?.message}
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                )}
                <p className="mt-1 text-sm text-gray-500">
                  Exemples : Nourriture, Boissons, Desserts, Entrées, Plats principaux...
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t">
                <Link to={`/events/${eventId}/menus`}>
                  <Button type="button" variant="outline">
                    Annuler
                  </Button>
                </Link>
                <Button type="submit" variant="primary" disabled={saving}>
                  <FaSave className="mr-2" />
                  {saving ? 'Enregistrement...' : isEdit ? 'Modifier' : 'Créer'}
                </Button>
              </div>
            </form>
          </Card>
        </motion.div>
      </div>
    </DashboardLayout>
  )
}

export default MenuCategoryFormPage
