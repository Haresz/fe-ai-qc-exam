import { ShieldCheck } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { copy } from '@/copy/id'

export function ControlSection() {
  return (
    <section className="px-4 py-6 md:px-6 md:py-10" aria-labelledby="kendali-title">
      <Card className="mx-auto max-w-[1120px] border-primary bg-primary-soft shadow-none">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <ShieldCheck className="h-7 w-7 shrink-0 text-primary" aria-hidden />
          <div>
            <h2 id="kendali-title" className="text-2xl font-bold text-text">
              {copy.landing.control.title}
            </h2>
            <p className="mt-3 text-base text-text">{copy.landing.control.body}</p>
            <p className="mt-2 text-base font-semibold text-text">{copy.landing.control.emphasis}</p>
          </div>
        </div>
      </Card>
    </section>
  )
}
