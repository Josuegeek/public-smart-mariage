import { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Loading from '../../components/common/Loading'
import { organizersService } from '../../services/organizersService'
import { uploadImage, deleteImage, extractFilePathFromUrl } from '../../services/storageService'
import { STORAGE_BUCKETS } from '../../utils/constants'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { FaUser, FaEnvelope, FaPhone, FaUpload, FaImage, FaTimes, FaSave, FaCheckCircle } from 'react-icons/fa'

const profileSchema = z.object({
  name: z.string().min(1, 'Le nom est requis').min(2, 'Le nom doit contenir au moins 2 caractères'),
  email: z.string().email('Email invalide').optional().or(z.literal('')),
  phone: z.string().optional().or(z.literal('')),
})

function ProfilePage() {
  const { userRole, user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [organizer, setOrganizer] = useState(null)

  const [profileImage, setProfileImage] = useState(null)
  const [profileImagePreview, setProfileImagePreview] = useState(null)
  const [uploadingImage, setUploadingImage] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    reset,
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
    },
  })

  useEffect(() => {
    const fetchOrganizer = async () => {
      // Vérifier si on a un organizer_id ou un organizer
      const organizerId = userRole?.organizer_id || userRole?.organizer?.id
      
      if (!organizerId) {
        console.log('No organizer_id found. userRole:', userRole)
        setLoading(false)
        return
      }

      // Si on a déjà les données de l'organisateur dans userRole, les utiliser
      if (userRole?.organizer && userRole.organizer.id === organizerId) {
        const data = userRole.organizer
        setOrganizer(data)
        reset({
          name: data.name || '',
          email: data.email || user?.email || '',
          phone: data.phone || '',
        })
        if (data.profile_image) {
          setProfileImagePreview(data.profile_image)
        }
        setLoading(false)
        return
      }

      // Sinon, récupérer depuis l'API
      try {
        const data = await organizersService.getOrganizerById(organizerId)
        console.log('Organizer data fetched:', data)
        setOrganizer(data)
        reset({
          name: data.name || '',
          email: data.email || user?.email || '',
          phone: data.phone || '',
        })
        if (data.profile_image) {
          setProfileImagePreview(data.profile_image)
        }
      } catch (err) {
        console.error('Error fetching organizer:', err)
        setError(`Erreur lors du chargement du profil: ${err.message}`)
      } finally {
        setLoading(false)
      }
    }

    if (userRole) {
      fetchOrganizer()
    } else {
      setLoading(false)
    }
  }, [userRole, user, reset])

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      // Validation du type
      if (!file.type.startsWith('image/')) {
        setError('Veuillez sélectionner une image')
        return
      }

      // Validation de la taille (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        setError('L\'image est trop volumineuse (max 5MB)')
        return
      }

      setProfileImage(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setProfileImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
      setError(null)
    }
  }

  const removeImage = async () => {
    if (organizer?.profile_image) {
      try {
        const filePath = extractFilePathFromUrl(organizer.profile_image)
        if (filePath) {
          await deleteImage(filePath, STORAGE_BUCKETS.INVITATIONS_IMAGES)
        }
      } catch (err) {
        console.error('Error deleting old image:', err)
        // On continue même si la suppression échoue
      }
    }
    setProfileImage(null)
    setProfileImagePreview(null)
  }

  const onSubmit = async (data) => {
    const organizerId = userRole?.organizer_id || userRole?.organizer?.id || organizer?.id
    
    if (!organizerId) {
      setError('Organisateur non trouvé')
      return
    }

    setSaving(true)
    setError(null)
    setSuccess(false)

    try {
      let profileImageUrl = organizer?.profile_image || null

      // Upload de la nouvelle image si nécessaire
      if (profileImage) {
        setUploadingImage(true)
        try {
          // Supprimer l'ancienne image si elle existe
          if (organizer?.profile_image) {
            const oldFilePath = extractFilePathFromUrl(organizer.profile_image)
            if (oldFilePath) {
              try {
                await deleteImage(oldFilePath, STORAGE_BUCKETS.INVITATIONS_IMAGES)
              } catch (err) {
                console.error('Error deleting old image:', err)
                // On continue même si la suppression échoue
              }
            }
          }

          // Uploader la nouvelle image
          profileImageUrl = await uploadImage(
            profileImage,
            STORAGE_BUCKETS.INVITATIONS_IMAGES,
            'profiles'
          )
        } catch (err) {
          console.error('Error uploading image:', err)
          throw new Error(`Erreur lors de l'upload de l'image: ${err.message}`)
        } finally {
          setUploadingImage(false)
        }
      }

      // Mettre à jour l'organisateur
      const updateData = {
        name: data.name.trim(),
        email: data.email?.trim() || null,
        phone: data.phone?.trim() || null,
        profile_image: profileImageUrl,
      }

      const updatedOrganizer = await organizersService.updateOrganizer(
        organizerId,
        updateData
      )

      setOrganizer(updatedOrganizer)
      setProfileImage(null)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      console.error('Error updating profile:', err)
      setError(err.message || 'Erreur lors de la mise à jour du profil')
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

  const organizerId = userRole?.organizer_id || userRole?.organizer?.id
  
  if (!organizerId && !loading) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-red-600 mb-2">Organisateur non trouvé</p>
          <p className="text-sm text-gray-600">
            {userRole ? 'Votre compte n\'est pas associé à un organisateur.' : 'Chargement...'}
          </p>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6 py-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mon Profil</h1>
          <p className="text-gray-600 mt-1">Gérez vos informations personnelles</p>
        </div>

        {/* Messages */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-red-50 border border-red-200 rounded-lg"
          >
            <p className="text-red-600 text-sm">{error}</p>
          </motion.div>
        )}

        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2"
          >
            <FaCheckCircle className="text-green-600" />
            <p className="text-green-600 text-sm">Profil mis à jour avec succès</p>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Colonne principale */}
          <div className="lg:col-span-2">
            <Card>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Nom */}
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                    <FaUser className="inline mr-2" />
                    Nom <span className="text-red-500">*</span>
                  </label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Votre nom complet"
                    {...register('name')}
                    error={errors.name?.message}
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                    <FaEnvelope className="inline mr-2" />
                    Email
                  </label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="votre@email.com"
                    {...register('email')}
                    error={errors.email?.message}
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                  )}
                  <p className="mt-1 text-sm text-gray-500">
                    L'email de connexion est géré par Supabase Auth
                  </p>
                </div>

                {/* Téléphone */}
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-2">
                    <FaPhone className="inline mr-2" />
                    Téléphone
                  </label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+33 6 12 34 56 78"
                    {...register('phone')}
                    error={errors.phone?.message}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t">
                  <Button type="submit" variant="primary" disabled={saving || uploadingImage}>
                    <FaSave className="mr-2" />
                    {saving || uploadingImage ? 'Enregistrement...' : 'Enregistrer'}
                  </Button>
                </div>
              </form>
            </Card>
          </div>

          {/* Sidebar - Photo de profil */}
          <div>
            <Card>
              <h2 className="text-xl font-bold text-gray-900 mb-4">Photo de profil</h2>
              
              {/* Prévisualisation */}
              <div className="mb-4">
                {profileImagePreview ? (
                  <div className="relative">
                    <img
                      src={profileImagePreview}
                      alt="Photo de profil"
                      className="w-full h-64 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                    >
                      <FaTimes />
                    </button>
                  </div>
                ) : (
                  <div className="w-full h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                    <FaUser className="text-6xl text-gray-400" />
                  </div>
                )}
              </div>

              {/* Upload */}
              <div>
                <input
                  id="profile-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  disabled={uploadingImage}
                />
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  disabled={uploadingImage}
                  onClick={() => {
                    const input = document.getElementById('profile-image')
                    if (input) {
                      input.click()
                    }
                  }}
                >
                  <FaUpload className="mr-2" />
                  {uploadingImage ? 'Upload en cours...' : profileImagePreview ? 'Changer la photo' : 'Ajouter une photo'}
                </Button>
                <p className="mt-2 text-xs text-gray-500 text-center">
                  JPEG, PNG ou WebP (max 5MB)
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default ProfilePage
