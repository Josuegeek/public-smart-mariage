import { supabase } from '../lib/supabase'

/**
 * Service de gestion des tables
 */
export const tablesService = {
  /**
   * Récupère toutes les tables d'un événement
   */
  getTablesByEvent: async (eventId) => {
    const { data, error } = await supabase
      .from('tables_event')
      .select('*')
      .eq('event_id', eventId)
      .order('name')

    if (error) throw error
    return data
  },

  /**
   * Récupère une table par son ID
   */
  getTableById: async (tableId) => {
    const { data, error } = await supabase
      .from('tables_event')
      .select('*')
      .eq('id', tableId)
      .single()

    if (error) throw error
    return data
  },

  /**
   * Crée une nouvelle table
   */
  createTable: async (tableData) => {
    const { data, error } = await supabase
      .from('tables_event')
      .insert([tableData])
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Met à jour une table
   */
  updateTable: async (tableId, tableData) => {
    const { data, error } = await supabase
      .from('tables_event')
      .update(tableData)
      .eq('id', tableId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Supprime une table
   */
  deleteTable: async (tableId) => {
    const { error } = await supabase
      .from('tables_event')
      .delete()
      .eq('id', tableId)

    if (error) throw error
  },
}
