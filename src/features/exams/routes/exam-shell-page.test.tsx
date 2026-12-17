import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { copy } from '@/copy/id'
import { ExamShellPage } from './exam-shell-page'

vi.mock('../api', () => ({
  useExam: () => ({
    data: {
      id: '2d49c97f-bb1b-4c6e-a9cc-62d3b446c348',
      title: 'Mathematics exam',
      subject: 'Mathematics',
      class_name: '6A',
      status: 'key_confirmed',
      created_at: '2026-12-17T00:00:00Z',
      updated_at: '2026-12-17T00:00:00Z',
    },
    isLoading: false,
    error: null,
    refetch: vi.fn(),
  }),
}))

const stepCases = [
  { path: 'answer-key', label: copy.steps.answerKey },
  { path: 'scoring', label: copy.steps.scoring },
  { path: 'submissions', label: copy.steps.submissions },
]

function renderStep(path: string) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[`/exams/exam-1/${path}`]}>
      <Routes>
        <Route path="/exams/:examId" element={<ExamShellPage />}>
          <Route path="*" element={null} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('ExamShellPage', () => {
  it('marks only the current step as active', () => {
    for (const step of stepCases) {
      const markup = renderStep(step.path)
      const currentLink = markup.match(
        new RegExp(`<a[^>]*href="/exams/exam-1/${step.path}"[^>]*>.*?</a>`),
      )?.[0]

      expect(currentLink, step.label).toBeDefined()
      expect(currentLink).toContain('aria-current="page"')
      expect(currentLink).toContain(copy.steps.active)
      expect(markup.match(/aria-current="page"/g)).toHaveLength(1)
    }
  })
})
