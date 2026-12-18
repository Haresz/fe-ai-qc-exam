import { useId, type InputHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string
  error?: string | undefined
  hint?: string | undefined
}

export function FormField({ label, error, hint, id, className, ...props }: Props) {
  const generatedId = useId()
  const inputId = id ?? props.name ?? generatedId
  const hintId = `${inputId}-hint`
  const errorId = `${inputId}-error`
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined

  return (
    <div className="block">
      <label className="mb-1 block text-sm font-semibold text-text" htmlFor={inputId}>
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={cn(
          'h-12 w-full rounded-card border bg-surface px-3 py-2 text-base text-text transition-colors duration-200 ease-out placeholder:text-text-muted motion-reduce:transition-none',
          error ? 'border-danger' : 'border-border',
          className,
        )}
        {...props}
      />
      {hint ? (
        <p id={hintId} className="mt-1 text-sm text-text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="mt-1 text-sm text-danger" aria-live="polite">
          {error}
        </p>
      ) : null}
    </div>
  )
}
