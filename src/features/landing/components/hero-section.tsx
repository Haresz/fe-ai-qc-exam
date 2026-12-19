import { ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { copy } from '@/copy/id'
import { HeroMockup } from './hero-mockup'

export function HeroSection() {
  const navigate = useNavigate()
  return (
    <section id="beranda" className="px-4 py-12 md:px-6 md:py-20" aria-labelledby="hero-title">
      <div className="mx-auto grid max-w-[1120px] items-center gap-10 lg:grid-cols-2 lg:gap-12">
        <div className="min-w-0 max-w-xl">
          <p className="landing-enter text-sm font-semibold text-primary-strong">{copy.landing.hero.eyebrow}</p>
          <h1 id="hero-title" className="landing-enter landing-enter-delay-1 mt-4 text-3xl font-bold leading-tight text-text md:text-4xl">
            {copy.landing.hero.headline}
          </h1>
          <p className="landing-enter landing-enter-delay-2 mt-5 text-base leading-7 text-text-muted md:text-lg">
            {copy.landing.hero.subheadline}
          </p>
          <div className="landing-enter landing-enter-delay-3 mt-7 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <Button className="w-full sm:w-auto" onClick={() => void navigate('/login')}>
              {copy.landing.hero.primaryAction}
              <ArrowRight className="h-5 w-5" aria-hidden />
            </Button>
            <a
              href="#cara-kerja"
              className="inline-flex min-h-11 items-center rounded-card px-2 py-2 text-base font-semibold text-primary-strong hover:bg-primary-soft"
            >
              {copy.landing.hero.secondaryAction}
            </a>
          </div>
        </div>
        <div className="landing-enter landing-enter-delay-4 min-w-0">
          <HeroMockup />
        </div>
      </div>
    </section>
  )
}
