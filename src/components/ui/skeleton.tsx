import { copy } from '@/copy/id'
import { cn } from '@/lib/cn'

type Props = {
  lines?: number
  className?: string
}

export function Skeleton({ lines = 3, className }: Props) {
  return (
    <div className={cn('space-y-3 rounded-card border border-border bg-surface p-4 md:p-6', className)} role="status" aria-label={copy.app.loading}>
      <span className="sr-only">{copy.app.loading}</span>
      {Array.from({ length: lines }, (_, index) => (
        <span
          key={index}
          aria-hidden="true"
          className={cn(
            'block h-4 animate-pulse rounded-full bg-border motion-reduce:animate-none',
            index === lines - 1 ? 'w-2/3' : 'w-full',
          )}
        />
      ))}
    </div>
  )
}
