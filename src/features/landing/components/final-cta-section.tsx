import { ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { copy } from '@/copy/id'

export function FinalCtaSection() {
  const navigate = useNavigate()

  return (
    <section className="bg-surface px-4 py-12 md:px-6 md:py-16" aria-labelledby="final-cta-title">
      <div className="mx-auto flex max-w-[1120px] flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
        <h2 id="final-cta-title" className="max-w-2xl text-2xl font-bold text-text md:text-3xl">
          {copy.landing.finalCta.title}
        </h2>
        <Button className="w-full sm:w-auto" onClick={() => void navigate('/login')}>
          {copy.landing.finalCta.primaryAction}
          <ArrowRight className="h-5 w-5" aria-hidden />
        </Button>
      </div>
    </section>
  )
}
