import type { ScoreItem, ScoreResult } from './schema'

export function cloneResult(result: ScoreResult): ScoreResult {
  return JSON.parse(JSON.stringify(result)) as ScoreResult
}

export function recompute(result: ScoreResult): ScoreResult {
  const sections = result.sections.map((section) => {
    const items = section.items.map((item) => ({ ...item }))
    const subtotal = items.reduce((sum, i) => sum + i.awarded_centipoints, 0)
    const max = items.reduce((sum, i) => sum + i.max_centipoints, 0)
    return { ...section, items, subtotal_centipoints: subtotal, max_centipoints: max }
  })
  const total = sections.reduce((sum, s) => sum + s.subtotal_centipoints, 0)
  const max = sections.reduce((sum, s) => sum + s.max_centipoints, 0)
  const wrong_questions = sections.flatMap((s) =>
    s.items
      .filter(
        (i) =>
          i.status === 'wrong' ||
          i.status === 'blank' ||
          i.status === 'unreadable' ||
          (i.status === 'partial' && i.awarded_centipoints < i.max_centipoints),
      )
      .map((i) => ({ section: s.type, number: i.number })),
  )
  return { sections, total_centipoints: total, max_centipoints: max, wrong_questions }
}

export function applyAwardedPoints(
  result: ScoreResult,
  sectionIndex: number,
  itemIndex: number,
  awardedCentipoints: number,
  aiItem: ScoreItem | undefined,
): ScoreResult {
  const next = cloneResult(result)
  const section = next.sections[sectionIndex]
  const item = section?.items[itemIndex]
  if (!section || !item) return result
  const points = Math.max(0, Math.min(item.max_centipoints, Math.round(awardedCentipoints)))
  item.awarded_centipoints = points
  item.overridden = aiItem ? points !== aiItem.awarded_centipoints : true
  if (points >= item.max_centipoints) item.status = 'correct'
  else if (points === 0) item.status = item.given?.trim() ? 'wrong' : 'blank'
  else item.status = 'partial'
  return recompute(next)
}

export function restoreAiItem(
  result: ScoreResult,
  sectionIndex: number,
  itemIndex: number,
  aiItem: ScoreItem | undefined,
): ScoreResult {
  if (!aiItem) return result
  const next = cloneResult(result)
  const section = next.sections[sectionIndex]
  if (!section?.items[itemIndex]) return result
  section.items[itemIndex] = { ...aiItem, overridden: false }
  return recompute(next)
}
