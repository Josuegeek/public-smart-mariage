import { supabase } from '../lib/supabase'

/**
 * Service de gestion du protocole (service des tables)
 */
export const protocolService = {
  /**
   * Met à jour le statut de service d'une table
   */
  updateTableStatus: async (tableId, status) => {
    const { data, error } = await supabase
      .from('tables_event')
      .update({ service_status: status })
      .eq('id', tableId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Incrémente le nombre de commandes pour une boisson
   */
  incrementDrinkOrder: async (menuId) => {
    // Récupérer le compteur actuel
    const { data: currentData } = await supabase
      .from('drink_counters')
      .select('order_count')
      .eq('menu_id', menuId)
      .single()

    if (currentData) {
      // Incrémenter
      const { data, error } = await supabase
        .from('drink_counters')
        .update({ 
          order_count: currentData.order_count + 1,
          updated_at: new Date().toISOString()
        })
        .eq('menu_id', menuId)
        .select()
        .single()

      if (error) throw error
      return data
    } else {
      // Créer si n'existe pas
      const { data, error } = await supabase
        .from('drink_counters')
        .insert({
          menu_id: menuId,
          order_count: 1,
          served_count: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single()

      if (error) throw error
      return data
    }
  },

  /**
   * Incrémente le nombre de servis pour une boisson
   */
  incrementDrinkServed: async (menuId) => {
    // Récupérer le compteur actuel
    const { data: currentData } = await supabase
      .from('drink_counters')
      .select('order_count, served_count')
      .eq('menu_id', menuId)
      .single()

    if (currentData) {
      // Incrémenter
      const { data, error } = await supabase
        .from('drink_counters')
        .update({ 
          served_count: currentData.served_count + 1,
          updated_at: new Date().toISOString()
        })
        .eq('menu_id', menuId)
        .select()
        .single()

      if (error) throw error
      return data
    } else {
      // Créer si n'existe pas
      const { data, error } = await supabase
        .from('drink_counters')
        .insert({
          menu_id: menuId,
          order_count: 0,
          served_count: 1,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single()

      if (error) throw error
      return data
    }
  },

  /**
   * Récupère toutes les tables d'un événement avec leurs invités et menus
   */
  getTablesWithGuestsAndMenus: async (eventId) => {
    // Récupérer les tables
    const { data: tables, error: tablesError } = await supabase
      .from('tables_event')
      .select('*')
      .eq('event_id', eventId)
      .order('name')

    if (tablesError) throw tablesError

    // Pour chaque table, récupérer les invités et leurs menus
    const tablesWithData = await Promise.all(
      (tables || []).map(async (table) => {
        // Récupérer les invités de la table
        const { data: guests, error: guestsError } = await supabase
          .from('guests')
          .select('*')
          .eq('table_id', table.id)

        if (guestsError) throw guestsError

        // Pour chaque invité, récupérer ses choix de menus
        const guestsWithMenus = await Promise.all(
          (guests || []).map(async (guest) => {
            const { data: menuChoices, error: choicesError } = await supabase
              .from('menu_choices')
              .select('*')
              .eq('guest_id', guest.id)

            if (choicesError) throw choicesError

            // Récupérer les menus et leurs catégories séparément
            const menuChoicesWithDetails = await Promise.all(
              (menuChoices || []).map(async (mc) => {
                let menu = null
                let category = null

                if (mc.menu_id) {
                  const { data: menuData } = await supabase
                    .from('menus')
                    .select('*')
                    .eq('id', mc.menu_id)
                    .single()
                  menu = menuData

                  if (menu?.category_id) {
                    const { data: categoryData } = await supabase
                      .from('menu_categories')
                      .select('*')
                      .eq('id', menu.category_id)
                      .single()
                    category = categoryData
                  }
                }

                return {
                  ...mc,
                  menu: menu ? { ...menu, category } : null,
                }
              })
            )

            // Récupérer les logs de service pour ces menus
            const menuIds = menuChoicesWithDetails.map(mc => mc.menu_id).filter(Boolean)
            let serviceLogs = []
            if (menuIds.length > 0) {
              const { data: logs } = await supabase
                .from('protocol_service_logs')
                .select('*')
                .eq('table_id', table.id)
                .in('menu_id', menuIds)

              serviceLogs = logs || []
            }

            // Récupérer les membres de protocole pour les logs
            const memberIds = [...new Set(serviceLogs.map(log => log.member_id).filter(Boolean))]
            let members = []
            if (memberIds.length > 0) {
              const { data: membersData } = await supabase
                .from('protocol_members')
                .select('*')
                .in('id', memberIds)
              members = membersData || []
            }

            return {
              ...guest,
              menuChoices: menuChoicesWithDetails.map(mc => {
                const log = serviceLogs.find(l => l.menu_id === mc.menu_id && l.served)
                const logMember = log ? members.find(m => m.id === log.member_id) : null
                
                return {
                  ...mc,
                  served: !!log,
                  servedAt: log?.served_at,
                  servedBy: logMember,
                }
              }),
            }
          })
        )

        return {
          ...table,
          guests: guestsWithMenus,
        }
      })
    )

    return tablesWithData
  },

  /**
   * Marque un menu comme servi pour une table
   */
  markMenuAsServed: async (tableId, menuId, memberId = null) => {
    if (!memberId) {
      throw new Error('member_id est requis pour marquer un menu comme servi')
    }

    // Vérifier si un log existe déjà
    const { data: existingLog, error: checkError } = await supabase
      .from('protocol_service_logs')
      .select('*')
      .eq('table_id', tableId)
      .eq('menu_id', menuId)
      .single()

    if (checkError && checkError.code !== 'PGRST116') {
      throw checkError
    }

    const updateData = {
      served: true,
      served_at: new Date().toISOString(),
      member_id: memberId,
    }

    if (existingLog) {
      // Mettre à jour le log existant
      const { data, error } = await supabase
        .from('protocol_service_logs')
        .update(updateData)
        .eq('id', existingLog.id)
        .select()
        .single()

      if (error) throw error
      return data
    } else {
      // Créer un nouveau log
      const logData = {
        table_id: tableId,
        menu_id: menuId,
        served: true,
        served_at: new Date().toISOString(),
        member_id: memberId,
      }

      const { data, error } = await supabase
        .from('protocol_service_logs')
        .insert([logData])
        .select()
        .single()

      if (error) throw error
      return data
    }
  },

  /**
   * Marque un menu comme non servi
   */
  markMenuAsNotServed: async (tableId, menuId, memberId = null) => {
    if (!memberId) {
      throw new Error('member_id est requis pour marquer un menu comme non servi')
    }

    const updateData = {
      served: false,
      served_at: null,
      member_id: memberId,
    }

    const { data, error } = await supabase
      .from('protocol_service_logs')
      .update(updateData)
      .eq('table_id', tableId)
      .eq('menu_id', menuId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Récupère les statistiques de service pour un événement
   */
  getServiceStatistics: async (eventId) => {
    // Récupérer toutes les tables de l'événement
    const { data: tables, error: tablesError } = await supabase
      .from('tables_event')
      .select('id')
      .eq('event_id', eventId)

    if (tablesError) throw tablesError

    const tableIds = (tables || []).map(t => t.id)

    if (tableIds.length === 0) {
      return {
        totalMenus: 0,
        servedMenus: 0,
        pendingMenus: 0,
        tablesServed: 0,
        totalTables: 0,
      }
    }

    // Récupérer tous les choix de menus pour les invités de ces tables
    const { data: guests, error: guestsError } = await supabase
      .from('guests')
      .select('id')
      .in('table_id', tableIds)

    if (guestsError) throw guestsError

    const guestIds = (guests || []).map(g => g.id)

    if (guestIds.length === 0) {
      return {
        totalMenus: 0,
        servedMenus: 0,
        pendingMenus: 0,
        tablesServed: 0,
        totalTables: tableIds.length,
      }
    }

    const { data: menuChoices, error: choicesError } = await supabase
      .from('menu_choices')
      .select('menu_id')
      .in('guest_id', guestIds)

    if (choicesError) throw choicesError

    const totalMenus = (menuChoices || []).length

    // Récupérer les logs de service
    const { data: serviceLogs, error: logsError } = await supabase
      .from('protocol_service_logs')
      .select('*')
      .in('table_id', tableIds)
      .eq('served', true)

    if (logsError) throw logsError

    const servedMenus = (serviceLogs || []).length
    const pendingMenus = totalMenus - servedMenus

    // Compter les tables avec au moins un menu servi
    const tablesWithService = new Set((serviceLogs || []).map(log => log.table_id))
    const tablesServed = tablesWithService.size

    return {
      totalMenus,
      servedMenus,
      pendingMenus,
      tablesServed,
      totalTables: tableIds.length,
    }
  },
}
