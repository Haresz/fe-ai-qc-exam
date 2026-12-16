export function toCentipoints(points: number): number {
  return Math.round(points * 100)
}

export function formatPoints(centipoints: number): string {
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(centipoints / 100)
}

export function sectionMaxPoints(section: {
  question_count: number
  points_each: number
  per_question_points?: Record<string, number> | undefined
}): number {
  let total = 0
  for (let n = 1; n <= section.question_count; n += 1) {
    const override = section.per_question_points?.[String(n)]
    total += typeof override === 'number' && Number.isFinite(override) ? override : section.points_each
  }
  return total
}

export function scoringTotal(config: { sections: Array<Parameters<typeof sectionMaxPoints>[0]> }): number {
  return config.sections.reduce((sum, section) => sum + sectionMaxPoints(section), 0)
}

export function suggestPointsEach(questionCount: number, targetTotal: number): number | null {
  if (questionCount <= 0) return null
  if (targetTotal % questionCount !== 0) return null
  return targetTotal / questionCount
}
