import { useCallback, useEffect, useState } from 'react'

export type ScenePhase = 'in' | 'out'

type Options = {
  count: number
  visibleMs?: number
  outMs?: number
  autoPlay?: boolean
  reducedMotion?: boolean
  isPaused?: boolean
}

export function useRotatingScene({
  count,
  visibleMs = 3500,
  outMs = 250,
  autoPlay = true,
  reducedMotion = false,
  isPaused = false,
}: Options) {
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<ScenePhase>('in')
  const [isPlaying, setIsPlaying] = useState(autoPlay)

  useEffect(() => {
    if (!isPlaying || isPaused || reducedMotion || count <= 1) return

    const timer = window.setTimeout(
      () => {
        if (phase === 'in') {
          setPhase('out')
          return
        }
        setIndex((current) => (current + 1) % count)
        setPhase('in')
      },
      phase === 'in' ? visibleMs : outMs,
    )

    return () => window.clearTimeout(timer)
  }, [count, isPaused, isPlaying, outMs, phase, reducedMotion, visibleMs])

  const goTo = useCallback(
    (nextIndex: number) => {
      if (nextIndex < 0 || nextIndex >= count) return
      setIndex(nextIndex)
      setPhase('in')
    },
    [count],
  )

  const pause = useCallback(() => setIsPlaying(false), [])

  const resume = useCallback(() => {
    if (!reducedMotion) setIsPlaying(true)
  }, [reducedMotion])

  const toggle = useCallback(() => {
    setIsPlaying((current) => (reducedMotion ? false : !current))
  }, [reducedMotion])

  return {
    index: reducedMotion ? count - 1 : index,
    phase: reducedMotion ? 'in' : phase,
    isPlaying: isPlaying && !reducedMotion,
    goTo,
    pause,
    resume,
    toggle,
  }
}
