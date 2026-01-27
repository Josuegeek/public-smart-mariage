import { Link, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Button from '../common/Button'
import { useAuth } from '../../contexts/AuthContext'
import { FaBars, FaTimes } from 'react-icons/fa'

function Header() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Vérifier si on est sur la landing page, les pages légales ou les pages modèles pour le mode dark
  const isLandingPage = location.pathname === '/' || 
                         location.pathname === '/privacy' || 
                         location.pathname === '/terms' ||
                         location.pathname === '/models' ||
                         location.pathname.startsWith('/models/')

  const handleNavClick = (e, targetId) => {
    // Si on est sur la page d'accueil, on scroll vers la section
    if (location.pathname === '/') {
      e.preventDefault()
      const element = document.getElementById(targetId)
      if (element) {
        const headerOffset = 80 // Hauteur du header sticky
        const elementPosition = element.getBoundingClientRect().top
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        })
        setMobileMenuOpen(false)
      }
    }
    // Sinon, on navigue vers la page d'accueil avec l'ancre
    else {
      // Le Link gérera la navigation
      setMobileMenuOpen(false)
    }
  }

  return (
    <header className={`${isLandingPage ? 'bg-gray-900/80 backdrop-blur-md border-b border-gray-700/50' : 'bg-white'} shadow-sm sticky top-0 z-50`}>
      <nav className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className={`text-2xl font-bold ${isLandingPage ? 'text-white hover:text-purple-400' : 'text-primary-600 hover:text-primary-700'} transition-colors`}>
            Smart Invitation
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <Link 
              to="/" 
              className={`${isLandingPage ? 'text-gray-300 hover:text-purple-400' : 'text-gray-700 hover:text-primary-600'} transition-colors`}
              onClick={(e) => {
                if (location.pathname === '/') {
                  e.preventDefault()
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }
              }}
            >
              Accueil
            </Link>
            <Link 
              to="/#features" 
              className={`${isLandingPage ? 'text-gray-300 hover:text-purple-400' : 'text-gray-700 hover:text-primary-600'} transition-colors`}
              onClick={(e) => handleNavClick(e, 'features')}
            >
              Fonctionnalités
            </Link>
            <Link 
              to="/#testimonials" 
              className={`${isLandingPage ? 'text-gray-300 hover:text-purple-400' : 'text-gray-700 hover:text-primary-600'} transition-colors`}
              onClick={(e) => handleNavClick(e, 'testimonials')}
            >
              Témoignages
            </Link>
            <Link 
              to="/#about" 
              className={`${isLandingPage ? 'text-gray-300 hover:text-purple-400' : 'text-gray-700 hover:text-primary-600'} transition-colors`}
              onClick={(e) => handleNavClick(e, 'about')}
            >
              À propos
            </Link>
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button variant={isLandingPage ? "secondary" : "primary"}>Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/auth/login">
                  <Button variant={isLandingPage ? "ghost" : "ghost"} className={isLandingPage ? "text-white hover:text-purple-400 hover:bg-white/10" : ""}>Connexion</Button>
                </Link>
                <Link to="/auth/signup">
                  <Button variant={isLandingPage ? "secondary" : "primary"} className={isLandingPage ? "bg-white text-purple-600 hover:bg-gray-100" : ""}>Créer un compte</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className={`md:hidden ${isLandingPage ? 'text-gray-300 hover:text-purple-400' : 'text-gray-700'}`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <FaTimes className="w-6 h-6" /> : <FaBars className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden mt-4 pb-4 space-y-3"
            >
              <Link
                to="/"
                className={`block ${isLandingPage ? 'text-gray-300 hover:text-purple-400' : 'text-gray-700 hover:text-primary-600'} transition-colors`}
                onClick={(e) => {
                  if (location.pathname === '/') {
                    e.preventDefault()
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }
                  setMobileMenuOpen(false)
                }}
              >
                Accueil
              </Link>
              <Link
                to="/#features"
                className={`block ${isLandingPage ? 'text-gray-300 hover:text-purple-400' : 'text-gray-700 hover:text-primary-600'} transition-colors`}
                onClick={(e) => handleNavClick(e, 'features')}
              >
                Fonctionnalités
              </Link>
              <Link
                to="/#testimonials"
                className={`block ${isLandingPage ? 'text-gray-300 hover:text-purple-400' : 'text-gray-700 hover:text-primary-600'} transition-colors`}
                onClick={(e) => handleNavClick(e, 'testimonials')}
              >
                Témoignages
              </Link>
              <Link
                to="/#about"
                className={`block ${isLandingPage ? 'text-gray-300 hover:text-purple-400' : 'text-gray-700 hover:text-primary-600'} transition-colors`}
                onClick={(e) => handleNavClick(e, 'about')}
              >
                À propos
              </Link>
              {isAuthenticated ? (
                <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant={isLandingPage ? "secondary" : "primary"} className="w-full">Dashboard</Button>
                </Link>
              ) : (
                <>
                  <Link to="/auth/login" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant={isLandingPage ? "ghost" : "ghost"} className={`w-full ${isLandingPage ? "text-white hover:text-purple-400 hover:bg-white/10" : ""}`}>Connexion</Button>
                  </Link>
                  <Link to="/auth/signup" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant={isLandingPage ? "secondary" : "primary"} className={`w-full ${isLandingPage ? "bg-white text-purple-600 hover:bg-gray-100" : ""}`}>Créer un compte</Button>
                  </Link>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  )
}

export default Header
