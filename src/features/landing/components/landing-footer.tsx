import { Link } from 'react-router-dom'
import { copy } from '@/copy/id'

const currentYear = new Date().getFullYear()

export function LandingFooter() {
  return (
    <footer className="border-t border-border bg-surface px-4 py-8 md:px-6">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-base font-bold text-text">{copy.app.name}</p>
          <p className="mt-1 max-w-xl text-sm text-text-muted">{copy.landing.footer.description}</p>
        </div>
        <div className="flex flex-col items-start gap-3 md:items-end">
          <Link className="inline-flex min-h-11 items-center rounded-card px-3 py-2 text-sm font-semibold text-primary hover:bg-primary-soft" to="/login">
            {copy.landing.footer.login}
          </Link>
          <p className="text-sm text-text-muted">{copy.landing.footer.copyright(currentYear)}</p>
        </div>
      </div>
    </footer>
  )
}
