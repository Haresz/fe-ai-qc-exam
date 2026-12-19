import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { copy } from '@/copy/id'
import { cn } from '@/lib/cn'

const links = [
  { href: '#cara-kerja', label: copy.landing.header.howItWorks },
  { href: '#fitur', label: copy.landing.header.features },
  { href: '#tanya-jawab', label: copy.landing.header.faq },
]

export function LandingHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-surface">
      <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-4 px-4 py-3 md:px-6">
        <Link className="flex min-h-11 min-w-0 items-center" to="/" aria-label={copy.app.name}>
          <span className="min-w-0 text-base font-bold text-text">{copy.app.name}</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label={copy.landing.header.navigationLabel}>
          {links.map((link) => (
            <a
              key={link.href}
              className="inline-flex min-h-11 items-center rounded-card px-3 py-2 text-sm font-semibold text-text-muted hover:bg-bg hover:text-text"
              href={link.href}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Button variant="secondary" className="hidden md:inline-flex" onClick={() => void navigate('/login')}>
            {copy.landing.header.login}
          </Button>
          <Button
            variant="ghost"
            className="px-3 md:hidden"
            aria-label={isMenuOpen ? copy.landing.header.menuClose : copy.landing.header.menuOpen}
            aria-expanded={isMenuOpen}
            aria-controls="landing-navigation"
            onClick={() => setIsMenuOpen((current) => !current)}
          >
            {isMenuOpen ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </Button>
        </div>
      </div>

      <nav
        id="landing-navigation"
        className={cn('border-t border-border bg-surface px-4 py-3 md:hidden', isMenuOpen ? 'block' : 'hidden')}
        aria-label={copy.landing.header.navigationLabel}
      >
        <div className="mx-auto flex max-w-[1120px] flex-col gap-1">
          {links.map((link) => (
            <a
              key={link.href}
              className="inline-flex min-h-11 items-center rounded-card px-3 py-2 text-base font-semibold text-text hover:bg-bg"
              href={link.href}
              onClick={() => setIsMenuOpen(false)}
            >
              {link.label}
            </a>
          ))}
          <Button
            variant="secondary"
            fullWidth
            className="mt-2"
            onClick={() => {
              setIsMenuOpen(false)
              void navigate('/login')
            }}
          >
            {copy.landing.header.login}
          </Button>
        </div>
      </nav>
    </header>
  )
}
