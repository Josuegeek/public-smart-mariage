import { useState, useEffect } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Loading from '../../components/common/Loading'
import { menusService } from '../../services/menusService'
import { eventsService } from '../../services/eventsService'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FaArrowLeft,
  FaPlus,
  FaEdit,
  FaTrash,
  FaUtensils,
  FaList,
  FaCheckCircle,
  FaTimesCircle,
  FaSave,
  FaTimes,
  FaUsers,
  FaTable,
  FaPhone,
} from 'react-icons/fa'

const categorySchema = z.object({
  name: z.string().min(1, 'Le nom de la catégorie est requis').min(2, 'Le nom doit contenir au moins 2 caractères'),
})

function MenusListPage() {
  const { eventId } = useParams()
  const navigate = useNavigate()
  const { userRole } = useAuth()
  const [categories, setCategories] = useState([])
  const [menusByCategory, setMenusByCategory] = useState({})
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showCategoryModal, setShowCategoryModal] = useState(false)
  const [savingCategory, setSavingCategory] = useState(false)
  const [showMenuModal, setShowMenuModal] = useState(false)
  const [editingMenu, setEditingMenu] = useState(null)
  const [selectedCategoryForMenu, setSelectedCategoryForMenu] = useState(null)
  const [savingMenu, setSavingMenu] = useState(false)
  const [menuSelectionCounts, setMenuSelectionCounts] = useState({})
  const [showGuestsModal, setShowGuestsModal] = useState(false)
  const [selectedMenu, setSelectedMenu] = useState(null)
  const [menuGuests, setMenuGuests] = useState([])
  const [loadingGuests, setLoadingGuests] = useState(false)

  const {
    register: registerCategory,
    handleSubmit: handleSubmitCategory,
    formState: { errors: categoryErrors },
    reset: resetCategory,
  } = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: '',
    },
  })

  const menuSchema = z.object({
    name: z.string().min(1, 'Le nom du menu est requis').min(2, 'Le nom doit contenir au moins 2 caractères'),
    category_id: z.string().min(1, 'La catégorie est requise'),
    is_active: z.boolean().default(true),
  })

  const {
    register: registerMenu,
    handleSubmit: handleSubmitMenu,
    formState: { errors: menuErrors },
    reset: resetMenu,
    setValue: setMenuValue,
    watch: watchMenu,
  } = useForm({
    resolver: zodResolver(menuSchema),
    defaultValues: {
      name: '',
      category_id: '',
      is_active: true,
    },
  })

  const fetchAllData = async () => {
    if (!eventId) {
      setError('ID de l\'événement manquant.')
      setLoading(false)
      return
    }
    try {
      const [categoriesData, eventData] = await Promise.all([
        menusService.getCategoriesByEvent(eventId),
        eventsService.getEventById(eventId),
      ])
      setCategories(categoriesData || [])
      setEvent(eventData)

      const menusMap = {}
      const countsMap = {}
      for (const category of categoriesData || []) {
        const menus = await menusService.getMenusByCategory(category.id)
        menusMap[category.id] = menus || []

        // Récupérer le nombre de sélections pour chaque menu
        for (const menu of menus || []) {
          const count = await menusService.getMenuSelectionCount(menu.id)
          countsMap[menu.id] = count
        }
      }
      setMenusByCategory(menusMap)
      setMenuSelectionCounts(countsMap)
    } catch (err) {
      console.error('Error fetching data:', err)
      setError('Erreur lors du chargement des données')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (eventId) {
      fetchAllData()
    }
  }, [eventId])

  const handleDeleteCategory = async (categoryId) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette catégorie ? Tous les menus associés seront également supprimés.')) {
      return
    }

    try {
      await menusService.deleteCategory(categoryId)
      setCategories(categories.filter(c => c.id !== categoryId))
      const newMenusMap = { ...menusByCategory }
      delete newMenusMap[categoryId]
      setMenusByCategory(newMenusMap)
    } catch (err) {
      console.error('Error deleting category:', err)
      alert('Erreur lors de la suppression. Cette catégorie ne peut peut-être pas être supprimée car elle est utilisée.')
    }
  }

  const handleDeleteMenu = async (menuId, categoryId) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce menu ?')) {
      return
    }

    try {
      await menusService.deleteMenu(menuId)
      setMenusByCategory({
        ...menusByCategory,
        [categoryId]: menusByCategory[categoryId].filter(m => m.id !== menuId),
      })
    } catch (err) {
      console.error('Error deleting menu:', err)
      alert('Erreur lors de la suppression. Ce menu ne peut peut-être pas être supprimé car il est utilisé.')
    }
  }

  const handleToggleMenuActive = async (menuId, categoryId, isActive) => {
    try {
      await menusService.updateMenu(menuId, { is_active: !isActive })
      setMenusByCategory({
        ...menusByCategory,
        [categoryId]: menusByCategory[categoryId].map(m =>
          m.id === menuId ? { ...m, is_active: !isActive } : m
        ),
      })
    } catch (err) {
      console.error('Error updating menu:', err)
      alert('Erreur lors de la mise à jour')
    }
  }

  const handleCreateCategory = async (data) => {
    if (!isOrganizer && !isSuperAdmin) {
      alert('Vous n\'avez pas les permissions nécessaires')
      return
    }

    setSavingCategory(true)
    try {
      const categoryData = {
        event_id: eventId,
        name: data.name.trim(),
      }

      const newCategory = await menusService.createCategory(categoryData)
      setCategories([...categories, newCategory])
      setMenusByCategory({
        ...menusByCategory,
        [newCategory.id]: [],
      })
      setShowCategoryModal(false)
      resetCategory()
    } catch (err) {
      console.error('Error creating category:', err)
      alert('Erreur lors de la création de la catégorie')
    } finally {
      setSavingCategory(false)
    }
  }

  const handleOpenMenuModal = (categoryId = null) => {
    setSelectedCategoryForMenu(categoryId)
    setEditingMenu(null)
    const defaultValues = {
      name: '',
      category_id: categoryId || '',
      is_active: true,
    }
    resetMenu(defaultValues)
    if (categoryId) {
      // S'assurer que la catégorie est bien sélectionnée
      setTimeout(() => {
        setMenuValue('category_id', categoryId)
      }, 0)
    }
    setShowMenuModal(true)
  }

  const handleEditMenu = (menu, categoryId) => {
    setEditingMenu(menu)
    setSelectedCategoryForMenu(categoryId)
    resetMenu({
      name: menu.name || '',
      category_id: categoryId || '',
      is_active: menu.is_active !== undefined ? menu.is_active : true,
    })
    setShowMenuModal(true)
  }

  const handleCreateOrUpdateMenu = async (data) => {
    if (!isOrganizer && !isSuperAdmin) {
      alert('Vous n\'avez pas les permissions nécessaires')
      return
    }

    if (categories.length === 0) {
      alert('Vous devez d\'abord créer une catégorie avant d\'ajouter un menu')
      setShowMenuModal(false)
      setShowCategoryModal(true)
      return
    }

    setSavingMenu(true)
    try {
      const menuData = {
        category_id: data.category_id,
        name: data.name.trim(),
        is_active: data.is_active,
      }

      if (editingMenu) {
        // Mise à jour
        const updatedMenu = await menusService.updateMenu(editingMenu.id, menuData)
        setMenusByCategory({
          ...menusByCategory,
          [data.category_id]: menusByCategory[data.category_id].map(m =>
            m.id === editingMenu.id ? updatedMenu : m
          ),
        })
      } else {
        // Création
        const newMenu = await menusService.createMenu(menuData)
        setMenusByCategory({
          ...menusByCategory,
          [data.category_id]: [...(menusByCategory[data.category_id] || []), newMenu],
        })
        // Initialiser le compteur à 0 pour le nouveau menu
        setMenuSelectionCounts({
          ...menuSelectionCounts,
          [newMenu.id]: 0,
        })
      }

      setShowMenuModal(false)
      setEditingMenu(null)
      setSelectedCategoryForMenu(null)
      resetMenu()
    } catch (err) {
      console.error('Error saving menu:', err)
      alert('Erreur lors de la sauvegarde du menu')
    } finally {
      setSavingMenu(false)
    }
  }

  const handleViewMenuGuests = async (menu) => {
    setSelectedMenu(menu)
    setShowGuestsModal(true)
    setLoadingGuests(true)
    setMenuGuests([])

    try {
      const guests = await menusService.getGuestsByMenu(menu.id)
      setMenuGuests(guests || [])
    } catch (err) {
      console.error('Error fetching menu guests:', err)
      alert('Erreur lors du chargement des invités')
    } finally {
      setLoadingGuests(false)
    }
  }

  const isOrganizer = userRole?.roles?.name === 'organizer' || userRole?.role?.name === 'organizer'
  const isSuperAdmin = userRole?.roles?.name === 'super_admin' || userRole?.role?.name === 'super_admin'

  if (loading) {
    return (
      <DashboardLayout>
        <Loading />
      </DashboardLayout>
    )
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-red-600">{error}</p>
          <Link to="/events" className="text-primary-600 hover:underline mt-4 inline-block">
            Retour aux événements
          </Link>
        </div>
      </DashboardLayout>
    )
  }

  const totalMenus = Object.values(menusByCategory).reduce((sum, menus) => sum + menus.length, 0)
  const activeMenus = Object.values(menusByCategory).reduce(
    (sum, menus) => sum + menus.filter(m => m.is_active).length,
    0
  )

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to={`/events/${eventId}`}
              className="text-gray-600 hover:text-gray-900 transition-colors"
            >
              <FaArrowLeft className="text-xl" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Gestion des Menus</h1>
              {event && (
                <p className="text-gray-600 mt-1">{event.title}</p>
              )}
            </div>
          </div>
          {(isOrganizer || isSuperAdmin) && (
            <div className="flex gap-3">
              <Button 
                variant="outline"
                onClick={() => setShowCategoryModal(true)}
              >
                <FaList className="mr-2" />
                Nouvelle Catégorie
              </Button>
              <Button 
                variant="primary"
                onClick={() => handleOpenMenuModal()}
              >
                <FaPlus className="mr-2" />
                Nouveau Menu
              </Button>
            </div>
          )}
        </div>

        {/* Statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-primary-100 rounded-lg">
                <FaList className="text-primary-600 text-xl" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Catégories</p>
                <p className="text-2xl font-bold text-gray-900">{categories.length}</p>
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-secondary-100 rounded-lg">
                <FaUtensils className="text-secondary-600 text-xl" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Menus</p>
                <p className="text-2xl font-bold text-gray-900">{totalMenus}</p>
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <FaCheckCircle className="text-green-600 text-xl" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Menus Actifs</p>
                <p className="text-2xl font-bold text-gray-900">{activeMenus}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Liste des catégories et menus */}
        {categories.length === 0 ? (
          <Card>
            <div className="text-center py-12">
              <FaUtensils className="text-6xl text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Aucune catégorie créée
              </h3>
              <p className="text-gray-600 mb-6">
                Commencez par créer une catégorie (ex: Nourriture, Boissons) puis ajoutez des menus.
              </p>
              {(isOrganizer || isSuperAdmin) && (
                <div className="flex gap-3 justify-center">
                  <Button 
                    variant="primary"
                    onClick={() => setShowCategoryModal(true)}
                  >
                    <FaList className="mr-2" />
                    Créer une Catégorie
                  </Button>
                </div>
              )}
            </div>
          </Card>
        ) : (
          <div className="space-y-6">
            {categories.map((category, categoryIndex) => {
              const menus = menusByCategory[category.id] || []
              return (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: categoryIndex * 0.1 }}
                >
                  <Card>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary-100 rounded-lg">
                          <FaList className="text-primary-600" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">{category.name}</h3>
                          <p className="text-sm text-gray-600">
                            {menus.length} menu{menus.length !== 1 ? 'x' : ''}
                          </p>
                        </div>
                      </div>
                      {(isOrganizer || isSuperAdmin) && (
                        <div className="flex gap-2">
                          <Link to={`/events/${eventId}/menus/categories/${category.id}/edit`}>
                            <button className="p-2 text-gray-600 hover:text-primary-600 transition-colors">
                              <FaEdit />
                            </button>
                          </Link>
                          <button
                            onClick={() => handleDeleteCategory(category.id)}
                            className="p-2 text-gray-600 hover:text-red-600 transition-colors"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Liste des menus de la catégorie */}
                    {menus.length === 0 ? (
                      <div className="text-center py-6 border-t border-gray-200">
                        <p className="text-gray-500 text-sm mb-3">Aucun menu dans cette catégorie</p>
                        {(isOrganizer || isSuperAdmin) && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleOpenMenuModal(category.id)}
                            className="w-full mt-2"
                          >
                            <FaPlus className="mr-2" />
                            Ajouter un menu
                          </Button>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-2 border-t border-gray-200 pt-4">
                        {menus.map((menu) => (
                          <div
                            key={menu.id}
                            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                          >
                            <div className="flex items-center gap-3 flex-1">
                              <FaUtensils className="text-gray-400" />
                              <div className="flex-1">
                                <p className="font-medium text-gray-900">{menu.name}</p>
                                <div className="flex items-center gap-3 mt-1">
                                  {menu.is_active ? (
                                    <span className="text-xs text-green-600 flex items-center gap-1">
                                      <FaCheckCircle /> Actif
                                    </span>
                                  ) : (
                                    <span className="text-xs text-gray-500 flex items-center gap-1">
                                      <FaTimesCircle /> Inactif
                                    </span>
                                  )}
                                  <button
                                    onClick={() => handleViewMenuGuests(menu)}
                                    className="text-xs text-primary-600 hover:text-primary-800 font-medium flex items-center gap-1 transition-colors"
                                    title="Voir les invités qui ont choisi ce menu"
                                  >
                                    <FaUsers />
                                    <span>{menuSelectionCounts[menu.id] || 0} sélection{menuSelectionCounts[menu.id] !== 1 ? 's' : ''}</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                            {(isOrganizer || isSuperAdmin) && (
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleToggleMenuActive(menu.id, category.id, menu.is_active)}
                                  className={`p-2 rounded transition-colors ${
                                    menu.is_active
                                      ? 'text-green-600 hover:bg-green-50'
                                      : 'text-gray-400 hover:bg-gray-100'
                                  }`}
                                  title={menu.is_active ? 'Désactiver' : 'Activer'}
                                >
                                  {menu.is_active ? <FaCheckCircle /> : <FaTimesCircle />}
                                </button>
                                <button
                                  onClick={() => handleEditMenu(menu, category.id)}
                                  className="p-2 text-gray-600 hover:text-primary-600 transition-colors"
                                >
                                  <FaEdit />
                                </button>
                                <button
                                  onClick={() => handleDeleteMenu(menu.id, category.id)}
                                  className="p-2 text-gray-600 hover:text-red-600 transition-colors"
                                >
                                  <FaTrash />
                                </button>
                              </div>
                            )}
                          </div>
                        ))}
                        {(isOrganizer || isSuperAdmin) && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleOpenMenuModal(category.id)}
                            className="w-full mt-2"
                          >
                            <FaPlus className="mr-2" />
                            Ajouter un menu
                          </Button>
                        )}
                      </div>
                    )}
                  </Card>
                </motion.div>
              )
            })}
          </div>
        )}

        {/* Modal de création/édition de catégorie */}
        <AnimatePresence>
          {showCategoryModal && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
                onClick={() => {
                  setShowCategoryModal(false)
                  resetCategory()
                }}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-white rounded-lg p-6 max-w-md w-full"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold text-gray-900">Nouvelle Catégorie</h2>
                    <button
                      onClick={() => {
                        setShowCategoryModal(false)
                        resetCategory()
                      }}
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <FaTimes className="text-xl" />
                    </button>
                  </div>

                  <form onSubmit={handleSubmitCategory(handleCreateCategory)} className="space-y-4">
                    <div>
                      <label htmlFor="category-name" className="block text-sm font-medium text-gray-700 mb-2">
                        Nom de la catégorie <span className="text-red-500">*</span>
                      </label>
                      <Input
                        id="category-name"
                        name="name"
                        type="text"
                        placeholder="Ex: Nourriture, Boissons, Desserts..."
                        {...registerCategory('name')}
                        error={categoryErrors.name?.message}
                      />
                      {categoryErrors.name && (
                        <p className="mt-1 text-sm text-red-600">{categoryErrors.name.message}</p>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-4 border-t">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setShowCategoryModal(false)
                          resetCategory()
                        }}
                      >
                        Annuler
                      </Button>
                      <Button type="submit" variant="primary" disabled={savingCategory}>
                        <FaSave className="mr-2" />
                        {savingCategory ? 'Création...' : 'Créer'}
                      </Button>
                    </div>
                  </form>
                </motion.div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Modal de création/édition de menu */}
        <AnimatePresence>
          {showMenuModal && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
                onClick={() => {
                  setShowMenuModal(false)
                  setEditingMenu(null)
                  setSelectedCategoryForMenu(null)
                  resetMenu()
                }}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-white rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold text-gray-900">
                      {editingMenu ? 'Modifier le Menu' : 'Nouveau Menu'}
                    </h2>
                    <button
                      onClick={() => {
                        setShowMenuModal(false)
                        setEditingMenu(null)
                        setSelectedCategoryForMenu(null)
                        resetMenu()
                      }}
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <FaTimes className="text-xl" />
                    </button>
                  </div>

                  <form onSubmit={handleSubmitMenu(handleCreateOrUpdateMenu)} className="space-y-4">
                    {categories.length === 0 && (
                      <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <p className="text-yellow-800 text-sm mb-3">
                          Vous devez d'abord créer une catégorie avant d'ajouter un menu.
                        </p>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setShowMenuModal(false)
                            setShowCategoryModal(true)
                          }}
                        >
                          Créer une catégorie
                        </Button>
                      </div>
                    )}

                    {/* Catégorie */}
                    <div>
                      <label htmlFor="menu-category" className="block text-sm font-medium text-gray-700 mb-2">
                        Catégorie <span className="text-red-500">*</span>
                      </label>
                      <select
                        id="menu-category"
                        {...registerMenu('category_id')}
                        className={`
                          w-full px-4 py-2 border rounded-lg
                          focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
                          transition-all duration-200
                          ${menuErrors.category_id ? 'border-red-500' : 'border-gray-300'}
                        `}
                        disabled={categories.length === 0}
                      >
                        <option value="">Sélectionner une catégorie</option>
                        {categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                      {menuErrors.category_id && (
                        <p className="mt-1 text-sm text-red-600">{menuErrors.category_id.message}</p>
                      )}
                    </div>

                    {/* Nom du menu */}
                    <div>
                      <label htmlFor="menu-name" className="block text-sm font-medium text-gray-700 mb-2">
                        Nom du menu <span className="text-red-500">*</span>
                      </label>
                      <Input
                        id="menu-name"
                        name="name"
                        type="text"
                        placeholder="Ex: Poulet rôti, Poisson grillé, Salade César..."
                        {...registerMenu('name')}
                        error={menuErrors.name?.message}
                      />
                      {menuErrors.name && (
                        <p className="mt-1 text-sm text-red-600">{menuErrors.name.message}</p>
                      )}
                    </div>

                    {/* Statut actif/inactif */}
                    <div>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          {...registerMenu('is_active')}
                          className="w-5 h-5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                        />
                        <div>
                          <span className="text-sm font-medium text-gray-700">Menu actif</span>
                          <p className="text-xs text-gray-500">
                            Les menus inactifs ne seront pas visibles pour les invités lors de la sélection
                          </p>
                        </div>
                      </label>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-3 pt-4 border-t">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          setShowMenuModal(false)
                          setEditingMenu(null)
                          setSelectedCategoryForMenu(null)
                          resetMenu()
                        }}
                      >
                        Annuler
                      </Button>
                      <Button type="submit" variant="primary" disabled={savingMenu || categories.length === 0}>
                        <FaSave className="mr-2" />
                        {savingMenu ? 'Enregistrement...' : editingMenu ? 'Modifier' : 'Créer'}
                      </Button>
                    </div>
                  </form>
                </motion.div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Modal de liste des invités pour un menu */}
        <AnimatePresence>
          {showGuestsModal && selectedMenu && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
                onClick={() => {
                  setShowGuestsModal(false)
                  setSelectedMenu(null)
                  setMenuGuests([])
                }}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-white rounded-lg p-6 max-w-3xl w-full max-h-[90vh] overflow-y-auto"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">Invités ayant choisi</h2>
                      <p className="text-gray-600 mt-1">{selectedMenu.name}</p>
                    </div>
                    <button
                      onClick={() => {
                        setShowGuestsModal(false)
                        setSelectedMenu(null)
                        setMenuGuests([])
                      }}
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <FaTimes className="text-xl" />
                    </button>
                  </div>

                  {loadingGuests ? (
                    <div className="flex justify-center py-8">
                      <Loading />
                    </div>
                  ) : menuGuests.length === 0 ? (
                    <div className="text-center py-12">
                      <FaUsers className="text-6xl text-gray-300 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        Aucun invité n'a choisi ce menu
                      </h3>
                      <p className="text-gray-600">
                        Aucun invité n'a encore sélectionné ce menu.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="mb-4 p-3 bg-primary-50 rounded-lg">
                        <p className="text-sm text-gray-600">
                          <span className="font-semibold text-primary-600">{menuGuests.length}</span> invité{menuGuests.length > 1 ? 's' : ''} {menuGuests.length > 1 ? 'ont' : 'a'} choisi ce menu
                        </p>
                      </div>

                      <div className="space-y-2">
                        {menuGuests.map((guest) => (
                          <Card key={guest.id} className="hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-4 flex-1">
                                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                                  <span className="text-primary-600 font-semibold">
                                    {guest.full_name.charAt(0).toUpperCase()}
                                  </span>
                                </div>
                                <div className="flex-1">
                                  <p className="font-medium text-gray-900">{guest.full_name}</p>
                                  <div className="flex items-center gap-4 mt-1">
                                    {guest.phone && (
                                      <div className="flex items-center gap-1 text-sm text-gray-600">
                                        <FaPhone className="text-xs" />
                                        <span>{guest.phone}</span>
                                      </div>
                                    )}
                                    {guest.table && (
                                      <div className="flex items-center gap-1 text-sm text-gray-600">
                                        <FaTable className="text-xs" />
                                        <span>{guest.table.name}</span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                {guest.confirmed ? (
                                  <span className="flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                    <FaCheckCircle />
                                    <span>Confirmé</span>
                                  </span>
                                ) : (
                                  <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded">
                                    <FaTimesCircle />
                                    <span>Non confirmé</span>
                                  </span>
                                )}
                                {guest.has_entered ? (
                                  <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
                                    <FaCheckCircle />
                                    <span>Entré</span>
                                  </span>
                                ) : (
                                  <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded">
                                    <FaTimesCircle />
                                    <span>Non entré</span>
                                  </span>
                                )}
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  )
}

export default MenusListPage
