import { Navigate } from 'react-router-dom'
import { useAuth } from '@/app/use-auth'
import { copy } from '@/copy/id'
import { AudienceSection } from '../components/audience-section'
import { ControlSection } from '../components/control-section'
import { FaqSection } from '../components/faq-section'
import { FeaturesSection } from '../components/features-section'
import { FinalCtaSection } from '../components/final-cta-section'
import { HeroSection } from '../components/hero-section'
import { HowItWorksSection } from '../components/how-it-works-section'
import { LandingFooter } from '../components/landing-footer'
import { LandingHeader } from '../components/landing-header'

export function LandingPage() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return <div className="min-h-screen bg-bg p-6 text-sm text-text-muted">{copy.app.loading}</div>
  }

  if (user) return <Navigate to="/exams" replace />

  return (
    <div className="landing-page min-h-screen bg-bg">
      <LandingHeader />
      <main>
        <HeroSection />
        <AudienceSection />
        <HowItWorksSection />
        <FeaturesSection />
        <ControlSection />
        <FaqSection />
        <FinalCtaSection />
      </main>
      <LandingFooter />
    </div>
  )
}
