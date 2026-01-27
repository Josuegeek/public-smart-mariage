import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import Button from '../common/Button'
import {
  FaHome,
  FaCalendarAlt,
  FaUsers,
  FaQrcode,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaUser,
  FaCog,
  FaGlobe,
} from 'react-icons/fa'
import { motion, AnimatePresence } from 'framer-motion'

const menuItems = [
  { path: '/dashboard', icon: FaHome, label: 'Dashboard' },
  { path: '/events', icon: FaCalendarAlt, label: 'Événements' },
  { path: '/guests', icon: FaUsers, label: 'Invités' },
  { path: '/invitations', icon: FaQrcode, label: 'Invitations' },
  { path: '/profile', icon: FaUser, label: 'Profil' },
]

function DashboardLayout({ children }) {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, userRole, signOut } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-gray-900 flex">
      {/* Effets lumineux subtils */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-purple-500/5 rounded-full filter blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full filter blur-3xl"></div>
      </div>

      {/* Sidebar Desktop */}
      <aside className="hidden md:flex md:flex-shrink-0 relative z-10">
        <div className="w-64 bg-gray-800/80 backdrop-blur-md border-r border-gray-700/50 flex flex-col">
          {/* Logo */}
          <div className="h-16 flex items-center justify-center border-b border-gray-700/50">
            <Link to="/dashboard" className="text-2xl font-bold text-white hover:text-purple-400 transition-colors">
              Smart Invitation
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {/* Lien Accueil */}
            <Link
              to="/"
              className="flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-gray-300 hover:bg-gray-700/50 hover:text-purple-400"
            >
              <FaGlobe className="w-5 h-5" />
              <span>Accueil</span>
            </Link>
            
            {menuItems.map((item) => {
              const Icon = item.icon
              const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/')
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200
                    ${isActive
                      ? 'bg-gradient-to-r from-purple-600/20 to-pink-600/20 text-purple-400 font-medium border border-purple-500/30'
                      : 'text-gray-300 hover:bg-gray-700/50 hover:text-purple-400'
                    }
                  `}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </nav>

          {/* User Info & Logout */}
          <div className="border-t border-gray-700/50 p-4">
            <div className="flex items-center gap-3 mb-4">
              {userRole?.organizer?.profile_image ? (
                <img
                  src={userRole.organizer.profile_image}
                  alt={userRole.organizer.name}
                  className="w-10 h-10 rounded-full object-cover border-2 border-gray-600"
                />
              ) : (
                <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                  <FaUser className="text-white" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  {userRole?.organizer?.name || user?.email}
                </p>
                <p className="text-xs text-gray-400 truncate">{user?.email}</p>
              </div>
            </div>
            <Link
              to="/profile"
              className="block mb-2"
            >
              <Button
                variant="ghost"
                className="flex flex-row w-full justify-start items-center text-gray-300 hover:text-purple-400 hover:bg-gray-700/50"
              >
                <FaCog className="mr-2" />
                Mon Profil
              </Button>
            </Link>
            <Button
              variant="ghost"
              onClick={handleSignOut}
              className="flex flex-row w-full justify-start items-center text-gray-300 hover:text-red-400 hover:bg-red-900/20"
            >
              <FaSignOutAlt className="mr-2" />
              Déconnexion
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 md:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-64 bg-gray-800/90 backdrop-blur-md z-50 md:hidden flex flex-col shadow-2xl shadow-purple-500/25 border-r border-gray-700/50"
            >
              <div className="h-16 flex items-center justify-between px-4 border-b border-gray-700/50">
                <Link to="/dashboard" className="text-xl font-bold text-white hover:text-purple-400 transition-colors">
                  Smart Invitation
                </Link>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="text-gray-400 hover:text-purple-400 transition-colors"
                >
                  <FaTimes className="w-6 h-6" />
                </button>
              </div>

              <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
                {/* Lien Accueil */}
                <Link
                  to="/"
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-gray-300 hover:bg-gray-700/50 hover:text-purple-400"
                >
                  <FaGlobe className="w-5 h-5" />
                  <span>Accueil</span>
                </Link>
                
                {menuItems.map((item) => {
                  const Icon = item.icon
                  const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/')
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setSidebarOpen(false)}
                      className={`
                        flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200
                        ${isActive
                          ? 'bg-gradient-to-r from-purple-600/20 to-pink-600/20 text-purple-400 font-medium border border-purple-500/30'
                          : 'text-gray-300 hover:bg-gray-700/50 hover:text-purple-400'
                        }
                      `}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{item.label}</span>
                    </Link>
                  )
                })}
              </nav>

              <div className="border-t border-gray-700/50 p-4">
                <div className="flex items-center gap-3 mb-4">
                  {userRole?.organizer?.profile_image ? (
                    <img
                      src={userRole.organizer.profile_image}
                      alt={userRole.organizer.name}
                      className="w-10 h-10 rounded-full object-cover border-2 border-gray-600"
                    />
                  ) : (
                    <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                      <FaUser className="text-white" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {userRole?.organizer?.name || user?.email}
                    </p>
                    <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                  </div>
                </div>
                <Link
                  to="/profile"
                  onClick={() => setSidebarOpen(false)}
                  className="block mb-2"
                >
                  <Button
                    variant="ghost"
                    className="flex flex-row w-full justify-start items-center text-gray-300 hover:text-purple-400 hover:bg-gray-700/50"
                  >
                    <FaCog className="mr-2" />
                    Mon Profil
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  onClick={handleSignOut}
                  className="flex flex-row w-full justify-start items-center text-gray-300 hover:text-red-400 hover:bg-red-900/20"
                >
                  <FaSignOutAlt className="mr-2" />
                  Déconnexion
                </Button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden relative z-10">
        {/* Mobile Header */}
        <header className="md:hidden bg-gray-800/80 backdrop-blur-md border-b border-gray-700/50 px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-gray-300 hover:text-purple-400 transition-colors"
          >
            <FaBars className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="text-xl font-bold text-white hover:text-purple-400 transition-colors">
              Smart Invitation
            </Link>
            <Link
              to="/"
              className="text-gray-400 hover:text-purple-400 transition-colors"
              title="Retour à l'accueil"
            >
              <FaGlobe className="w-5 h-5" />
            </Link>
          </div>
          <div className="w-6" /> {/* Spacer */}
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}

export default DashboardLayout
