import { useState, useEffect } from 'react'
import { toast } from '../../utils/toast'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Loading from '../../components/common/Loading'
import { tablesService } from '../../services/tablesService'
import { eventsService } from '../../services/eventsService'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { FaArrowLeft, FaSave } from 'react-icons/fa'

const tableSchema = z.object({
  name: z.string().min(1, 'Le nom de la table est requis').min(2, 'Le nom doit contenir au moins 2 caractères'),
  capacity: z
    .string()
    .optional()
    .refine(
      (val) => !val || val === '' || (!isNaN(Number(val)) && Number(val) > 0),
      'La capacité doit être un nombre positif'
    )
    .transform((val) => (val && val !== '' ? Number(val) : null)),
})

function TableFormPage() {
  const { eventId, id: tableId } = useParams()
  const navigate = useNavigate()
  const { userRole } = useAuth()
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const isEdit = !!tableId
  const isOrganizer = userRole?.roles?.name === 'organizer' || userRole?.role?.name === 'organizer'
  const isSuperAdmin = userRole?.roles?.name === 'super_admin' || userRole?.role?.name === 'super_admin'

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    reset,
  } = useForm({
    resolver: zodResolver(tableSchema),
    defaultValues: {
      name: '',
      capacity: '',
    },
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        const eventData = await eventsService.getEventById(eventId)
        setEvent(eventData)

        if (isEdit) {
          const tableData = await tablesService.getTableById(tableId)
          reset({
            name: tableData.name || '',
            capacity: tableData.capacity?.toString() || '',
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
  }, [eventId, tableId, isEdit, reset])

  const onSubmit = async (data) => {
    if (!isOrganizer && !isSuperAdmin) {
      const errorMsg = 'Vous n\'avez pas les permissions nécessaires'
      setError(errorMsg)
      toast.error(errorMsg)
      return
    }

    setSaving(true)
    setError(null)

    try {
      const tableData = {
        event_id: eventId,
        name: data.name.trim(),
        capacity: data.capacity || null,
      }

      if (isEdit) {
        await tablesService.updateTable(tableId, tableData)
        toast.success('Table modifiée avec succès')
      } else {
        await tablesService.createTable(tableData)
        toast.success('Table créée avec succès')
      }

      navigate(`/events/${eventId}/tables`)
    } catch (err) {
      console.error('Error saving table:', err)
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
            to={`/events/${eventId}/tables`}
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            <FaArrowLeft className="text-xl" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {isEdit ? 'Modifier la Table' : 'Nouvelle Table'}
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
          <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {error && (
                <div className="p-4 bg-red-900/50 border border-red-500/30 rounded-lg">
                  <p className="text-red-300">{error}</p>
                </div>
              )}

              {/* Nom de la table */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Nom de la table <span className="text-red-500">*</span>
                </label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Ex: Table 1, Table VIP, Table des Mariés..."
                  {...register('name')}
                  error={errors.name?.message}
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                )}
              </div>

              {/* Capacité */}
              <div>
                <label htmlFor="capacity" className="block text-sm font-medium text-gray-700 mb-2">
                  Capacité (optionnel)
                </label>
                <Input
                  id="capacity"
                  name="capacity"
                  type="number"
                  placeholder="Ex: 8, 10, 12..."
                  min="1"
                  {...register('capacity')}
                  error={errors.capacity?.message}
                />
                {errors.capacity && (
                  <p className="mt-1 text-sm text-red-600">{errors.capacity.message}</p>
                )}
                <p className="mt-1 text-sm text-gray-500">
                  Nombre maximum de places à cette table. Laisser vide si non limité.
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t">
                <Link to={`/events/${eventId}/tables`}>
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

export default TableFormPage
