import { supabase } from '../lib/supabase'

/**
 * Service de gestion des événements
 */
export const eventsService = {
  /**
   * Récupère tous les événements d'un organisateur
   */
  getEvents: async (organizerId = null) => {
    let query = supabase
      .from('events')
      .select('*')
      .order('created_at', { ascending: false })

    if (organizerId) {
      query = query.eq('organizer_id', organizerId)
    }

    const { data, error } = await query
    if (error) throw error
    return data
  },

  /**
   * Récupère un événement par son ID
   */
  getEventById: async (eventId) => {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('id', eventId)
      .single()

    if (error) throw error
    return data
  },

  /**
   * Crée un nouvel événement
   */
  createEvent: async (eventData) => {
    const { data, error } = await supabase
      .from('events')
      .insert([eventData])
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Met à jour un événement
   */
  updateEvent: async (eventId, eventData) => {
    const { data, error } = await supabase
      .from('events')
      .update(eventData)
      .eq('id', eventId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Supprime un événement
   */
  deleteEvent: async (eventId) => {
    const { error } = await supabase
      .from('events')
      .delete()
      .eq('id', eventId)

    if (error) throw error
  },
}
