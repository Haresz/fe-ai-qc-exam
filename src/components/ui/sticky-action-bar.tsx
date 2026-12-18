import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Props = {
  summary: ReactNode
  actions: ReactNode
  className?: string
}

export function StickyActionBar({ summary, actions, className }: Props) {
  return (
    <div className={cn('sticky bottom-0 z-10 -mx-4 border-t border-border bg-bg px-4 py-4', className)}>
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm text-text-muted">{summary}</div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">{actions}</div>
      </div>
    </div>
  )
}
