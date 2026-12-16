import { describe, expect, it } from 'vitest'
import { applyAwardedPoints, recompute, restoreAiItem } from './score'
import type { ScoreResult } from './schema'

const base: ScoreResult = {
  sections: [
    {
      type: 'multiple_choice',
      subtotal_centipoints: 500,
      max_centipoints: 1000,
      items: [
        { number: 1, expected: 'A', given: 'A', awarded_centipoints: 500, max_centipoints: 500, status: 'correct', reason: null, overridden: false },
        { number: 2, expected: 'C', given: 'B', awarded_centipoints: 0, max_centipoints: 500, status: 'wrong', reason: null, overridden: false },
      ],
    },
  ],
  total_centipoints: 500,
  max_centipoints: 1000,
  wrong_questions: [{ section: 'multiple_choice', number: 2 }],
}

describe('submission score preview', () => {
  it('recomputes totals and wrong questions', () => {
    const r = recompute(base)
    expect(r.total_centipoints).toBe(500)
    expect(r.wrong_questions).toEqual([{ section: 'multiple_choice', number: 2 }])
  })

  it('overrides points and updates status/total', () => {
    const ai = base.sections[0]!.items[1]!
    const r = applyAwardedPoints(base, 0, 1, 500, ai)
    expect(r.sections[0]!.items[1]!.awarded_centipoints).toBe(500)
    expect(r.sections[0]!.items[1]!.overridden).toBe(true)
    expect(r.sections[0]!.items[1]!.status).toBe('correct')
    expect(r.total_centipoints).toBe(1000)
    expect(r.wrong_questions).toEqual([])
  })

  it('restores AI suggestion', () => {
    const ai = base.sections[0]!.items[1]!
    const changed = applyAwardedPoints(base, 0, 1, 500, ai)
    const restored = restoreAiItem(changed, 0, 1, ai)
    expect(restored.sections[0]!.items[1]).toEqual(ai)
    expect(restored.total_centipoints).toBe(500)
  })
})
