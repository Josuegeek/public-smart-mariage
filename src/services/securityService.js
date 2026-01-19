import { supabase } from '../lib/supabase'
import { invitationsService } from './invitationsService'
import { guestsService } from './guestsService'

/**
 * Service de gestion de la sécurité (validation d'entrée/sortie)
 */
export const securityService = {
  /**
   * Vérifie un invité via token sans valider l'entrée (pour confirmation)
   */
  verifyGuest: async (token) => {
    try {
      // Récupérer l'invitation
      const invitation = await invitationsService.getInvitationByToken(token)
      
      if (!invitation) {
        return {
          success: false,
          message: 'Invitation non trouvée'
        }
      }

      if (!invitation.is_valid) {
        return {
          success: false,
          message: 'Invitation invalide'
        }
      }

      // Récupérer les détails complets de l'invité avec sa table et menu
      const guestWithDetails = await guestsService.getGuestById(invitation.guest.id)
      
      return {
        success: true,
        guest: guestWithDetails,
        invitation: invitation
      }
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Erreur lors de la vérification'
      }
    }
  },

  /**
   * Valide une entrée via token d'invitation
   */
  validateEntry: async (token, memberId = null) => {
    // Récupérer l'invitation
    const invitation = await invitationsService.getInvitationByToken(token)
    
    if (!invitation) {
      throw new Error('Invitation non trouvée')
    }

    if (!invitation.is_valid) {
      throw new Error('Invitation invalide')
    }

    if (invitation.entry_time) {
      throw new Error('Invitation déjà utilisée pour l\'entrée')
    }

    // Marquer l'entrée dans l'invitation
    const updatedInvitation = await invitationsService.validateEntry(invitation.id)

    // Marquer l'invité comme entré
    await guestsService.markGuestEntered(invitation.guest.id)

    // Créer un log de sécurité avec member_id
    await securityService.createSecurityLog(invitation.id, 'entry', memberId)

    return {
      success: true,
      invitation: updatedInvitation,
      guest: invitation.guest,
    }
  },

  /**
   * Valide une sortie via token d'invitation
   */
  validateExit: async (token, memberId = null) => {
    // Récupérer l'invitation
    const invitation = await invitationsService.getInvitationByToken(token)
    
    if (!invitation) {
      throw new Error('Invitation non trouvée')
    }

    if (!invitation.is_valid) {
      throw new Error('Invitation invalide')
    }

    if (!invitation.entry_time) {
      throw new Error('L\'invité n\'est pas encore entré')
    }

    if (invitation.exit_time) {
      throw new Error('Invitation déjà utilisée pour la sortie')
    }

    // Marquer la sortie dans l'invitation
    const updatedInvitation = await invitationsService.validateExit(invitation.id)

    // Créer un log de sécurité avec member_id
    await securityService.createSecurityLog(invitation.id, 'exit', memberId)

    return {
      success: true,
      invitation: updatedInvitation,
      guest: invitation.guest,
    }
  },

  /**
   * Crée un log de sécurité
   */
  createSecurityLog: async (invitationId, action, memberId = null) => {
    if (!memberId) {
      throw new Error('member_id est requis pour créer un log de sécurité')
    }

    const logData = {
      invitation_id: invitationId,
      action: action, // 'entry' ou 'exit'
      member_id: memberId,
    }

    const { data, error } = await supabase
      .from('security_logs')
      .insert([logData])
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Récupère l'historique des logs de sécurité pour un événement
   */
  getSecurityLogsByEvent: async (eventId) => {
    // Récupérer tous les invités de l'événement
    const guests = await guestsService.getGuestsByEvent(eventId)
    const guestIds = guests.map(g => g.id)

    if (guestIds.length === 0) {
      return []
    }

    // Récupérer toutes les invitations
    const { data: invitations, error: invitationsError } = await supabase
      .from('invitations')
      .select('id, guest_id')
      .in('guest_id', guestIds)

    if (invitationsError) throw invitationsError

    const invitationIds = (invitations || []).map(inv => inv.id)

    if (invitationIds.length === 0) {
      return []
    }

    // Récupérer les logs de sécurité
    const { data: logs, error: logsError } = await supabase
      .from('security_logs')
      .select('*')
      .in('invitation_id', invitationIds)
      .order('created_at', { ascending: false })

    if (logsError) throw logsError

    // Récupérer les membres de sécurité
    const memberIds = [...new Set((logs || []).map(log => log.member_id).filter(Boolean))]
    let members = []
    if (memberIds.length > 0) {
      const { data: membersData } = await supabase
        .from('security_members')
        .select('*')
        .in('id', memberIds)
      members = membersData || []
    }

    // Combiner avec les données des invitations, invités et membres
    const logsWithDetails = await Promise.all(
      (logs || []).map(async (log) => {
        const invitation = invitations.find(inv => inv.id === log.invitation_id)
        const guest = guests.find(g => g.id === invitation?.guest_id)
        const logMember = members.find(m => m.id === log.member_id)

        return {
          ...log,
          invitation,
          guest,
          member: logMember,
        }
      })
    )

    return logsWithDetails
  },

  /**
   * Récupère les statistiques de sécurité pour un événement
   */
  getSecurityStatistics: async (eventId) => {
    const guests = await guestsService.getGuestsByEvent(eventId)
    
    const totalGuests = guests.length
    const enteredGuests = guests.filter(g => g.has_entered).length
    const notEnteredGuests = totalGuests - enteredGuests

    // Récupérer les logs
    const logs = await securityService.getSecurityLogsByEvent(eventId)
    const entryLogs = logs.filter(log => log.action === 'entry')
    const exitLogs = logs.filter(log => log.action === 'exit')

    return {
      totalGuests,
      enteredGuests,
      notEnteredGuests,
      exitLogs: exitLogs.length,
      totalActions: logs.length,
    }
  },
}
