import { supabase } from '../lib/supabase'

// Génération d'UUID pour le navigateur
const generateUUID = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  // Fallback pour les navigateurs plus anciens
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

/**
 * Service de gestion des invitations
 */
export const invitationsService = {
  /**
   * Génère un token unique pour une invitation
   */
  generateToken: () => {
    return generateUUID()
  },

  /**
   * Crée une invitation pour un invité
   */
  createInvitation: async (guestId, token = null) => {
    const invitationToken = token || invitationsService.generateToken()
    
    const { data, error } = await supabase
      .from('invitations')
      .insert([{
        guest_id: guestId,
        token: invitationToken,
        is_valid: true,
      }])
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Récupère une invitation par son token (accès public)
   */
  getInvitationByToken: async (token) => {
    if (!token) {
      throw new Error('Token manquant')
    }

    // Utiliser le client Supabase anonyme pour l'accès public
    // Récupérer l'invitation avec toutes les relations nécessaires
    const { data: invitation, error: invitationError } = await supabase
      .from('invitations')
      .select('*')
      .eq('token', token)
      .eq('is_valid', true)
      .single()

    if (invitationError) {
      console.error('Error fetching invitation:', invitationError)
      throw invitationError
    }
    
    if (!invitation) {
      throw new Error('Invitation non trouvée ou invalide')
    }

    // Récupérer l'invité
    const { data: guest, error: guestError } = await supabase
      .from('guests')
      .select('*')
      .eq('id', invitation.guest_id)
      .single()

    if (guestError) {
      console.error('Error fetching guest:', guestError)
      throw guestError
    }

    if (!guest) {
      throw new Error('Invité non trouvé')
    }

    // Récupérer la table
    let table = null
    if (guest.table_id) {
      const { data: tableData, error: tableError } = await supabase
        .from('tables_event')
        .select('*')
        .eq('id', guest.table_id)
        .single()
      
      if (!tableError && tableData) {
        table = tableData
      }
    }

    // Récupérer l'événement
    let event = null
    if (guest.event_id) {
      const { data: eventData, error: eventError } = await supabase
        .from('events')
        .select('*')
        .eq('id', guest.event_id)
        .single()
      
      if (eventError) {
        console.error('Error fetching event:', eventError)
        throw eventError
      }
      
      if (!eventData) {
        throw new Error('Événement non trouvé')
      }
      
      event = eventData
    }

    return {
      ...invitation,
      guest: {
        ...guest,
        table,
        event,
      },
    }
  },

  /**
   * Valide une entrée (marque l'heure d'entrée)
   */
  validateEntry: async (invitationId) => {
    const { data, error } = await supabase
      .from('invitations')
      .update({ entry_time: new Date().toISOString() })
      .eq('id', invitationId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Valide une sortie (marque l'heure de sortie)
   */
  validateExit: async (invitationId) => {
    const { data, error } = await supabase
      .from('invitations')
      .update({ exit_time: new Date().toISOString() })
      .eq('id', invitationId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Désactive une invitation
   */
  deactivateInvitation: async (invitationId) => {
    const { data, error } = await supabase
      .from('invitations')
      .update({ is_valid: false })
      .eq('id', invitationId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Réactive une invitation
   */
  activateInvitation: async (invitationId) => {
    const { data, error } = await supabase
      .from('invitations')
      .update({ is_valid: true })
      .eq('id', invitationId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Régénère un token pour une invitation
   */
  regenerateToken: async (invitationId) => {
    const newToken = invitationsService.generateToken()
    const { data, error } = await supabase
      .from('invitations')
      .update({ token: newToken })
      .eq('id', invitationId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Récupère toutes les invitations d'un événement
   */
  getInvitationsByEvent: async (eventId) => {
    // Récupérer tous les invités de l'événement
    const { data: guests, error: guestsError } = await supabase
      .from('guests')
      .select('*')
      .eq('event_id', eventId)

    if (guestsError) throw guestsError

    const guestIds = (guests || []).map(g => g.id)

    if (guestIds.length === 0) {
      return []
    }

    // Récupérer toutes les invitations
    const { data: invitations, error: invitationsError } = await supabase
      .from('invitations')
      .select('*')
      .in('guest_id', guestIds)
      .order('created_at', { ascending: false })

    if (invitationsError) throw invitationsError

    // Combiner avec les données des invités
    const invitationsWithGuests = (invitations || []).map(inv => {
      const guest = guests.find(g => g.id === inv.guest_id)
      return {
        ...inv,
        guest,
      }
    })

    return invitationsWithGuests
  },
}
