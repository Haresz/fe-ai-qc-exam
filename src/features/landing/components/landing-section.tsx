import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type Props = {
  id: string
  title: string
  subtitle?: string
  children: ReactNode
  className?: string
}

export function LandingSection({ id, title, subtitle, children, className }: Props) {
  return (
    <section
      id={id}
      className={cn('landing-section px-4 py-12 md:px-6 md:py-16', className)}
      aria-labelledby={`${id}-title`}
    >
      <div className="mx-auto max-w-[1120px]">
        <div className="max-w-2xl">
          <h2 id={`${id}-title`} className="text-2xl font-bold text-text md:text-3xl">
            {title}
          </h2>
          {subtitle ? <p className="mt-3 text-base text-text-muted">{subtitle}</p> : null}
        </div>
        {children}
      </div>
    </section>
  )
}
