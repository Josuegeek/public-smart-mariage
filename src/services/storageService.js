import { supabase } from '../lib/supabase'
import { STORAGE_BUCKETS, ACCEPTED_IMAGE_TYPES, MAX_IMAGE_SIZE } from '../utils/constants'

/**
 * Upload une image vers Supabase Storage
 * @param {File} file - Le fichier image à uploader
 * @param {string} bucket - Le nom du bucket (par défaut: invitations-images)
 * @param {string} folder - Le dossier dans le bucket (optionnel)
 * @param {boolean} upsert - Si true, écrase le fichier s'il existe déjà (défaut: false)
 * @param {string} customFileName - Nom de fichier personnalisé (optionnel)
 * @returns {Promise<string>} L'URL publique de l'image
 */
export const uploadImage = async (file, bucket = STORAGE_BUCKETS.INVITATIONS_IMAGES, folder = '', upsert = false, customFileName = null) => {
  // Validation du type de fichier
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
    throw new Error('Type de fichier non supporté. Utilisez JPEG, PNG ou WebP.')
  }

  // Validation de la taille
  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error(`Fichier trop volumineux. Taille maximale: ${MAX_IMAGE_SIZE / 1024 / 1024}MB`)
  }

  // Utiliser un nom de fichier personnalisé ou générer un nom unique
  const fileExt = file.name.split('.').pop()
  const fileName = customFileName || `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`
  const filePath = folder ? `${folder}/${fileName}` : fileName

  // Si upsert est activé, supprimer d'abord le fichier existant s'il existe
  // (car Supabase Storage RLS peut bloquer l'écrasement direct)
  if (upsert) {
    try {
      const { error: deleteError } = await supabase.storage
        .from(bucket)
        .remove([filePath])
      
      // Ignorer l'erreur si le fichier n'existe pas
      if (deleteError && !deleteError.message.includes('not found')) {
        console.warn('Erreur lors de la suppression du fichier existant:', deleteError.message)
      }
    } catch (err) {
      // Ignorer les erreurs de suppression
      console.warn('Erreur lors de la tentative de suppression:', err)
    }
  }

  // Upload vers Supabase Storage
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false, // Toujours false car on a supprimé avant si nécessaire
    })

  if (error) {
    throw new Error(`Erreur lors de l'upload: ${error.message}`)
  }

  // Récupérer l'URL publique
  const { data: { publicUrl } } = supabase.storage
    .from(bucket)
    .getPublicUrl(data.path)

  return publicUrl
}

/**
 * Supprime une image de Supabase Storage
 * @param {string} filePath - Le chemin du fichier dans le bucket
 * @param {string} bucket - Le nom du bucket
 * @returns {Promise<void>}
 */
export const deleteImage = async (filePath, bucket = STORAGE_BUCKETS.INVITATIONS_IMAGES) => {
  const { error } = await supabase.storage
    .from(bucket)
    .remove([filePath])

  if (error) {
    throw new Error(`Erreur lors de la suppression: ${error.message}`)
  }
}

/**
 * Extrait le chemin du fichier depuis une URL Supabase Storage
 * @param {string} url - L'URL complète de l'image
 * @returns {string} Le chemin du fichier
 */
export const extractFilePathFromUrl = (url) => {
  try {
    const urlObj = new URL(url)
    const pathParts = urlObj.pathname.split('/')
    const bucketIndex = pathParts.findIndex(part => part === 'object')
    if (bucketIndex !== -1 && bucketIndex + 2 < pathParts.length) {
      return pathParts.slice(bucketIndex + 2).join('/')
    }
    return null
  } catch (error) {
    console.error('Erreur lors de l\'extraction du chemin:', error)
    return null
  }
}
