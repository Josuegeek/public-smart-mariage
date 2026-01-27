import { supabase } from '../lib/supabase'

/**
 * Service de gestion des modèles d'invitations
 */
export const modelsService = {
  /**
   * Récupère tous les modèles actifs
   */
  getAllModels: async (filters = {}) => {
    let query = supabase
      .from('invitation_models')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })

    // Filtrer par catégorie si spécifié
    if (filters.category) {
      query = query.eq('category', filters.category)
    }

    // Filtrer par prix si spécifié
    if (filters.min_price !== undefined) {
      query = query.gte('price', filters.min_price)
    }
    if (filters.max_price !== undefined) {
      query = query.lte('price', filters.max_price)
    }

    const { data, error } = await query
    if (error) throw error
    return data
  },

  /**
   * Récupère les modèles pour la landing page (limité à 6)
   */
  getFeaturedModels: async () => {
    const { data, error } = await supabase
      .from('invitation_models')
      .select('*')
      .eq('is_active', true)
      .eq('is_featured', true)
      .order('created_at', { ascending: false })
      .limit(6)

    if (error) throw error
    return data
  },

  /**
   * Récupère un modèle par son ID
   */
  getModelById: async (modelId) => {
    const { data, error } = await supabase
      .from('invitation_models')
      .select('*')
      .eq('id', modelId)
      .eq('is_active', true)
      .single()

    if (error) throw error
    return data
  },

  /**
   * Récupère toutes les catégories de modèles
   */
  getCategories: async () => {
    const { data, error } = await supabase
      .from('invitation_models')
      .select('category')
      .eq('is_active', true)

    if (error) throw error
    
    // Extraire les catégories uniques
    const categories = [...new Set(data?.map(item => item.category).filter(Boolean))]
    return categories
  },

  /**
   * Créer une nouvelle commande de modèle
   */
  createModelOrder: async (orderData) => {
    const { data, error } = await supabase
      .from('model_orders')
      .insert([orderData])
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Récupérer les commandes d'un organisateur
   */
  getOrganizerOrders: async (organizerId) => {
    const { data, error } = await supabase
      .from('model_orders')
      .select(`
        *,
        invitation_models (
          id,
          name,
          image_url,
          price
        )
      `)
      .eq('organizer_id', organizerId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data
  },

  /**
   * Mettre à jour le statut d'une commande
   */
  updateOrderStatus: async (orderId, status) => {
    const { data, error } = await supabase
      .from('model_orders')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', orderId)
      .select()
      .single()

    if (error) throw error
    return data
  }
}
