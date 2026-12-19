import { GraduationCap, School } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { copy } from '@/copy/id'
import { LandingSection } from './landing-section'

const icons = {
  teacher: GraduationCap,
  school: School,
}

export function AudienceSection() {
  return (
    <LandingSection id="untuk-siapa" title={copy.landing.audience.title} className="bg-surface">
      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        {copy.landing.audience.items.map((item) => {
          const Icon = icons[item.key]
          return (
            <Card key={item.key} className="shadow-none">
              <Icon className="h-6 w-6 text-primary" aria-hidden />
              <h3 className="mt-4 text-xl font-semibold text-text">{item.title}</h3>
              <p className="mt-2 text-base text-text-muted">{item.description}</p>
            </Card>
          )
        })}
      </div>
    </LandingSection>
  )
}
