import { useState, useEffect } from 'react'
import { toast } from '../../utils/toast'
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom'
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

const menuSchema = z.object({
  name: z.string().min(1, 'Le nom du menu est requis').min(2, 'Le nom doit contenir au moins 2 caractères'),
  category_id: z.string().min(1, 'La catégorie est requise'),
  is_active: z.boolean().default(true),
})

function MenuFormPage() {
  const { eventId, id: menuId } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { userRole } = useAuth()
  const [event, setEvent] = useState(null)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const isEdit = !!menuId
  const isOrganizer = userRole?.role?.name === 'organizer'
  const isSuperAdmin = userRole?.role?.name === 'super_admin'

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm({
    resolver: zodResolver(menuSchema),
    defaultValues: {
      name: '',
      category_id: '',
      is_active: true,
    },
  })

  const isActive = watch('is_active')

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const categoriesData = await menusService.getAllCategories()
        setCategories(categoriesData || [])
      } catch (err) {
        console.error('Error fetching categories:', err)
        setError('Erreur lors du chargement des catégories')
      }
    }

    const fetchEventAndMenu = async () => {
      if (!eventId) {
        setError('ID de l\'événement manquant.')
        setLoading(false)
        return
      }
      try {
        const eventData = await eventsService.getEventById(eventId)
        setEvent(eventData)

        if (isEdit) {
          const menuData = await menusService.getMenuById(menuId)
          if (menuData) {
            reset({
              name: menuData.name,
              category_id: menuData.category_id,
              is_active: menuData.is_active,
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

    fetchCategories()
    if (isEdit) {
      fetchEventAndMenu()
    } else {
      fetchEventAndMenu()
    }
  }, [eventId, menuId, isEdit])

  const onSubmit = async (data) => {
    if (!isOrganizer && !isSuperAdmin) {
      const errorMsg = 'Vous n\'avez pas les permissions nécessaires'
      setError(errorMsg)
      toast.error(errorMsg)
      return
    }

    if (categories.length === 0) {
      const warningMsg = 'Vous devez d\'abord créer une catégorie avant d\'ajouter un menu'
      setError(warningMsg)
      toast.warning(warningMsg)
      navigate(`/events/${eventId}/menus/categories/new`)
      return
    }

    setSaving(true)
    setError(null)

    try {
      const menuData = {
        category_id: data.category_id,
        name: data.name.trim(),
        is_active: data.is_active,
      }

      if (isEdit) {
        await menusService.updateMenu(menuId, menuData)
        toast.success('Menu modifié avec succès')
      } else {
        await menusService.createMenu(menuData)
        toast.success('Menu créé avec succès')
      }

      navigate(`/events/${eventId}/menus`)
    } catch (err) {
      console.error('Error saving menu:', err)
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
              {isEdit ? 'Modifier le Menu' : 'Nouveau Menu'}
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

              {categories.length === 0 && (
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-yellow-800 text-sm mb-3">
                    Vous devez d'abord créer une catégorie avant d'ajouter un menu.
                  </p>
                  <Link to={`/events/${eventId}/menus/categories/new`}>
                    <Button variant="outline" size="sm">
                      Créer une catégorie
                    </Button>
                  </Link>
                </div>
              )}

              {/* Catégorie */}
              <div>
                <label htmlFor="category_id" className="block text-sm font-medium text-gray-700 mb-2">
                  Catégorie <span className="text-red-500">*</span>
                </label>
                <select
                  id="category_id"
                  {...register('category_id')}
                  className={`
                    w-full px-4 py-2 border rounded-lg
                    focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
                    transition-all duration-200
                    ${errors.category_id ? 'border-red-500' : 'border-gray-300'}
                  `}
                  disabled={categories.length === 0}
                >
                  <option value="">Sélectionner une catégorie</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                {errors.category_id && (
                  <p className="mt-1 text-sm text-red-600">{errors.category_id.message}</p>
                )}
              </div>

              {/* Nom du menu */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Nom du menu <span className="text-red-500">*</span>
                </label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Ex: Poulet rôti, Poisson grillé, Salade César..."
                  {...register('name')}
                  error={errors.name?.message}
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                )}
              </div>

              {/* Statut actif/inactif */}
              <div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    {...register('is_active')}
                    className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                  />
                  <div>
                    <span className="text-sm font-medium text-gray-700">Menu actif</span>
                    <p className="text-xs text-gray-500">
                      Les menus inactifs ne seront pas visibles pour les invités lors de la sélection
                    </p>
                  </div>
                </label>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t">
                <Link to={`/events/${eventId}/menus`}>
                  <Button type="button" variant="outline">
                    Annuler
                  </Button>
                </Link>
                <Button type="submit" variant="primary" disabled={saving || categories.length === 0}>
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

export default MenuFormPage
