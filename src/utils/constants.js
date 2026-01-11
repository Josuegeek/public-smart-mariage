// Buckets Supabase Storage
export const STORAGE_BUCKETS = {
  INVITATIONS_IMAGES: 'invitations-images',
  EVENTS_IMAGES: 'events-images',
  LANDING_ASSETS: 'landing-assets',
}

// Rôles utilisateurs
export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ORGANIZER: 'organizer',
  PROTOCOL: 'protocol',
  SECURITY: 'security',
}

// Statuts événements
export const EVENT_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
}

// Actions sécurité
export const SECURITY_ACTIONS = {
  ENTRY: 'entry',
  EXIT: 'exit',
}

// Formats d'image acceptés
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024 // 5MB
