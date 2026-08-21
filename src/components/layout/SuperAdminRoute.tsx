import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { ADMIN_EMAIL } from '../../firebase/config'

export function SuperAdminRoute({ children }: { children: ReactNode }) {
  const { currentUser, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-ferro-50 dark:bg-ferro-950">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-orange-500 border-t-transparent" />
      </div>
    )
  }

  if (!currentUser) return <Navigate to="/login" replace />
  if (!ADMIN_EMAIL || currentUser.email !== ADMIN_EMAIL) return <Navigate to="/" replace />

  return <>{children}</>
}
