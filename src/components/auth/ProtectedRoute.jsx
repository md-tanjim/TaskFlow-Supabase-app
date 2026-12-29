import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import AuthLoadingScreen from './AuthLoadingScreen'

function ProtectedRoute({ children }) {
  const { session, loading } = useAuth()
  const location = useLocation()

  if (loading) return <AuthLoadingScreen />
  if (!session) return <Navigate to="/login" replace state={{ from: location }} />
  return children
}

export default ProtectedRoute
