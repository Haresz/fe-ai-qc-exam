import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  fullWidth?: boolean
}

const variants: Record<Variant, string> = {
  primary: 'bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-strong)]',
  secondary: 'bg-white text-[var(--color-text)] border border-[var(--color-border)] hover:bg-[var(--color-bg)]',
  danger: 'bg-[var(--color-danger)] text-white hover:brightness-95',
  ghost: 'bg-transparent text-[var(--color-text)] hover:bg-[var(--color-bg)]',
}

export function Button({ variant = 'primary', fullWidth, className, type = 'button', ...props }: Props) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex min-h-10 min-w-10 items-center justify-center gap-2 rounded-[var(--radius)] px-3 py-2 text-sm font-semibold leading-5 transition-colors disabled:cursor-not-allowed disabled:opacity-60',
        variants[variant],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    />
  )
}
