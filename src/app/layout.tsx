import { Outlet } from 'react-router-dom'
import { useAuth } from './use-auth'
import { copy } from '@/copy/id'
import { Button } from '@/components/ui/button'

export function AppLayout() {
  const { user, signOut } = useAuth()
  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      <header className="border-b border-[var(--color-border)] bg-white">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-4 px-4 py-3">
          <div>
            <p className="text-base font-bold text-[var(--color-text)]">{copy.app.name}</p>
            <p className="hidden text-sm text-[var(--color-text-muted)] sm:block">{copy.app.tagline}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-[var(--color-text-muted)] sm:block">{user?.email}</span>
            <Button variant="secondary" onClick={() => void signOut()}>
              {copy.app.logout}
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1120px] px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
