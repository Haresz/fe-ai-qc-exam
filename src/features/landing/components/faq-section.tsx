import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { copy } from '@/copy/id'
import { cn } from '@/lib/cn'
import { LandingSection } from './landing-section'

export function FaqSection() {
  const [openKey, setOpenKey] = useState<string | null>(null)

  return (
    <LandingSection id="tanya-jawab" title={copy.landing.faq.title}>
      <div className="mt-7 max-w-3xl divide-y divide-border border-y border-border">
        {copy.landing.faq.items.map((item) => {
          const isOpen = openKey === item.key
          const buttonId = `faq-button-${item.key}`
          const panelId = `faq-panel-${item.key}`
          return (
            <div key={item.key}>
              <h3>
                <button
                  id={buttonId}
                  type="button"
                  className="flex min-h-11 w-full items-center justify-between gap-4 py-4 text-left text-base font-semibold text-text"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenKey(isOpen ? null : item.key)}
                >
                  <span className="min-w-0">{item.question}</span>
                  <ChevronDown
                    className={cn(
                      'h-5 w-5 shrink-0 text-text-muted transition-transform duration-200 ease-out motion-reduce:transition-none',
                      isOpen && 'rotate-180',
                    )}
                    aria-hidden
                  />
                </button>
              </h3>
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                hidden={!isOpen}
                className="pb-5 pr-8 text-base text-text-muted"
              >
                {item.answer}
              </div>
            </div>
          )
        })}
      </div>
    </LandingSection>
  )
}
