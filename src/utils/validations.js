import { z } from 'zod'

/**
 * Schéma de validation pour la création d'un événement
 */
export const eventSchema = z.object({
  title: z.string().min(3, 'Le titre doit contenir au moins 3 caractères'),
  groom_name: z.string().min(2, 'Le nom du marié est requis'),
  bride_name: z.string().min(2, 'Le nom de la mariée est requis'),
  event_date: z.string().min(1, 'La date est requise'),
  start_time: z.string().optional(),
  end_time: z.string().optional(),
  location: z.string().min(3, 'Le lieu est requis'),
  program: z.string().optional(),
  welcome_message: z.string().optional(),
  whatsapp_message: z.string().optional(),
  room_address: z.string().optional(),
  status: z.enum(['draft', 'published', 'completed', 'cancelled']).default('draft'),
})

/**
 * Schéma de validation pour la création d'un invité
 */
export const guestSchema = z.object({
  full_name: z.string().min(2, 'Le nom complet est requis'),
  phone: z.string().regex(/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/, 'Numéro de téléphone invalide').optional().or(z.literal('')),
  table_id: z.string().uuid().optional().nullable().or(z.literal('')),
  event_id: z.string().uuid('ID événement invalide'),
})

/**
 * Schéma de validation pour l'authentification
 */
export const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
})

export const signupSchema = z.object({
  email: z.string().email('Email invalide'),
  phone: z.string().regex(/^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/, 'Numéro de téléphone invalide').min(8, 'Le numéro de téléphone doit contenir au moins 8 chiffres'),
  password: z.string().min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
  confirmPassword: z.string(),
  name: z.string().min(2, 'Le nom est requis'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Les mots de passe ne correspondent pas',
  path: ['confirmPassword'],
})
