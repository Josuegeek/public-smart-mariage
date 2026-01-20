import { supabase } from '../lib/supabase'

/**
 * Service de gestion des menus
 */
export const menusService = {
  /**
   * Récupère tous les menus (groupés par catégorie)
   */
  getAllMenus: async () => {
    // Récupérer toutes les catégories (globales)
    const { data: categories, error: categoriesError } = await supabase
      .from('menu_categories')
      .select('*')
      .order('name')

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
   * Récupère tous les menus d'un événement (groupés par catégorie)
   */
  getMenusByEvent: async (eventId) => {
    // Récupérer toutes les catégories (globales)
    const { data: categories, error: categoriesError } = await supabase
      .from('menu_categories')
      .select('*')
      .order('name')

    if (categoriesError) throw categoriesError

    // Récupérer les invités de l'événement pour voir leurs choix de menus
    const { data: guests, error: guestsError } = await supabase
      .from('guests')
      .select('id')
      .eq('event_id', eventId)

    if (guestsError) throw guestsError

    const guestIds = (guests || []).map(g => g.id)

    // Récupérer les choix de menus pour cet événement
    let menuChoices = []
    if (guestIds.length > 0) {
      const { data: choices, error: choicesError } = await supabase
        .from('menu_choices')
        .select('menu_id')
        .in('guest_id', guestIds)

      if (choicesError) throw choicesError
      menuChoices = choices || []
    }

    const selectedMenuIds = [...new Set(menuChoices.map(c => c.menu_id))]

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
          isSelected: selectedMenuIds.includes(menu.id),
        }))
      })
    )

    return menusWithCategories.flat()
  },

  /**
   * Récupère toutes les catégories de menus (globales)
   */
  getAllCategories: async () => {
    const { data, error } = await supabase
      .from('menu_categories')
      .select('*')
      .order('name')

    if (error) throw error
    return data
  },

  /**
   * Récupère les catégories de menus d'un événement (retourne toutes les catégories globales)
   * @deprecated Utiliser getAllCategories à la place
   */
  getCategoriesByEvent: async (eventId) => {
    // Retourne toutes les catégories globales
    return await menusService.getAllCategories()
  },

  /**
   * Crée une catégorie de menu
   * @deprecated Les catégories sont maintenant fixes, utiliser les catégories prédéfinies
   */
  createCategory: async (categoryData) => {
    throw new Error('La création de catégories n\'est plus supportée. Utilisez les catégories prédéfinies.')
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
   * @deprecated Les catégories sont maintenant fixes
   */
  updateCategory: async (categoryId, categoryData) => {
    throw new Error('La modification de catégories n\'est plus supportée. Les catégories sont maintenant fixes.')
  },

  /**
   * Supprime une catégorie
   * @deprecated Les catégories sont maintenant fixes
   */
  deleteCategory: async (categoryId) => {
    throw new Error('La suppression de catégories n\'est plus supportée. Les catégories sont maintenant fixes.')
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
      .select(`
        *,
        category:menu_categories (*)
      `)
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

  /**
   * Récupère les catégories fixes prédéfinies
   */
  getFixedCategories: () => [
    {
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'Entrée'
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440001',
      name: 'Plat principal'
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440002',
      name: 'Dessert'
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440003',
      name: 'Boisson'
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440004',
      name: 'Apéritif'
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440005',
      name: 'Vin'
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440006',
      name: 'Cocktail'
    }
  ]
}
