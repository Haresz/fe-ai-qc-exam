import { Camera, ListChecks, PencilLine, Save, SlidersHorizontal, TriangleAlert } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { copy } from '@/copy/id'
import { LandingSection } from './landing-section'

const icons = {
  camera: Camera,
  needsCheck: TriangleAlert,
  scoring: SlidersHorizontal,
  editable: PencilLine,
  details: ListChecks,
  saved: Save,
}

export function FeaturesSection() {
  return (
    <LandingSection
      id="fitur"
      title={copy.landing.features.title}
      subtitle={copy.landing.features.subtitle}
      className="bg-surface"
    >
      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {copy.landing.features.items.map((item) => {
          const Icon = icons[item.key]
          return (
            <Card key={item.key} className="h-full shadow-none">
              <Icon className="h-6 w-6 text-primary" aria-hidden />
              <h3 className="mt-4 text-lg font-semibold text-text">{item.title}</h3>
              <p className="mt-2 text-base text-text-muted">{item.description}</p>
            </Card>
          )
        })}
      </div>
    </LandingSection>
  )
}
