import { supabase } from '../lib/supabase'

export const categoryTablesTimesService = {
  /**
   * Récupère les temps de service pour une table et catégorie
   */
  getCategoryTableTimes: async (tableId, categoryId) => {
    const { data, error } = await supabase
      .from('categorie_tables_times')
      .select('*')
      .eq('table_id', tableId)
      .eq('categorie_id', categoryId)
      .single()

    if (error && error.code !== 'PGRST116') { // PGRST116 = not found
      throw error
    }
    
    return data
  },

  /**
   * Récupère tous les temps de service pour une table
   */
  getTableTimes: async (tableId) => {
    const { data, error } = await supabase
      .from('categorie_tables_times')
      .select(`
        *,
        menu_categories!inner(
          id,
          name
        )
      `)
      .eq('table_id', tableId)

    if (error) throw error
    return data || []
  },

  /**
   * Incrémente le nombre de fois qu'une catégorie a été servie pour une table
   */
  incrementCategoryService: async (tableId, categoryId) => {
    // D'abord récupérer l'enregistrement existant
    const existing = await categoryTablesTimesService.getCategoryTableTimes(tableId, categoryId)
    
    if (existing) {
      // Mettre à jour l'enregistrement existant
      const { data, error } = await supabase
        .from('categorie_tables_times')
        .update({
          times: existing.times + 1
        })
        .eq('table_id', tableId)
        .eq('categorie_id', categoryId)
        .select()
        .single()

      if (error) throw error
      return data
    } else {
      // Créer un nouvel enregistrement
      const { data, error } = await supabase
        .from('categorie_tables_times')
        .insert({
          table_id: tableId,
          categorie_id: categoryId,
          times: 1
        })
        .select()
        .single()

      if (error) throw error
      return data
    }
  },

  /**
   * Décrémente le nombre de fois qu'une catégorie a été servie pour une table
   */
  decrementCategoryService: async (tableId, categoryId) => {
    const existing = await categoryTablesTimesService.getCategoryTableTimes(tableId, categoryId)
    
    if (!existing || existing.times <= 0) {
      throw new Error('Aucun service à annuler pour cette catégorie')
    }

    const { data, error } = await supabase
      .from('categorie_tables_times')
      .update({
        times: Math.max(0, existing.times - 1)
      })
      .eq('table_id', tableId)
      .eq('categorie_id', categoryId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Récupère les statistiques de service pour toutes les tables d'un événement
   */
  getEventServiceStats: async (eventId) => {
    const { data, error } = await supabase
      .from('categorie_tables_times')
      .select(`
        *,
        tables_event!inner(
          id,
          name,
          event_id
        ),
        menu_categories!inner(
          id,
          name
        )
      `)
      .eq('tables_event.event_id', eventId)

    if (error) throw error
    return data || []
  }
}
