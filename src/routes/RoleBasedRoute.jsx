import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import Loading from '../components/common/Loading'

const RoleBasedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading, userRole } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/auth/login" replace />
  }

  const roleName = userRole?.roles?.name
  
  // Super admin a accès à tout
  if (roleName === 'super_admin') {
    return children
  }

  // Vérifier si le rôle de l'utilisateur est autorisé
  if (!allowedRoles.includes(roleName)) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}

export default RoleBasedRoute
