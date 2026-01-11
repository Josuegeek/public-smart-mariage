import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

export const useStatistics = (eventId = null) => {
  const { userRole } = useAuth()
  const [stats, setStats] = useState({
    totalEvents: 0,
    totalGuests: 0,
    totalInvitations: 0,
    confirmedGuests: 0,
    menusSelected: 0,
    guestsEntered: 0,
    guestsExited: 0,
    loading: true,
  })

  useEffect(() => {
    const fetchStatistics = async () => {
      if (!userRole?.organizer_id) {
        setStats(prev => ({ ...prev, loading: false }))
        return
      }

      try {
        // Statistiques des événements
        let eventsQuery = supabase
          .from('events')
          .select('id', { count: 'exact' })
          .eq('organizer_id', userRole.organizer_id)

        if (eventId) {
          eventsQuery = eventsQuery.eq('id', eventId)
        }

        const { count: totalEvents } = await eventsQuery

        // Si un eventId est spécifié, récupérer les stats de cet événement
        if (eventId) {
          // Récupérer d'abord les IDs des invités pour cet événement
          const { data: guestsData } = await supabase
            .from('guests')
            .select('id')
            .eq('event_id', eventId)

          const guestIds = guestsData?.map(g => g.id) || []

          // Total invités pour cet événement
          const { count: totalGuests } = await supabase
            .from('guests')
            .select('id', { count: 'exact', head: true })
            .eq('event_id', eventId)

          // Invitations créées
          const { count: totalInvitations } = guestIds.length > 0
            ? await supabase
                .from('invitations')
                .select('id', { count: 'exact', head: true })
                .in('guest_id', guestIds)
            : { count: 0 }

          // Invités qui ont choisi un menu
          const { count: menusSelected } = guestIds.length > 0
            ? await supabase
                .from('menu_choices')
                .select('id', { count: 'exact', head: true })
                .in('guest_id', guestIds)
            : { count: 0 }

          // Invités entrés
          const { count: guestsEntered } = await supabase
            .from('guests')
            .select('id', { count: 'exact', head: true })
            .eq('event_id', eventId)
            .eq('has_entered', true)

          // Invitations avec sortie enregistrée
          const { count: guestsExited } = guestIds.length > 0
            ? await supabase
                .from('invitations')
                .select('id', { count: 'exact', head: true })
                .not('exit_time', 'is', null)
                .in('guest_id', guestIds)
            : { count: 0 }

          setStats({
            totalEvents: totalEvents || 0,
            totalGuests: totalGuests || 0,
            totalInvitations: totalInvitations || 0,
            confirmedGuests: menusSelected || 0, // Approximation : ceux qui ont choisi un menu
            menusSelected: menusSelected || 0,
            guestsEntered: guestsEntered || 0,
            guestsExited: guestsExited || 0,
            loading: false,
          })
        } else {
          // Statistiques globales de l'organisateur
          // Récupérer d'abord les IDs des événements
          const { data: eventsData } = await supabase
            .from('events')
            .select('id')
            .eq('organizer_id', userRole.organizer_id)

          const eventIds = eventsData?.map(e => e.id) || []

          // Total invités (tous événements)
          const { count: totalGuests } = eventIds.length > 0
            ? await supabase
                .from('guests')
                .select('id', { count: 'exact', head: true })
                .in('event_id', eventIds)
            : { count: 0 }

          setStats({
            totalEvents: totalEvents || 0,
            totalGuests: totalGuests || 0,
            totalInvitations: 0,
            confirmedGuests: 0,
            menusSelected: 0,
            guestsEntered: 0,
            guestsExited: 0,
            loading: false,
          })
        }
      } catch (error) {
        console.error('Error fetching statistics:', error)
        setStats(prev => ({ ...prev, loading: false }))
      }
    }

    fetchStatistics()
  }, [userRole, eventId])

  return stats
}
