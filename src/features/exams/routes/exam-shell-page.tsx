import { NavLink, Outlet, useParams } from 'react-router-dom'
import { Card } from '@/components/ui/card'
import { QueryBoundary } from '@/components/shared/query-boundary'
import { StatusPill } from '@/components/ui/status-pill'
import { copy } from '@/copy/id'
import { messageForError } from '@/lib/api/client'
import { cn } from '@/lib/cn'
import { useExam } from '../api'

const steps = [
  { key: 'answer-key', label: copy.steps.answerKey, to: 'answer-key' },
  { key: 'scoring', label: copy.steps.scoring, to: 'scoring' },
  { key: 'submissions', label: copy.steps.submissions, to: 'submissions' },
] as const

export function ExamShellPage() {
  const { examId = '' } = useParams()
  const examQuery = useExam(examId)
  const exam = examQuery.data
  return (
    <div className="space-y-5">
      <QueryBoundary
        isLoading={examQuery.isLoading}
        error={examQuery.error ? new Error(messageForError(examQuery.error)) : null}
        onRetry={() => void examQuery.refetch()}
      >
        {exam ? (
          <>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm text-[var(--color-text-muted)]">
                  <NavLink to="/exams" end>{copy.app.back}</NavLink>
                </p>
                <h1 className="mt-2 text-2xl font-bold text-[var(--color-text)]">{exam.title}</h1>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                  {[exam.subject, exam.class_name].filter(Boolean).join(' · ') || copy.app.emptyValue}
                </p>
              </div>
              <StatusPill label={copy.exams.status[exam.status] ?? copy.app.emptyValue} tone={exam.status === 'key_confirmed' ? 'success' : exam.status === 'key_review' ? 'info' : 'neutral'} />
            </div>

            <Card className="p-3 md:p-4">
              <nav aria-label={copy.steps.title} className="grid gap-2 md:grid-cols-3">
                {steps.map((step, index) => {
                  const locked = step.key === 'submissions' && exam.status !== 'key_confirmed'
                  return (
                    <NavLink
                      key={step.key}
                      to={locked ? '#' : step.to}
                      end={false}
                      onClick={(e) => {
                        if (locked) e.preventDefault()
                      }}
                      className={({ isActive }) =>
                        cn(
                          'rounded-[var(--radius)] border px-3 py-3 text-left',
                          isActive && !locked ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)]' : 'border-[var(--color-border)] bg-white',
                          locked && 'opacity-60',
                        )
                      }
                      aria-disabled={locked}
                    >
                      {({ isActive }) => (
                        <div className="flex items-center gap-3">
                          <span
                            className={cn(
                              'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold',
                              isActive
                                ? 'bg-[var(--color-primary)] text-white'
                                : 'bg-[var(--color-bg)] text-[var(--color-text)]',
                            )}
                          >
                            {index + 1}
                          </span>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-semibold text-[var(--color-text)]">{step.label}</p>
                              {isActive ? (
                                <span className="rounded-full bg-[var(--color-primary-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-primary)]">
                                  {copy.steps.active}
                                </span>
                              ) : null}
                            </div>
                            {locked ? <p className="text-xs text-[var(--color-text-muted)]">{copy.steps.lockedSubmissions}</p> : null}
                          </div>
                        </div>
                      )}
                    </NavLink>
                  )
                })}
              </nav>
            </Card>

            <Outlet context={{ exam }} />
          </>
        ) : null}
      </QueryBoundary>
    </div>
  )
}
