import { CircleCheck, CircleX, Info, TriangleAlert, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import type { StatusTone } from '@/components/ui/status-pill'
import { copy } from '@/copy/id'
import { cn } from '@/lib/cn'

type ToastTone = Exclude<StatusTone, 'neutral'>

const icons = {
  info: Info,
  warning: TriangleAlert,
  success: CircleCheck,
  danger: CircleX,
}

const tones: Record<ToastTone, string> = {
  info: 'text-info',
  warning: 'text-warning',
  success: 'text-success',
  danger: 'text-danger',
}

type Props = {
  message: string
  tone?: ToastTone
  actionLabel?: string
  onAction?: () => void
  onDismiss: () => void
  className?: string
}

export function Toast({ message, tone = 'success', actionLabel, onAction, onDismiss, className }: Props) {
  const dismissRef = useRef(onDismiss)
  const ToastIcon = icons[tone]
  const duration = actionLabel && onAction ? 8000 : 4000

  useEffect(() => {
    dismissRef.current = onDismiss
  }, [onDismiss])

  useEffect(() => {
    const timer = window.setTimeout(() => dismissRef.current(), duration)
    return () => window.clearTimeout(timer)
  }, [duration, message])

  const handleAction = () => {
    onAction?.()
    dismissRef.current()
  }

  return (
    <div className={cn('pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center sm:left-auto sm:right-6', className)}>
      <div className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-card border border-border bg-surface p-3 shadow-card" role="status" aria-live="polite">
        <ToastIcon className={cn('h-5 w-5 shrink-0', tones[tone])} aria-hidden />
        <p className="min-w-0 flex-1 text-sm text-text">{message}</p>
        {actionLabel && onAction ? (
          <Button variant="ghost" className="shrink-0 px-2 text-primary" onClick={handleAction}>
            {actionLabel}
          </Button>
        ) : null}
        <Button variant="ghost" className="shrink-0 px-2" onClick={onDismiss} aria-label={copy.app.close}>
          <X className="h-5 w-5" aria-hidden />
        </Button>
      </div>
    </div>
  )
}
