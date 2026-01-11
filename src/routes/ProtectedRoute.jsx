import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import Loading from '../components/common/Loading'

const ProtectedRoute = ({ children, requiredRole = null }) => {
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

  if (requiredRole) {
    const roleName = userRole?.roles?.name
    if (roleName !== requiredRole && roleName !== 'super_admin') {
      return <Navigate to="/dashboard" replace />
    }
  }

  return children
}

export default ProtectedRoute
