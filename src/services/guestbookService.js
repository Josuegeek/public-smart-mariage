import { supabase } from '../lib/supabase'

class GuestbookService {
  // Récupérer tous les témoignages d'un événement
  async getTestimonials(eventId, options = {}) {
    const { publicOnly = false, chosenOnly = false } = options
    
    let query = supabase
      .from('guestbook_testimonials')
      .select(`
        *,
        guest:guest_id (
          id,
          full_name,
          email,
          table:tables_event (
            id,
            name
          )
        )
      `)
      .eq('event_id', eventId)
      .order('created_at', { ascending: false })

    if (publicOnly) {
      query = query.eq('is_public', true)
    }

    if (chosenOnly) {
      query = query.eq('is_chosen', true)
    }

    const { data, error } = await query

    if (error) {
      console.error('Erreur lors de la récupération des témoignages:', error)
      throw new Error('Impossible de récupérer les témoignages')
    }

    return data
  }

  // Récupérer les témoignages d'un invité spécifique
  async getTestimonialsByGuest(guestId) {
    const { data, error } = await supabase
      .from('guestbook_testimonials')
      .select('*')
      .eq('guest_id', guestId)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Erreur lors de la récupération des témoignages de l\'invité:', error)
      throw new Error('Impossible de récupérer les témoignages de l\'invité')
    }

    return data
  }

  // Récupérer un témoignage par son ID
  async getTestimonialById(testimonialId) {
    const { data, error } = await supabase
      .from('guestbook_testimonials')
      .select(`
        *,
        guest:guest_id (
          id,
          full_name,
          email,
          table:tables_event (
            id,
            name
          )
        )
      `)
      .eq('id', testimonialId)
      .single()

    if (error) {
      console.error('Erreur lors de la récupération du témoignage:', error)
      throw new Error('Impossible de récupérer le témoignage')
    }

    return data
  }

  // Ajouter un nouveau témoignage
  async addTestimonial(testimonialData) {
    const { data, error } = await supabase
      .from('guestbook_testimonials')
      .insert([testimonialData])
      .select()
      .single()

    if (error) {
      console.error('Erreur lors de l\'ajout du témoignage:', error)
      throw new Error('Impossible d\'ajouter le témoignage')
    }

    return data
  }

  // Mettre à jour un témoignage
  async updateTestimonial(testimonialId, updateData) {
    const { data, error } = await supabase
      .from('guestbook_testimonials')
      .update(updateData)
      .eq('id', testimonialId)
      .select()
      .single()

    if (error) {
      console.error('Erreur lors de la mise à jour du témoignage:', error)
      throw new Error('Impossible de mettre à jour le témoignage')
    }

    return data
  }

  // Supprimer un témoignage
  async deleteTestimonial(testimonialId) {
    const { error } = await supabase
      .from('guestbook_testimonials')
      .delete()
      .eq('id', testimonialId)

    if (error) {
      console.error('Erreur lors de la suppression du témoignage:', error)
      throw new Error('Impossible de supprimer le témoignage')
    }

    return true
  }

  // Basculer le statut "choisi" d'un témoignage
  async toggleChosenStatus(testimonialId) {
    // D'abord récupérer le statut actuel
    const { data: current, error: fetchError } = await supabase
      .from('guestbook_testimonials')
      .select('is_chosen')
      .eq('id', testimonialId)
      .single()

    if (fetchError) {
      console.error('Erreur lors de la récupération du statut:', fetchError)
      throw new Error('Impossible de récupérer le statut du témoignage')
    }

    // Inverser le statut
    const { data, error } = await supabase
      .from('guestbook_testimonials')
      .update({ is_chosen: !current.is_chosen })
      .eq('id', testimonialId)
      .select()
      .single()

    if (error) {
      console.error('Erreur lors de la mise à jour du statut:', error)
      throw new Error('Impossible de mettre à jour le statut du témoignage')
    }

    return data
  }

  // Basculer la visibilité publique d'un témoignage
  async togglePublicStatus(testimonialId) {
    // D'abord récupérer le statut actuel
    const { data: current, error: fetchError } = await supabase
      .from('guestbook_testimonials')
      .select('is_public')
      .eq('id', testimonialId)
      .single()

    if (fetchError) {
      console.error('Erreur lors de la récupération du statut:', fetchError)
      throw new Error('Impossible de récupérer le statut du témoignage')
    }

    // Inverser le statut
    const { data, error } = await supabase
      .from('guestbook_testimonials')
      .update({ is_public: !current.is_public })
      .eq('id', testimonialId)
      .select()
      .single()

    if (error) {
      console.error('Erreur lors de la mise à jour du statut:', error)
      throw new Error('Impossible de mettre à jour le statut du témoignage')
    }

    return data
  }

  // Récupérer les statistiques des témoignages
  async getTestimonialsStats(eventId) {
    const { data, error } = await supabase
      .from('guestbook_testimonials')
      .select('is_chosen, is_public, rating')
      .eq('event_id', eventId)

    if (error) {
      console.error('Erreur lors de la récupération des statistiques:', error)
      throw new Error('Impossible de récupérer les statistiques')
    }

    const stats = {
      total: data.length,
      chosen: data.filter(t => t.is_chosen).length,
      public: data.filter(t => t.is_public).length,
      averageRating: 0,
      ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    }

    // Calculer la note moyenne et la distribution
    const ratings = data.filter(t => t.rating !== null)
    if (ratings.length > 0) {
      stats.averageRating = ratings.reduce((sum, t) => sum + t.rating, 0) / ratings.length
      ratings.forEach(t => {
        stats.ratingDistribution[t.rating]++
      })
    }

    return stats
  }

  // Exporter les témoignages choisis pour le PDF
  async getChosenTestimonialsForPDF(eventId) {
    const { data, error } = await supabase
      .from('guestbook_testimonials')
      .select(`
        guest_name,
        message,
        rating,
        created_at,
        guest:guest_id (
          full_name,
          table:tables_event (
            name
          )
        )
      `)
      .eq('event_id', eventId)
      .eq('is_chosen', true)
      .eq('is_public', true)
      .order('created_at', { ascending: true })

    if (error) {
      console.error('Erreur lors de la récupération des témoignages pour PDF:', error)
      throw new Error('Impossible de récupérer les témoignages pour le PDF')
    }

    return data
  }
}

export const guestbookService = new GuestbookService()
