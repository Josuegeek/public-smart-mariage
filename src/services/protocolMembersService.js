import { supabase } from '../lib/supabase'

/**
 * Service de gestion des membres de protocole
 */
export const protocolMembersService = {
  /**
   * Récupère tous les membres de protocole d'un événement
   */
  getMembersByEvent: async (eventId) => {
    const { data, error } = await supabase
      .from('protocol_members')
      .select('*')
      .eq('event_id', eventId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  },

  /**
   * Récupère un membre par son code
   */
  getMemberByCode: async (code) => {
    const { data: member, error } = await supabase
      .from('protocol_members')
      .select('*')
      .eq('code', code.toUpperCase())
      .single()

    if (error) throw error
    if (!member) return null

    // Récupérer l'événement séparément
    let event = null
    if (member.event_id) {
      const { data: eventData } = await supabase
        .from('events')
        .select('*')
        .eq('id', member.event_id)
        .single()
      event = eventData
    }

    return {
      ...member,
      event,
    }
  },

  /**
   * Crée un nouveau membre de protocole
   */
  createMember: async (memberData) => {
    const { data, error } = await supabase
      .from('protocol_members')
      .insert([memberData])
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Met à jour un membre de protocole
   */
  updateMember: async (memberId, memberData) => {
    const { data, error } = await supabase
      .from('protocol_members')
      .update(memberData)
      .eq('id', memberId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Supprime un membre de protocole
   */
  deleteMember: async (memberId) => {
    const { error } = await supabase
      .from('protocol_members')
      .delete()
      .eq('id', memberId)

    if (error) throw error
  },

  /**
   * Génère un code unique
   */
  generateCode: () => {
    // Génère un code alphanumérique de 10 caractères
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let code = ''
    for (let i = 0; i < 10; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return code
  },
}
