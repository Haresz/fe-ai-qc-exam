import type { ReactNode } from 'react'
import { copy } from '@/copy/id'
import { Button } from '@/components/ui/button'

type Props = {
  isLoading: boolean
  error: unknown
  isEmpty?: boolean
  onRetry?: () => void
  loading?: ReactNode
  empty?: ReactNode
  children: ReactNode
}

export function QueryBoundary({ isLoading, error, isEmpty, onRetry, loading, empty, children }: Props) {
  if (isLoading) {
    return <>{loading ?? <p className="p-4 text-sm text-[var(--color-text-muted)]">{copy.app.loading}</p>}</>
  }
  if (error) {
    const message = error instanceof Error ? error.message : copy.errors.generic
    return (
      <div className="rounded-[var(--radius)] border border-[var(--color-danger-soft)] bg-[var(--color-danger-soft)] p-4" role="alert">
        <p className="text-sm text-[var(--color-danger)]">{message}</p>
        {onRetry ? (
          <Button variant="secondary" className="mt-3" onClick={onRetry}>
            {copy.app.retry}
          </Button>
        ) : null}
      </div>
    )
  }
  if (isEmpty) {
    return <>{empty ?? null}</>
  }
  return <>{children}</>
}
