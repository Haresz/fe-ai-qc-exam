import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { copy } from '@/copy/id'

type Props = {
  open: boolean
  title: string
  body: string
  confirmLabel: string
  onConfirm: () => void
  onClose: () => void
  busy?: boolean
}

export function ConfirmDialog({ open, title, body, confirmLabel, onConfirm, onClose, busy }: Props) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4" role="dialog" aria-modal="true" aria-label={title}>
      <Card className="w-full max-w-md" role="document">
        <h2 className="text-lg font-semibold text-[var(--color-text)]">{title}</h2>
        <p className="mt-2 text-sm text-[var(--color-text-muted)]">{body}</p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            {copy.app.cancel}
          </Button>
          <Button variant="danger" onClick={onConfirm} disabled={busy} autoFocus>
            {busy ? copy.app.loading : confirmLabel}
          </Button>
        </div>
      </Card>
    </div>
  )
}
