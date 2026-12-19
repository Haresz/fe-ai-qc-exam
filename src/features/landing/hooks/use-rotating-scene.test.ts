// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useRotatingScene } from './use-rotating-scene'

afterEach(() => {
  vi.useRealTimers()
})

describe('useRotatingScene', () => {
  it('rotates through visible and exit phases, then wraps', () => {
    vi.useFakeTimers()
    const { result } = renderHook(() => useRotatingScene({ count: 3, visibleMs: 100, outMs: 50 }))

    expect(result.current).toMatchObject({ index: 0, phase: 'in', isPlaying: true })
    act(() => vi.advanceTimersByTime(100))
    expect(result.current).toMatchObject({ index: 0, phase: 'out' })
    act(() => vi.advanceTimersByTime(50))
    expect(result.current).toMatchObject({ index: 1, phase: 'in' })

    act(() => vi.advanceTimersByTime(100))
    act(() => vi.advanceTimersByTime(50))
    expect(result.current).toMatchObject({ index: 2, phase: 'in' })
    act(() => vi.advanceTimersByTime(100))
    act(() => vi.advanceTimersByTime(50))
    expect(result.current).toMatchObject({ index: 0, phase: 'in' })
  })

  it('pauses and resumes without losing the current scene', () => {
    vi.useFakeTimers()
    const { result } = renderHook(() => useRotatingScene({ count: 3, visibleMs: 100, outMs: 50 }))

    act(() => result.current.pause())
    act(() => vi.advanceTimersByTime(1000))
    expect(result.current).toMatchObject({ index: 0, phase: 'in', isPlaying: false })

    act(() => result.current.resume())
    act(() => vi.advanceTimersByTime(100))
    act(() => vi.advanceTimersByTime(50))
    expect(result.current).toMatchObject({ index: 1, phase: 'in', isPlaying: true })
  })

  it('stays paused while an external pause reason is active', () => {
    vi.useFakeTimers()
    const { result, rerender } = renderHook(
      ({ isPaused }) => useRotatingScene({ count: 3, visibleMs: 100, outMs: 50, isPaused }),
      { initialProps: { isPaused: false } },
    )

    rerender({ isPaused: true })
    act(() => vi.advanceTimersByTime(1000))
    expect(result.current).toMatchObject({ index: 0, phase: 'in' })

    rerender({ isPaused: false })
    act(() => vi.advanceTimersByTime(100))
    expect(result.current).toMatchObject({ index: 0, phase: 'out' })
  })

  it('shows the final scene statically under reduced motion', () => {
    vi.useFakeTimers()
    const { result } = renderHook(() =>
      useRotatingScene({ count: 3, visibleMs: 100, outMs: 50, reducedMotion: true }),
    )

    expect(result.current).toMatchObject({ index: 2, phase: 'in', isPlaying: false })
    act(() => result.current.resume())
    act(() => result.current.toggle())
    act(() => vi.advanceTimersByTime(1000))
    expect(result.current).toMatchObject({ index: 2, phase: 'in', isPlaying: false })
  })
})
