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
import { guestsService } from '../../services/guestsService'
import { eventsService } from '../../services/eventsService'
import { invitationsService } from '../../services/invitationsService'
import { tablesService } from '../../services/tablesService'
import { guestSchema } from '../../utils/validations'
import { toast } from '../../utils/toast'
import { motion } from 'framer-motion'
import { FaArrowLeft, FaTable } from 'react-icons/fa'

function GuestFormPage() {
  const navigate = useNavigate()
  const { eventId, id: guestId } = useParams()
  const isEdit = !!guestId
  const { userRole } = useAuth()
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(isEdit)
  const [error, setError] = useState(null)
  const [tables, setTables] = useState([])
  const [guest, setGuest] = useState(null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm({
    resolver: zodResolver(guestSchema),
    defaultValues: {
      event_id: eventId,
    },
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Récupérer les tables de l'événement
        const tablesData = await tablesService.getTablesByEvent(eventId)
        setTables(tablesData || [])

        // Si édition, récupérer l'invité
        if (isEdit) {
          const guestData = await guestsService.getGuestById(guestId)
          setGuest(guestData)
          setValue('full_name', guestData.full_name)
          setValue('phone', guestData.phone || '')
          setValue('table_id', guestData.table_id || '')
          setValue('event_id', guestData.event_id)
        }
      } catch (err) {
        console.error('Error fetching data:', err)
        toast.error('Erreur lors du chargement des données')
      } finally {
        setFetching(false)
      }
    }

    if (eventId) {
      fetchData()
    }
  }, [eventId, guestId, isEdit, setValue])

  const onSubmit = async (data) => {
    setLoading(true)
    setError(null)

    try {
      const guestData = {
        event_id: eventId,
        full_name: data.full_name,
        phone: data.phone || null,
        table_id: data.table_id || null,
      }

      let savedGuest
      if (isEdit) {
        savedGuest = await guestsService.updateGuest(guestId, guestData)
        toast.success('Invité modifié avec succès')
      } else {
        savedGuest = await guestsService.createGuest(guestData)
        
        // Créer automatiquement une invitation avec QR code
        const token = invitationsService.generateToken()
        await invitationsService.createInvitation(savedGuest.id, token)
        toast.success('Invité créé avec succès')
      }

      navigate(`/events/${eventId}/guests`)
    } catch (err) {
      console.error('Error saving guest:', err)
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
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <div className="mb-6">
          <Link
            to={`/events/${eventId}/guests`}
            className="text-primary-600 hover:text-primary-700 flex items-center gap-2 mb-4"
          >
            <FaArrowLeft />
            Retour aux invités
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">
            {isEdit ? 'Modifier l\'invité' : 'Ajouter un invité'}
          </h1>
        </div>

        <Card>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Input
              label="Nom complet"
              name="full_name"
              placeholder="Prénom Nom"
              register={register}
              error={errors.full_name?.message}
              required
            />

            <Input
              label="Numéro de téléphone"
              name="phone"
              type="tel"
              placeholder="+33 6 12 34 56 78"
              register={register}
              error={errors.phone?.message}
            />
            <p className="text-xs text-gray-500 -mt-4">
              Optionnel - Pour envoyer l'invitation via WhatsApp
            </p>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FaTable className="inline mr-2" />
                Table assignée
              </label>
              <select
                {...register('table_id')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Aucune table</option>
                {tables.map((table) => (
                  <option key={table.id} value={table.id}>
                    {table.name} {table.capacity && `(${table.capacity} places)`}
                  </option>
                ))}
              </select>
              {tables.length === 0 && (
                <p className="text-xs text-gray-500 mt-1">
                  Aucune table créée. Créez d'abord des tables pour cet événement.
                </p>
              )}
            </div>

            <div className="flex gap-4 pt-6 border-t border-gray-200">
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={loading}
                className="flex-1"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loading size="sm" />
                    Enregistrement...
                  </span>
                ) : (
                  isEdit ? 'Modifier l\'invité' : 'Ajouter l\'invité'
                )}
              </Button>
              <Link to={`/events/${eventId}/guests`} className="flex-1">
                <Button type="button" variant="outline" size="lg" className="w-full">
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

export default GuestFormPage
