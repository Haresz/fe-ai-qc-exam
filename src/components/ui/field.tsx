import type { InputHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string | undefined
  hint?: string | undefined
}

export function Field({ label, error, hint, id, className, ...props }: Props) {
  const inputId = id ?? props.name
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-[var(--color-text)]">{label}</span>
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={cn(
          'min-h-11 w-full rounded-[var(--radius)] border bg-white px-3 py-2 text-base text-[var(--color-text)] outline-none ring-[var(--color-primary)] focus:ring-2',
          error ? 'border-[var(--color-danger)]' : 'border-[var(--color-border)]',
          className,
        )}
        {...props}
      />
      {error ? (
        <p id={`${inputId}-error`} className="mt-1 text-sm text-[var(--color-danger)]" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="mt-1 text-sm text-[var(--color-text-muted)]">
          {hint}
        </p>
      ) : null}
    </label>
  )
}
