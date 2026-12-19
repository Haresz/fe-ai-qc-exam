import { useEffect, useState, type ReactNode } from 'react'
import { Camera, Check, FileText, Pause, Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { StatusPill } from '@/components/ui/status-pill'
import { copy } from '@/copy/id'
import { cn } from '@/lib/cn'
import { useRotatingScene } from '../hooks/use-rotating-scene'

function usePrefersReducedMotion() {
  const [isReduced, setIsReduced] = useState(
    () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setIsReduced(mediaQuery.matches)
    update()
    mediaQuery.addEventListener('change', update)
    return () => mediaQuery.removeEventListener('change', update)
  }, [])

  return isReduced
}

export function HeroMockup() {
  const isReducedMotion = usePrefersReducedMotion()
  const [isHovering, setIsHovering] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [isHidden, setIsHidden] = useState(false)
  const { index, phase, isPlaying, goTo, toggle } = useRotatingScene({
    count: copy.landing.hero.mockup.sceneNames.length,
    reducedMotion: isReducedMotion,
    isPaused: isHovering || isFocused || isHidden,
  })

  useEffect(() => {
    const handleVisibility = () => setIsHidden(document.visibilityState === 'hidden')
    handleVisibility()
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [])

  return (
    <div
      className="w-full"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsFocused(false)
      }}
    >
      <p className="sr-only">{copy.landing.hero.mockup.screenReaderFlow}</p>
      <Card className="overflow-hidden p-4 md:p-5" aria-hidden="true" inert>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-text-muted">{copy.landing.hero.mockup.caption}</p>
          <span className="rounded-full bg-primary-soft px-3 py-1 text-sm font-semibold text-primary">
            {copy.landing.hero.mockup.sceneNames[index]}
          </span>
        </div>
        <div className="relative mt-4 h-[330px] overflow-hidden rounded-card border border-border bg-bg sm:h-[350px]">
          <Scene index={0} activeIndex={index} phase={phase}>
            <PhotoScene />
          </Scene>
          <Scene index={1} activeIndex={index} phase={phase}>
            <ReadingScene />
          </Scene>
          <Scene index={2} activeIndex={index} phase={phase}>
            <ResultScene />
          </Scene>
        </div>
      </Card>

      {!isReducedMotion ? (
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1" role="group" aria-label={copy.landing.hero.mockup.progressLabel}>
            {copy.landing.hero.mockup.sceneNames.map((name, sceneIndex) => (
              <button
                key={name}
                type="button"
                className="flex min-h-11 min-w-11 items-center justify-center rounded-full"
                aria-label={copy.landing.hero.mockup.sceneLabel(sceneIndex + 1)}
                aria-current={sceneIndex === index ? 'true' : undefined}
                onClick={() => goTo(sceneIndex)}
              >
                <span
                  className={cn(
                    'h-2.5 w-2.5 rounded-full bg-border transition-colors duration-200',
                    sceneIndex === index && 'bg-primary',
                  )}
                />
              </button>
            ))}
          </div>
          <Button
            variant="secondary"
            className="min-h-11 px-3"
            aria-label={isPlaying ? copy.landing.hero.mockup.pause : copy.landing.hero.mockup.play}
            onClick={toggle}
          >
            {isPlaying ? <Pause className="h-5 w-5" aria-hidden /> : <Play className="h-5 w-5" aria-hidden />}
            <span className="hidden sm:inline">{isPlaying ? copy.landing.hero.mockup.pause : copy.landing.hero.mockup.play}</span>
          </Button>
        </div>
      ) : null}
    </div>
  )
}

type SceneProps = {
  index: number
  activeIndex: number
  phase: 'in' | 'out'
  children: ReactNode
}

function Scene({ index, activeIndex, phase, children }: SceneProps) {
  const isActive = index === activeIndex
  const isEntering = isActive && phase === 'in'
  const isExiting = isActive && phase === 'out'
  return (
    <div
      className={cn(
        'absolute inset-0 flex items-center justify-center p-4 transition-[transform,opacity] ease-out motion-reduce:transition-none',
        isExiting ? 'duration-[250ms]' : 'duration-300',
        isEntering && 'landing-scene-active translate-y-0 scale-100 opacity-100',
        isExiting && '-translate-y-2 scale-[0.99] opacity-0',
        !isActive && 'pointer-events-none translate-y-2 scale-[0.99] opacity-0',
      )}
    >
      {children}
    </div>
  )
}

function PhotoScene() {
  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-4">
      <div className="relative w-full rounded-card border border-border bg-surface p-5 shadow-card">
        <span className="absolute left-3 top-3 h-5 w-5 border-l-2 border-t-2 border-primary" />
        <span className="absolute right-3 top-3 h-5 w-5 border-r-2 border-t-2 border-primary" />
        <span className="absolute bottom-3 left-3 h-5 w-5 border-b-2 border-l-2 border-primary" />
        <span className="absolute bottom-3 right-3 h-5 w-5 border-b-2 border-r-2 border-primary" />
        <div className="flex items-center gap-3">
          <FileText className="h-6 w-6 text-primary" aria-hidden />
          <p className="text-base font-semibold text-text">{copy.landing.hero.mockup.photoLabel}</p>
        </div>
        <div className="mt-5 space-y-3">
          {[1, 2, 3].map((line) => (
            <div key={line} className="flex items-center gap-3">
              <span className="h-3 w-3 rounded-full border border-border" />
              <span className="h-2 flex-1 rounded-full bg-border" />
            </div>
          ))}
        </div>
      </div>
      <Button className="w-full" tabIndex={-1}>
        <Camera className="h-5 w-5" aria-hidden />
        {copy.landing.hero.mockup.takePhoto}
      </Button>
    </div>
  )
}

function ReadingScene() {
  return (
    <div className="w-full max-w-sm rounded-card border border-border bg-surface p-4 shadow-card">
      <div className="flex items-center justify-between gap-3">
        <p className="text-base font-semibold text-text">{copy.landing.hero.mockup.reviewLabel}</p>
        <StatusPill tone="warning" label={copy.landing.hero.mockup.needsCheck} />
      </div>
      <div className="mt-4 space-y-3">
        {copy.landing.hero.mockup.answerRows.map((row) => (
          <div key={row.number} className="landing-row flex items-center justify-between gap-3 rounded-card border border-border p-3">
            <span className="text-sm font-semibold text-text-muted">{row.number}</span>
            <span className="flex-1 text-base text-text">{row.value}</span>
            {row.number === 3 ? <StatusPill tone="warning" label={copy.landing.hero.mockup.needsCheck} /> : null}
          </div>
        ))}
      </div>
    </div>
  )
}

function ResultScene() {
  return (
    <div className="w-full max-w-sm rounded-card border border-border bg-surface p-5 text-center shadow-card">
      <StatusPill tone="success" label={copy.landing.hero.mockup.completed} />
      <p className="mt-5 text-sm text-text-muted">{copy.landing.hero.mockup.totalLabel}</p>
      <p className="mt-1 text-3xl font-bold text-text">{copy.landing.hero.mockup.scoreValue}</p>
      <p className="mt-2 text-sm text-text-muted">{copy.landing.hero.mockup.scoreLabel}</p>
      <Button className="mt-5 w-full" tabIndex={-1}>
        <Check className="h-5 w-5" aria-hidden />
        {copy.landing.hero.mockup.saveFinal}
      </Button>
    </div>
  )
}
