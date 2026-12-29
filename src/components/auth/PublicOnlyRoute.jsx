import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import AuthLoadingScreen from './AuthLoadingScreen'

function PublicOnlyRoute({ children }) {
  const { session, loading } = useAuth()
  const location = useLocation()

  if (loading) return <AuthLoadingScreen />
  if (session) {
    const from = location.state?.from
    const target = from ? `${from.pathname}${from.search ?? ''}${from.hash ?? ''}` : '/dashboard'
    return <Navigate to={target} replace />
  }
  return children
}

export default PublicOnlyRoute
