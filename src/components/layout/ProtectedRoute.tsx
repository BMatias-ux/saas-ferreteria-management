import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { ROLE_HOME, ROUTE_PERMISSIONS } from '../../config/roles'
import LockedScreen from '../../pages/LockedScreen'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { currentUser, loading, needsOnboarding, tenant, profile } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-ferro-50 dark:bg-ferro-950">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-orange-500 border-t-transparent" />
      </div>
    )
  }

  if (!currentUser) return <Navigate to="/login" replace />
  if (needsOnboarding) return <Navigate to="/onboarding" replace />
  if (!tenant || !profile) {
    return (
      <div className="flex h-screen items-center justify-center bg-ferro-50 dark:bg-ferro-950">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-orange-500 border-t-transparent" />
      </div>
    )
  }

  if (tenant.status === 'locked') {
    return <LockedScreen />
  }

  const allowedRoles = ROUTE_PERMISSIONS[location.pathname]
  if (allowedRoles && !allowedRoles.includes(profile.role)) {
    return <Navigate to={ROLE_HOME[profile.role]} replace />
  }

  return <>{children}</>
}
