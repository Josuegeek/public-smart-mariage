/**
 * Normalise une URL pour s'assurer qu'elle est cliquable dans WhatsApp
 * @param {string} url - URL à normaliser
 * @returns {string} URL normalisée
 */
export const normalizeUrl = (url) => {
  let normalized = url.trim()
  
  // S'assurer que l'URL commence par http:// ou https://
  if (!normalized.startsWith('http://') && !normalized.startsWith('https://')) {
    normalized = `https://${normalized}`
  }
  
  // Retirer les espaces et caractères spéciaux à la fin
  normalized = normalized.replace(/\s+$/, '')
  
  return normalized
}

/**
 * Génère un lien WhatsApp avec un message pré-rempli
 * @param {string} phone - Numéro de téléphone (format: 33612345678)
 * @param {string} message - Message à pré-remplir
 * @returns {string} Lien WhatsApp
 */
export const generateWhatsAppLink = (phone, message) => {
  // Nettoyer le numéro de téléphone (enlever espaces, tirets, etc.)
  const cleanPhone = phone.replace(/\D/g, '')
  
  // Encoder le message pour l'URL
  // Utiliser encodeURIComponent pour encoder correctement les caractères spéciaux
  const encodedMessage = encodeURIComponent(message)
  
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`
}

/**
 * Génère un message d'invitation par défaut ou personnalisé
 * @param {string} guestName - Nom de l'invité
 * @param {string} invitationUrl - URL de l'invitation
 * @param {string} eventTitle - Titre de l'événement
 * @param {string} customMessage - Message personnalisé de l'événement (optionnel)
 * @returns {string} Message formaté
 */
export const generateInvitationMessage = (guestName, invitationUrl, eventTitle = '', customMessage = '') => {
  // Normaliser l'URL pour qu'elle soit cliquable
  const formattedUrl = normalizeUrl(invitationUrl)
  
  // Si un message personnalisé est fourni, l'utiliser et remplacer les placeholders
  if (customMessage && customMessage.trim()) {
    let message = customMessage
    // Remplacer {guest} par le nom de l'invité
    message = message.replace(/{guest}/g, guestName)
    // Remplacer {link} par l'URL formatée
    message = message.replace(/{link}/g, formattedUrl)
    // Remplacer aussi {url} au cas où
    message = message.replace(/{url}/g, formattedUrl)
    return message
  }
  
  // Sinon, utiliser le message par défaut
  // Formatage optimisé pour que WhatsApp détecte le lien comme cliquable
  return `Bonjour ${guestName}${eventTitle ? `,\n\nVous êtes invité(e) à ${eventTitle}` : ''}.\n\nCliquez sur ce lien pour accéder à votre invitation :\n\n${formattedUrl}\n\nAu plaisir de vous voir !`
}

/**
 * Ouvre WhatsApp avec le message pré-rempli via wa.me
 * @param {string} phone - Numéro de téléphone
 * @param {string} message - Message à pré-remplir
 */
export const openWhatsApp = (phone, message) => {
  const link = generateWhatsAppLink(phone, message)
  window.open(link, '_blank')
}

/**
 * Envoie un message WhatsApp via wa.me avec texte
 * @param {string} phone - Numéro de téléphone
 * @param {string} message - Message texte
 * @returns {Promise<Object>} Résultat de l'ouverture
 */
export const sendWhatsAppTextMessage = async (phone, message) => {
  try {
    const link = generateWhatsAppLink(phone, message)
    window.open(link, '_blank')
    return { success: true, message: 'WhatsApp ouvert avec le message' }
  } catch (error) {
    console.error('Erreur lors de l\'ouverture de WhatsApp:', error)
    throw error
  }
}

/**
 * Envoie un message WhatsApp via wa.me avec image (texte seulement)
 * @param {string} phone - Numéro de téléphone
 * @param {string} message - Message texte
 * @param {string} imageUrl - URL publique de l'image (non utilisée avec wa.me)
 * @returns {Promise<Object>} Résultat de l'ouverture
 */
export const sendWhatsAppMessageWithImage = async (phone, message, imageUrl) => {
  try {
    // Avec wa.me, on ne peut pas inclure d'image directement
    // On ajoute juste l'URL de l'image dans le message
    const messageWithImage = imageUrl ? `${message}\n\nImage: ${imageUrl}` : message
    const link = generateWhatsAppLink(phone, messageWithImage)
    window.open(link, '_blank')
    return { success: true, message: 'WhatsApp ouvert avec le message et image' }
  } catch (error) {
    console.error('Erreur lors de l\'ouverture de WhatsApp avec image:', error)
    throw error
  }
}

/**
 * Envoie une invitation WhatsApp via wa.me (sans API)
 * @param {string} phone - Numéro de téléphone
 * @param {string} guestName - Nom de l'invité
 * @param {string} invitationUrl - URL de l'invitation
 * @param {string} eventTitle - Titre de l'événement
 * @param {string} customMessage - Message personnalisé (optionnel)
 * @param {string} coverImageUrl - URL de l'image de couverture
 * @param {string|number} invitationId - ID de l'invitation (pour nommer le fichier de manière unique)
 * @returns {Promise<Object>} Résultat de l'ouverture
 */
export const sendInvitationWithCoverAndQRCode = async (
  phone,
  guestName,
  invitationUrl,
  eventTitle = '',
  customMessage = '',
  coverImageUrl,
  invitationId
) => {
  try {
    // Générer le message
    const message = generateInvitationMessage(guestName, invitationUrl, eventTitle, customMessage)
    
    let finalMessage = message
    
    // Si une image de couverture existe, on l'ajoute au message
    if (coverImageUrl) {
      finalMessage = `${message}\n\nImage de l'invitation: ${coverImageUrl}`
    }
    
    // Ouvrir WhatsApp avec le message
    const link = generateWhatsAppLink(phone, finalMessage)
    window.open(link, '_blank')
    
    return { success: true, message: 'WhatsApp ouvert avec l\'invitation' }
  } catch (error) {
    console.error('Erreur lors de l\'envoi de l\'invitation WhatsApp:', error)
    throw error
  }
}

/**
 * Lance le processus d'envoi de message WhatsApp
 * @param {string} phone - Numéro de téléphone
 * @param {string} message - Message à envoyer
 * @param {string} imageUrl - URL de l'image (optionnel)
 */
export const sendWhatsAppMessage = async (phone, message, imageUrl = null) => {
  try {
    if (imageUrl) {
      return await sendWhatsAppMessageWithImage(phone, message, imageUrl)
    } else {
      return await sendWhatsAppTextMessage(phone, message)
    }
  } catch (error) {
    console.error('Erreur lors de l\'envoi WhatsApp:', error)
    throw error
  }
}

/**
 * Génère un message d'accès pour les membres de protocole/sécurité
 * @param {string} memberName - Nom du membre
 * @param {string} accessUrl - URL d'accès
 * @param {string} accessType - Type d'accès ('protocole' ou 'sécurité')
 * @param {string} eventTitle - Titre de l'événement
 * @returns {string} Message formaté
 */
export const generateMemberAccessMessage = (memberName, accessUrl, accessType, eventTitle = '') => {
  const typeLabel = accessType === 'protocole' ? 'protocole' : 'sécurité'
  
  // Normaliser l'URL pour qu'elle soit cliquable
  const formattedUrl = normalizeUrl(accessUrl)
  
  // Formatage optimisé pour que WhatsApp détecte le lien comme cliquable
  // WhatsApp détecte mieux les URLs qui sont :
  // - Sur une ligne séparée (lignes vides avant et après)
  // - Sans caractères spéciaux juste avant/après
  // - Avec le protocole https://
  // - Sans espaces autour
  return `Bonjour ${memberName}${eventTitle ? `,\n\nVous avez été ajouté(e) comme membre de ${typeLabel} pour l'événement "${eventTitle}"` : `,\n\nVous avez été ajouté(e) comme membre de ${typeLabel}`}.\n\nCliquez sur ce lien pour accéder à votre espace ${typeLabel} :\n\n${formattedUrl}\n\nMerci pour votre collaboration !`
}
