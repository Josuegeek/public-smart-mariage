/**
 * Utilitaire pour envoyer des messages via l'API WhatsApp Business
 * 
 * Configuration requise dans les variables d'environnement:
 * - VITE_WHATSAPP_API_URL: URL de l'API WhatsApp Business
 * - VITE_WHATSAPP_API_TOKEN: Token d'accès à l'API
 * - VITE_WHATSAPP_PHONE_NUMBER_ID: ID du numéro de téléphone Business
 */

/**
 * Nettoie un numéro de téléphone pour l'API WhatsApp
 * @param {string} phone - Numéro de téléphone
 * @returns {string} Numéro nettoyé (format international sans +)
 */
export const cleanPhoneNumber = (phone) => {
  if (!phone) return ''
  // Enlever tous les caractères non numériques sauf le + au début
  let cleaned = phone.replace(/[^\d+]/g, '')
  // Si commence par +, l'enlever
  if (cleaned.startsWith('+')) {
    cleaned = cleaned.substring(1)
  }
  return cleaned
}

/**
 * Envoie un message texte via l'API WhatsApp Business
 * @param {string} phoneNumber - Numéro de téléphone du destinataire (format international)
 * @param {string} message - Message à envoyer
 * @returns {Promise<Object>} Réponse de l'API
 */
export const sendWhatsAppTextMessage = async (phoneNumber, message) => {
  const apiUrl = import.meta.env.VITE_WHATSAPP_API_URL
  const apiToken = import.meta.env.VITE_WHATSAPP_API_TOKEN
  const phoneNumberId = import.meta.env.VITE_WHATSAPP_PHONE_NUMBER_ID

  if (!apiUrl || !apiToken || !phoneNumberId) {
    throw new Error('Configuration WhatsApp API manquante. Vérifiez les variables d\'environnement.')
  }

  const cleanedPhone = cleanPhoneNumber(phoneNumber)
  if (!cleanedPhone) {
    throw new Error('Numéro de téléphone invalide')
  }

  try {
    const response = await fetch(`${apiUrl}/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: cleanedPhone,
        type: 'text',
        text: {
          body: message,
        },
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error?.message || `Erreur API WhatsApp: ${response.status} ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Erreur lors de l\'envoi du message WhatsApp:', error)
    throw error
  }
}

/**
 * Envoie un message avec image via l'API WhatsApp Business
 * L'image doit être hébergée sur un serveur accessible publiquement (ex: Supabase Storage)
 * @param {string} phoneNumber - Numéro de téléphone du destinataire (format international)
 * @param {string} message - Message texte à envoyer (caption)
 * @param {string} imageUrl - URL publique de l'image (doit être accessible via HTTPS)
 * @returns {Promise<Object>} Réponse de l'API
 */
export const sendWhatsAppMessageWithImage = async (phoneNumber, message, imageUrl) => {
  const apiUrl = import.meta.env.VITE_WHATSAPP_API_URL
  const apiToken = import.meta.env.VITE_WHATSAPP_API_TOKEN
  const phoneNumberId = import.meta.env.VITE_WHATSAPP_PHONE_NUMBER_ID

  if (!apiUrl || !apiToken || !phoneNumberId) {
    throw new Error('Configuration WhatsApp API manquante. Vérifiez les variables d\'environnement.')
  }

  const cleanedPhone = cleanPhoneNumber(phoneNumber)
  if (!cleanedPhone) {
    throw new Error('Numéro de téléphone invalide')
  }

  if (!imageUrl) {
    throw new Error('URL de l\'image requise')
  }

  try {
    // Envoi du message avec l'image via URL publique
    const response = await fetch(`${apiUrl}/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: cleanedPhone,
        type: 'image',
        image: {
          link: imageUrl, // URL publique de l'image hébergée sur Supabase
          caption: message || '',
        },
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error?.message || `Erreur API WhatsApp: ${response.status} ${response.statusText}`)
    }
    console.log("response", response, "imageUrl", imageUrl, "phoneNumber", phoneNumber, "cleanedPhone", cleanedPhone)
    return await response.json()
  } catch (error) {
    console.error('Erreur lors de l\'envoi du message WhatsApp avec image:', error)
    throw error
  }
}
