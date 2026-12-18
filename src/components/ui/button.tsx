import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  fullWidth?: boolean
}

const variants: Record<Variant, string> = {
  primary: 'bg-primary text-surface hover:bg-primary-strong',
  secondary: 'border border-border bg-surface text-text hover:bg-bg',
  danger: 'bg-danger text-surface hover:brightness-95',
  ghost: 'bg-transparent text-text hover:bg-bg',
}

export function Button({ variant = 'primary', fullWidth, className, type = 'button', ...props }: Props) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex min-h-11 min-w-11 touch-manipulation items-center justify-center gap-2 rounded-card px-4 py-2 text-sm font-semibold leading-5 transition-colors duration-200 ease-out select-none disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none',
        variants[variant],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    />
  )
}
