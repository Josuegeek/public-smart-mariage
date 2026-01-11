import { supabase } from '../lib/supabase'

/**
 * Service de gestion des organisateurs
 */
export const organizersService = {
  /**
   * Récupère un organisateur par son ID
   */
  getOrganizerById: async (organizerId) => {
    const { data, error } = await supabase
      .from('organizers')
      .select('*')
      .eq('id', organizerId)
      .single()

    if (error) throw error
    return data
  },

  /**
   * Met à jour un organisateur
   */
  updateOrganizer: async (organizerId, organizerData) => {
    const { data, error } = await supabase
      .from('organizers')
      .update(organizerData)
      .eq('id', organizerId)
      .select()
      .single()

    if (error) throw error
    return data
  },
}
