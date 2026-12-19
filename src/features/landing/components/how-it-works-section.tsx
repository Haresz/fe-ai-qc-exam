import { ClipboardCheck, Files, KeyRound, SlidersHorizontal } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { copy } from '@/copy/id'
import { LandingSection } from './landing-section'

const icons = {
  answerKey: KeyRound,
  scoring: SlidersHorizontal,
  submissions: Files,
  result: ClipboardCheck,
}

export function HowItWorksSection() {
  return (
    <LandingSection
      id="cara-kerja"
      title={copy.landing.howItWorks.title}
      subtitle={copy.landing.howItWorks.subtitle}
    >
      <ol className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {copy.landing.howItWorks.steps.map((step) => {
          const Icon = icons[step.key]
          return (
            <li key={step.key}>
              <Card className="h-full">
                <Icon className="h-6 w-6 text-primary" aria-hidden />
                <h3 className="mt-4 text-lg font-semibold text-text">{step.title}</h3>
                <p className="mt-2 text-base text-text-muted">{step.description}</p>
              </Card>
            </li>
          )
        })}
      </ol>
    </LandingSection>
  )
}
