import type { ReactNode } from 'react'
import { Card } from '@/components/ui/card'

type Props = {
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ title, description, action }: Props) {
  return (
    <Card className="py-8 text-center md:py-10">
      <h2 className="text-lg font-semibold text-text">{title}</h2>
      {description ? <p className="mx-auto mt-2 max-w-md text-sm text-text-muted">{description}</p> : null}
      {action ? <div className="mt-5 flex justify-center">{action}</div> : null}
    </Card>
  )
}
