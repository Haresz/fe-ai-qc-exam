import { cn } from '@/lib/cn'

type Tone = 'neutral' | 'info' | 'warning' | 'success' | 'danger'

const tones: Record<Tone, string> = {
  neutral: 'bg-[var(--color-bg)] text-[var(--color-text-muted)] border-[var(--color-border)]',
  info: 'bg-[var(--color-info-soft)] text-[var(--color-info)] border-transparent',
  warning: 'bg-[var(--color-warning-soft)] text-[var(--color-warning)] border-transparent',
  success: 'bg-[var(--color-success-soft)] text-[var(--color-success)] border-transparent',
  danger: 'bg-[var(--color-danger-soft)] text-[var(--color-danger)] border-transparent',
}

type Props = {
  label: string
  tone?: Tone
}

export function StatusPill({ label, tone = 'neutral' }: Props) {
  return (
    <span style={{ padding: '4px 12px' }} className={cn('inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium leading-5 whitespace-nowrap', tones[tone])}>
      {label}
    </span>
  )
}
