import { Circle, CircleCheck, CircleX, Info, TriangleAlert } from 'lucide-react'
import type { ComponentType } from 'react'
import { cn } from '@/lib/cn'

export type StatusTone = 'neutral' | 'info' | 'warning' | 'success' | 'danger'

type Icon = ComponentType<{ className?: string; 'aria-hidden'?: boolean }>

const tones: Record<StatusTone, { classes: string; icon: Icon }> = {
  neutral: { classes: 'border-border bg-bg text-text-muted', icon: Circle },
  info: { classes: 'border-transparent bg-info-soft text-info', icon: Info },
  warning: { classes: 'border-transparent bg-warning-soft text-warning', icon: TriangleAlert },
  success: { classes: 'border-transparent bg-success-soft text-success', icon: CircleCheck },
  danger: { classes: 'border-transparent bg-danger-soft text-danger', icon: CircleX },
}

type Props = {
  label: string
  tone?: StatusTone
  className?: string
}

export function StatusPill({ label, tone = 'neutral', className }: Props) {
  const { classes, icon: StatusIcon } = tones[tone]
  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-2 rounded-full border px-3 py-1 text-sm font-semibold leading-5',
        classes,
        className,
      )}
    >
      <StatusIcon className="h-5 w-5 shrink-0" aria-hidden />
      <span>{label}</span>
    </span>
  )
}
