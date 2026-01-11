import { useState } from 'react'
import { uploadImage, deleteImage } from '../services/storageService'

/**
 * Hook personnalisé pour gérer l'upload d'images
 */
export const useStorage = () => {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState(null)

  const upload = async (file, bucket, folder = '') => {
    setUploading(true)
    setError(null)
    try {
      const url = await uploadImage(file, bucket, folder)
      return url
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setUploading(false)
    }
  }

  const remove = async (filePath, bucket) => {
    setUploading(true)
    setError(null)
    try {
      await deleteImage(filePath, bucket)
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setUploading(false)
    }
  }

  return {
    upload,
    remove,
    uploading,
    error,
  }
}
