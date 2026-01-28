import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Loading from '../../components/common/Loading'
import { protocolMembersService } from '../../services/protocolMembersService'
import { eventsService } from '../../services/eventsService'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  FaArrowLeft,
  FaPlus,
  FaEdit,
  FaTrash,
  FaCopy,
  FaUsers,
  FaKey,
  FaWhatsapp,
  FaTimes,
} from 'react-icons/fa'
import { openWhatsApp, generateMemberAccessMessage } from '../../utils/whatsapp'

const memberSchema = z.object({
  name: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  code: z.string().min(10, 'Le code doit contenir exactement 10 caractères').max(10, 'Le code doit contenir exactement 10 caractères'),
})

function ProtocolMembersPage() {
  const { eventId } = useParams()
  const { userRole } = useAuth()
  const [members, setMembers] = useState([])
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [editingMember, setEditingMember] = useState(null)
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false)
  const [selectedMemberForWhatsApp, setSelectedMemberForWhatsApp] = useState(null)
  const [phoneInput, setPhoneInput] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm({
    resolver: zodResolver(memberSchema),
  })

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [membersData, eventData] = await Promise.all([
          protocolMembersService.getMembersByEvent(eventId),
          eventsService.getEventById(eventId),
        ])
        setMembers(membersData || [])
        setEvent(eventData)
      } catch (err) {
        console.error('Error fetching data:', err)
        setError('Erreur lors du chargement des données')
      } finally {
        setLoading(false)
      }
    }

    if (eventId) {
      fetchData()
    }
  }, [eventId])

  const generateCode = () => {
    const code = protocolMembersService.generateCode()
    setValue('code', code)
  }

  const onSubmit = async (data) => {
    try {
      const memberData = {
        event_id: eventId,
        name: data.name,
        code: data.code.toUpperCase(),
      }

      if (editingMember) {
        await protocolMembersService.updateMember(editingMember.id, memberData)
      } else {
        await protocolMembersService.createMember(memberData)
      }

      // Rafraîchir les données
      const membersData = await protocolMembersService.getMembersByEvent(eventId)
      setMembers(membersData || [])
      
      reset()
      setShowForm(false)
      setEditingMember(null)
    } catch (err) {
      console.error('Error saving member:', err)
      alert(err.message || 'Erreur lors de la sauvegarde')
    }
  }

  const handleEdit = (member) => {
    setEditingMember(member)
    setValue('name', member.name)
    setValue('code', member.code)
    setShowForm(true)
  }

  const handleDelete = async (memberId) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce membre ?')) {
      return
    }

    try {
      await protocolMembersService.deleteMember(memberId)
      const membersData = await protocolMembersService.getMembersByEvent(eventId)
      setMembers(membersData || [])
    } catch (err) {
      console.error('Error deleting member:', err)
      alert('Erreur lors de la suppression')
    }
  }

  const handleCopyLink = (code) => {
    const link = `${window.location.origin}/protocol/access/${code}`
    navigator.clipboard.writeText(link)
    alert('Lien copié dans le presse-papiers !')
  }

  const handleOpenWhatsAppModal = (member) => {
    setSelectedMemberForWhatsApp(member)
    setPhoneInput('')
    setShowWhatsAppModal(true)
  }

  const handleSendWhatsApp = () => {
    if (!phoneInput.trim()) {
      alert('Veuillez entrer un numéro de téléphone')
      return
    }

    const accessUrl = `${window.location.origin}/protocol/access/${selectedMemberForWhatsApp.code}`
    const message = generateMemberAccessMessage(
      selectedMemberForWhatsApp.name,
      accessUrl,
      'protocole',
      event?.title
    )
    openWhatsApp(phoneInput.trim(), message)
    setShowWhatsAppModal(false)
    setSelectedMemberForWhatsApp(null)
    setPhoneInput('')
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center min-h-screen">
          <Loading size="lg" />
        </div>
      </DashboardLayout>
    )
  }

  if (error || !event) {
    return (
      <DashboardLayout>
        <div className="container mx-auto px-4 py-8">
          <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
            <p className="text-red-400">{error || 'Événement non trouvé'}</p>
            <Link to="/events" className="mt-4 inline-block">
              <Button variant="primary">Retour aux événements</Button>
            </Link>
          </Card>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-6">
          <Link
            to={`/events/${eventId}`}
            className="text-primary-600 hover:text-primary-700 flex items-center gap-2 mb-4"
          >
            <FaArrowLeft />
            Retour à l'événement
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Membres de protocole - {event.title}
              </h1>
              <p className="text-gray-600">
                Gérez les membres qui peuvent gérer le service des tables
              </p>
            </div>
            {!showForm && (
              <Button variant="primary" onClick={() => setShowForm(true)}>
                <FaPlus className="mr-2" />
                Ajouter un membre
              </Button>
            )}
          </div>
        </div>

        {/* Formulaire */}
        {showForm && (
          <Card className="mb-6 bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
            <h2 className="text-xl font-bold text-white mb-4">
              {editingMember ? 'Modifier le membre' : 'Nouveau membre'}
            </h2>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Nom du membre"
                name="name"
                placeholder="Nom complet"
                register={register}
                error={errors.name?.message}
                required
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Code d'accès
                </label>
                <div className="flex gap-2">
                  <Input
                    name="code"
                    placeholder="Code (auto-généré)"
                    register={register}
                    error={errors.code?.message}
                    className="flex-1 uppercase"
                    required
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={generateCode}
                  >
                    <FaKey className="mr-2" />
                    Générer
                  </Button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Le code sera utilisé pour accéder à la page de protocole
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" variant="primary" className="flex-1">
                  {editingMember ? 'Modifier' : 'Créer'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    reset()
                    setShowForm(false)
                    setEditingMember(null)
                  }}
                  className="flex-1"
                >
                  Annuler
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Liste des membres */}
        {members.length === 0 ? (
          <Card className="bg-gray-800/80 backdrop-blur-md border border-gray-700/50 shadow-xl shadow-purple-500/25">
            <div className="text-center py-12">
              <FaUsers className="text-6xl text-gray-500 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">
                Aucun membre du protocole
              </h3>
              <p className="text-gray-400 mb-6">
                Ajoutez des membres du protocole pour gérer le service
              </p>
              <Button onClick={() => setShowForm(true)}>
                <FaPlus className="mr-2" />
                Ajouter un membre
              </Button>
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            {members.map((member) => (
              <Card key={member.id} className="hover:shadow-xl hover:shadow-purple-500/20 transition-all duration-300 bg-gray-800/80 backdrop-blur-md border border-gray-700/50">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white mb-1">
                      {member.name}
                    </h3>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <FaKey className="text-gray-400" />
                        <span className="text-sm font-mono text-gray-600">
                          {member.code}
                        </span>
                      </div>
                      <button
                        onClick={() => handleCopyLink(member.code)}
                        className="text-primary-600 hover:text-primary-900 text-sm flex items-center gap-1"
                      >
                        <FaCopy />
                        Copier le lien
                      </button>
                      <button
                        onClick={() => handleOpenWhatsAppModal(member)}
                        className="text-green-600 hover:text-green-900 text-sm flex items-center gap-1"
                        title="Envoyer le lien par WhatsApp"
                      >
                        <FaWhatsapp />
                        WhatsApp
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Lien: {window.location.origin}/protocol/access/{member.code}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(member)}
                    >
                      <FaEdit />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(member.id)}
                    >
                      <FaTrash />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Modal WhatsApp */}
        <AnimatePresence>
          {showWhatsAppModal && selectedMemberForWhatsApp && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
                onClick={() => {
                  setShowWhatsAppModal(false)
                  setSelectedMemberForWhatsApp(null)
                  setPhoneInput('')
                }}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-white rounded-lg p-6 max-w-md w-full"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-gray-900">
                      Envoyer par WhatsApp
                    </h2>
                    <button
                      onClick={() => {
                        setShowWhatsAppModal(false)
                        setSelectedMemberForWhatsApp(null)
                        setPhoneInput('')
                      }}
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <FaTimes className="text-xl" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-2">
                        Envoyer le lien d'accès à <span className="font-semibold">{selectedMemberForWhatsApp.name}</span>
                      </p>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Numéro de téléphone
                      </label>
                      <Input
                        name="phone"
                        type="tel"
                        placeholder="33612345678 ou +33612345678"
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value)}
                        className="w-full"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Format: 33612345678 ou +33612345678 (sans espaces)
                      </p>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setShowWhatsAppModal(false)
                          setSelectedMemberForWhatsApp(null)
                          setPhoneInput('')
                        }}
                        className="flex-1"
                      >
                        Annuler
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        onClick={handleSendWhatsApp}
                        className="flex-1"
                      >
                        <FaWhatsapp className="mr-2" />
                        Envoyer
                      </Button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  )
}

export default ProtocolMembersPage
