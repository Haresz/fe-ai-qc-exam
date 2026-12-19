import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/app/use-auth'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { FormField } from '@/components/ui/form-field'
import { copy } from '@/copy/id'

export function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/exams'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    if (!email.trim() || !password) {
      setError(copy.auth.required)
      return
    }
    setBusy(true)
    const signInError = await signIn(email.trim(), password)
    setBusy(false)
    if (signInError) {
      setError(copy.auth.invalid)
      return
    }
    void navigate(from, { replace: true })
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg)] px-4 py-8">
      <Card className="w-full max-w-md">
        <p className="text-sm font-semibold text-[var(--color-primary)]">{copy.app.name}</p>
        <h1 className="mt-2 text-2xl font-bold text-[var(--color-text)]">{copy.auth.title}</h1>
        <p className="mt-2 text-sm text-[var(--color-text-muted)]">{copy.auth.subtitle}</p>
        <form className="mt-6 space-y-4" onSubmit={(e) => void onSubmit(e)}>
          <FormField
            label={copy.auth.email}
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <FormField
            label={copy.auth.password}
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error ? (
            <p className="text-sm text-[var(--color-danger)]" role="alert">
              {error}
            </p>
          ) : null}
          <Button type="submit" fullWidth disabled={busy}>
            {busy ? copy.auth.submitting : copy.auth.submit}
          </Button>
        </form>
      </Card>
    </div>
  )
}
