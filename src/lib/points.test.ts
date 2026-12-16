import { describe, expect, it } from 'vitest'
import { formatPoints, scoringTotal, sectionMaxPoints, suggestPointsEach, toCentipoints } from './points'

describe('points utils', () => {
  it('converts points to centipoints as integer', () => {
    expect(toCentipoints(1)).toBe(100)
    expect(toCentipoints(2.5)).toBe(250)
  })

  it('formats centipoints for display', () => {
    expect(formatPoints(100)).toBe('1')
    expect(formatPoints(250)).toBe('2,5')
  })

  it('computes section max with per-question overrides', () => {
    expect(sectionMaxPoints({ question_count: 3, points_each: 2 })).toBe(6)
    expect(
      sectionMaxPoints({ question_count: 3, points_each: 2, per_question_points: { '2': 5 } }),
    ).toBe(9)
  })

  it('computes total across sections', () => {
    expect(
      scoringTotal({
        sections: [
          { question_count: 10, points_each: 2 },
          { question_count: 5, points_each: 10 },
          { question_count: 2, points_each: 15 },
        ],
      }),
    ).toBe(100)
  })

  it('suggests whole points when divisible', () => {
    expect(suggestPointsEach(20, 100)).toBe(5)
    expect(suggestPointsEach(3, 10)).toBeNull()
  })
})
