import { supabase } from '../lib/supabase'

/**
 * Service de gestion des invités
 */
export const guestsService = {
  /**
   * Récupère tous les invités d'un événement
   */
  getGuestsByEvent: async (eventId) => {
    const { data: guests, error } = await supabase
      .from('guests')
      .select('*')
      .eq('event_id', eventId)
      .order('created_at', { ascending: false })

    if (error) throw error

    // Récupérer les tables et invitations séparément
    const guestsWithRelations = await Promise.all(
      (guests || []).map(async (guest) => {
        let table = null
        let invitations = []

        if (guest.table_id) {
          const { data: tableData } = await supabase
            .from('tables_event')
            .select('*')
            .eq('id', guest.table_id)
            .single()
          table = tableData
        }

        const { data: invitationsData } = await supabase
          .from('invitations')
          .select('*')
          .eq('guest_id', guest.id)
          .eq('is_valid', true)
        invitations = invitationsData || []

        return {
          ...guest,
          table,
          invitation: invitations,
        }
      })
    )

    return guestsWithRelations
  },

  /**
   * Récupère un invité par son ID
   */
  getGuestById: async (guestId) => {
    const { data: guest, error } = await supabase
      .from('guests')
      .select('*')
      .eq('id', guestId)
      .single()

    if (error) throw error

    // Récupérer les relations séparément
    let table = null
    let invitations = []
    let event = null

    if (guest.table_id) {
      const { data: tableData } = await supabase
        .from('tables_event')
        .select('*')
        .eq('id', guest.table_id)
        .single()
      table = tableData
    }

    const { data: invitationsData } = await supabase
      .from('invitations')
      .select('*')
      .eq('guest_id', guest.id)
      .eq('is_valid', true)
    invitations = invitationsData || []

    if (guest.event_id) {
      const { data: eventData } = await supabase
        .from('events')
        .select('*')
        .eq('id', guest.event_id)
        .single()
      event = eventData
    }

    return {
      ...guest,
      table,
      invitation: invitations,
      event,
    }
  },

  /**
   * Crée un nouvel invité
   */
  createGuest: async (guestData) => {
    const { data, error } = await supabase
      .from('guests')
      .insert([guestData])
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Met à jour un invité
   */
  updateGuest: async (guestId, guestData) => {
    const { data, error } = await supabase
      .from('guests')
      .update(guestData)
      .eq('id', guestId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Supprime un invité
   */
  deleteGuest: async (guestId) => {
    const { error } = await supabase
      .from('guests')
      .delete()
      .eq('id', guestId)

    if (error) throw error
  },

  /**
   * Marque un invité comme entré
   */
  markGuestEntered: async (guestId) => {
    const { data, error } = await supabase
      .from('guests')
      .update({ has_entered: true })
      .eq('id', guestId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Confirme la présence d'un invité
   */
  confirmGuest: async (guestId) => {
    const { data, error } = await supabase
      .from('guests')
      .update({ confirmed: true })
      .eq('id', guestId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Annule la confirmation d'un invité
   */
  unconfirmGuest: async (guestId) => {
    const { data, error } = await supabase
      .from('guests')
      .update({ confirmed: false })
      .eq('id', guestId)
      .select()
      .single()

    if (error) throw error
    return data
  },
}
