import { Navigate, useLocation } from 'react-router-dom'
import { hasAccess, getUserAccessLevel } from '../config/routeAccess'

interface ProtectedRouteProps {
    children: React.ReactNode
}

function ProtectedRoute({ children }: ProtectedRouteProps) {
    const isAuthenticated = localStorage.getItem('isAuthenticated') === 'true'
    const location = useLocation()
    const userAccessLevel = getUserAccessLevel()

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />
    }

    // Check if user has access to this route
    if (userAccessLevel !== null && !hasAccess(location.pathname, userAccessLevel)) {
        return <Navigate to="/dashboard" replace />
    }

    return <>{children}</>
}

export default ProtectedRoute
