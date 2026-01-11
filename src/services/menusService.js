import { supabase } from '../lib/supabase'

/**
 * Service de gestion des menus
 */
export const menusService = {
  /**
   * Récupère tous les menus d'un événement (groupés par catégorie)
   */
  getMenusByEvent: async (eventId) => {
    // Récupérer les catégories de l'événement
    const { data: categories, error: categoriesError } = await supabase
      .from('menu_categories')
      .select('*')
      .eq('event_id', eventId)

    if (categoriesError) throw categoriesError

    // Récupérer les menus pour chaque catégorie
    const menusWithCategories = await Promise.all(
      (categories || []).map(async (category) => {
        const { data: menus, error: menusError } = await supabase
          .from('menus')
          .select('*')
          .eq('category_id', category.id)
          .eq('is_active', true)

        if (menusError) throw menusError

        return (menus || []).map(menu => ({
          ...menu,
          category,
        }))
      })
    )

    return menusWithCategories.flat()
  },

  /**
   * Récupère les catégories de menus d'un événement
   */
  getCategoriesByEvent: async (eventId) => {
    const { data, error } = await supabase
      .from('menu_categories')
      .select('*')
      .eq('event_id', eventId)
      .order('name')

    if (error) throw error
    return data
  },

  /**
   * Crée une catégorie de menu
   */
  createCategory: async (categoryData) => {
    const { data, error } = await supabase
      .from('menu_categories')
      .insert([categoryData])
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Crée un menu
   */
  createMenu: async (menuData) => {
    const { data, error } = await supabase
      .from('menus')
      .insert([menuData])
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Récupère une catégorie par son ID
   */
  getCategoryById: async (categoryId) => {
    const { data, error } = await supabase
      .from('menu_categories')
      .select('*')
      .eq('id', categoryId)
      .single()

    if (error) throw error
    return data
  },

  /**
   * Met à jour une catégorie
   */
  updateCategory: async (categoryId, categoryData) => {
    const { data, error } = await supabase
      .from('menu_categories')
      .update(categoryData)
      .eq('id', categoryId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Supprime une catégorie
   */
  deleteCategory: async (categoryId) => {
    const { error } = await supabase
      .from('menu_categories')
      .delete()
      .eq('id', categoryId)

    if (error) throw error
  },

  /**
   * Récupère les menus d'une catégorie
   */
  getMenusByCategory: async (categoryId) => {
    const { data, error } = await supabase
      .from('menus')
      .select('*')
      .eq('category_id', categoryId)
      .order('name')

    if (error) throw error
    return data
  },

  /**
   * Récupère un menu par son ID
   */
  getMenuById: async (menuId) => {
    const { data, error } = await supabase
      .from('menus')
      .select('*')
      .eq('id', menuId)
      .single()

    if (error) throw error
    return data
  },

  /**
   * Met à jour un menu
   */
  updateMenu: async (menuId, menuData) => {
    const { data, error } = await supabase
      .from('menus')
      .update(menuData)
      .eq('id', menuId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  /**
   * Supprime un menu
   */
  deleteMenu: async (menuId) => {
    const { error } = await supabase
      .from('menus')
      .delete()
      .eq('id', menuId)

    if (error) throw error
  },

  /**
   * Récupère les choix de menus d'un invité
   */
  getMenuChoicesByGuest: async (guestId) => {
    const { data, error } = await supabase
      .from('menu_choices')
      .select(`
        *,
        menu:menu_id (*)
      `)
      .eq('guest_id', guestId)

    if (error) throw error
    return data
  },

  /**
   * Récupère les invités qui ont choisi un menu spécifique
   */
  getGuestsByMenu: async (menuId) => {
    const { data: menuChoices, error: choicesError } = await supabase
      .from('menu_choices')
      .select(`
        *,
        guest:guest_id (
          id,
          full_name,
          phone,
          confirmed,
          has_entered,
          table_id,
          table:tables_event (
            id,
            name
          )
        )
      `)
      .eq('menu_id', menuId)

    if (choicesError) throw choicesError

    // Extraire les invités uniques (au cas où il y aurait des doublons)
    const guests = (menuChoices || [])
      .map(choice => choice.guest)
      .filter(Boolean)
      .filter((guest, index, self) => 
        index === self.findIndex(g => g.id === guest.id)
      )

    return guests
  },

  /**
   * Récupère le nombre de sélections pour un menu
   */
  getMenuSelectionCount: async (menuId) => {
    const { count, error } = await supabase
      .from('menu_choices')
      .select('*', { count: 'exact', head: true })
      .eq('menu_id', menuId)

    if (error) throw error
    return count || 0
  },
}
