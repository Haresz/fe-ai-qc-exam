import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from './use-auth'
import { copy } from '@/copy/id'

export function ProtectedRoute() {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return <div className="p-6 text-sm text-[var(--color-text-muted)]">{copy.app.loading}</div>
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}

export function PublicOnlyRoute() {
  const { user, isLoading } = useAuth()
  if (isLoading) {
    return <div className="p-6 text-sm text-[var(--color-text-muted)]">{copy.app.loading}</div>
  }
  if (user) return <Navigate to="/exams" replace />
  return <Outlet />
}
