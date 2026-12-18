import { Check, Lock } from 'lucide-react'
import { copy } from '@/copy/id'
import { cn } from '@/lib/cn'

export type StepState = 'completed' | 'active' | 'locked'

export type StepperItem = {
  key: string
  label: string
  state: StepState
  hint?: string
  onSelect?: () => void
}

type Props = {
  items: StepperItem[]
  label: string
}

const stateLabels: Record<StepState, string> = {
  completed: copy.steps.completed,
  active: copy.steps.active,
  locked: copy.steps.locked,
}

export function Stepper({ items, label }: Props) {
  return (
    <nav aria-label={label}>
      <ol className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {items.map((item, index) => {
          const isLocked = item.state === 'locked'
          return (
            <li key={item.key} className="min-w-0">
              <button
                type="button"
                className={cn(
                  'flex min-h-11 w-full items-start gap-3 rounded-card border p-3 text-left transition-colors duration-200 ease-out motion-reduce:transition-none',
                  item.state === 'active' && 'border-primary bg-primary-soft',
                  item.state === 'completed' && 'border-border bg-surface hover:bg-bg',
                  isLocked && 'cursor-not-allowed border-border bg-bg text-text-muted',
                )}
                aria-current={item.state === 'active' ? 'step' : undefined}
                disabled={isLocked}
                onClick={item.onSelect}
              >
                <span
                  className={cn(
                    'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold',
                    item.state === 'active' ? 'bg-primary text-surface' : 'bg-bg text-text',
                  )}
                  aria-hidden="true"
                >
                  {item.state === 'completed' ? <Check className="h-5 w-5" /> : null}
                  {isLocked ? <Lock className="h-5 w-5" /> : null}
                  {item.state === 'active' ? index + 1 : null}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-text">{item.label}</span>
                  <span className="mt-1 block text-sm text-text-muted">{stateLabels[item.state]}</span>
                  {item.hint ? <span className="mt-1 block text-sm text-text-muted">{item.hint}</span> : null}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
