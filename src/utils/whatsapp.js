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
 * Génère un message d'invitation par défaut
 * @param {string} guestName - Nom de l'invité
 * @param {string} invitationUrl - URL de l'invitation
 * @param {string} eventTitle - Titre de l'événement
 * @returns {string} Message formaté
 */
export const generateInvitationMessage = (guestName, invitationUrl, eventTitle = '') => {
  // Normaliser l'URL pour qu'elle soit cliquable
  const formattedUrl = normalizeUrl(invitationUrl)
  
  // Formatage optimisé pour que WhatsApp détecte le lien comme cliquable
  return `Bonjour ${guestName}${eventTitle ? `,\n\nVous êtes invité(e) à ${eventTitle}` : ''}.\n\nCliquez sur ce lien pour accéder à votre invitation :\n\n${formattedUrl}\n\nAu plaisir de vous voir !`
}

/**
 * Ouvre WhatsApp avec le message pré-rempli
 * @param {string} phone - Numéro de téléphone
 * @param {string} message - Message à pré-remplir
 */
export const openWhatsApp = (phone, message) => {
  const link = generateWhatsAppLink(phone, message)
  window.open(link, '_blank')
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
