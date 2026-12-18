import { useState } from 'react'
import { Link, useBlocker, useOutletContext, useParams } from 'react-router-dom'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form-field'
import { StatusPill } from '@/components/ui/status-pill'
import { QueryBoundary } from '@/components/shared/query-boundary'
import { copy } from '@/copy/id'
import { messageForError } from '@/lib/api/client'
import { formatPoints } from '@/lib/points'
import type { Exam } from '@/features/exams/schema'
import { useFinalizeSubmission, useSubmission, useUpdateSubmissionStudent } from '../api'
import type { ScoreItem, ScoreResult, ScoreSection } from '../schema'
import { applyAwardedPoints, restoreAiItem } from '../score'

type OutletCtx = { exam: Exam }



function statusTone(status: string) {
  if (status === 'correct') return 'success'
  if (status === 'partial') return 'warning'
  if (status === 'wrong' || status === 'unreadable') return 'danger'
  return 'neutral'
}

function statusLabel(status: string) {
  const map: Record<string, string> = { correct: 'Benar', wrong: 'Salah', blank: 'Kosong', partial: 'Sebagian', unreadable: 'Tidak terbaca' }
  return map[status] ?? status
}

export function SubmissionReviewPage() {
  const { examId = '', submissionId = '' } = useParams()
  useOutletContext<OutletCtx>()
  const query = useSubmission(submissionId)
  const saveStudent = useUpdateSubmissionStudent(submissionId, examId)
  const finalize = useFinalizeSubmission(submissionId, examId)

  const [draft, setDraft] = useState<ScoreResult | null>(null)
  const [dirty, setDirty] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [studentNameDraft, setStudentNameDraft] = useState<string | null>(null)
  const [absenDraft, setAbsenDraft] = useState<string | null>(null)
  const [classNameDraft, setClassNameDraft] = useState<string | null>(null)
  const [studentDirty, setStudentDirty] = useState(false)

  const submission = query.data
  const ai = submission?.ai_result ?? null
  const serverResult = submission?.final_result ?? submission?.ai_result ?? null
  const effective = dirty ? draft : (draft ?? serverResult)
  const blocker = useBlocker(dirty || studentDirty)

  const studentName = studentNameDraft ?? submission?.student_name ?? ''
  const absen = absenDraft ?? (submission?.absen != null ? String(submission.absen) : '')
  const className = classNameDraft ?? submission?.class_name ?? ''



  const findAiItem = (sectionType: string, number: number): ScoreItem | undefined => {
    const section = ai?.sections.find((s) => s.type === sectionType)
    return section?.items.find((i) => i.number === number)
  }

  const updatePoints = (sectionIndex: number, itemIndex: number, value: string) => {
    const base = effective ?? serverResult
    if (!base) return
    const section = base.sections[sectionIndex]
    const item = section?.items[itemIndex]
    if (!section || !item) return
    const parsed = value.trim() === '' ? 0 : Number(value)
    const points = Number.isFinite(parsed) ? Math.round(parsed) : 0
    const aiItem = findAiItem(section.type, item.number)
    setDraft(applyAwardedPoints(base, sectionIndex, itemIndex, points, aiItem))
    setDirty(true)
    setNotice(null)
  }

  const restoreAi = (sectionIndex: number, itemIndex: number) => {
    const base = effective ?? serverResult
    if (!base) return
    const section = base.sections[sectionIndex]
    const item = section?.items[itemIndex]
    if (!section || !item) return
    const aiItem = findAiItem(section.type, item.number)
    setDraft(restoreAiItem(base, sectionIndex, itemIndex, aiItem))
    setDirty(true)
    setNotice(null)
  }

  const onSaveStudent = () => {
    const parsedAbsen = absen.trim() === '' ? null : Number(absen)
    saveStudent.mutate(
      {
        student_name: studentName.trim() || null,
        absen: parsedAbsen != null && Number.isFinite(parsedAbsen) ? parsedAbsen : null,
        class_name: className.trim() || null,
      },
      {
        onSuccess: () => {
          setStudentDirty(false)
          setStudentNameDraft(null)
          setAbsenDraft(null)
          setClassNameDraft(null)
          setNotice(copy.review.studentSaved)
        },
      },
    )
  }

  const onFinalize = () => {
    if (!effective) return
    finalize.mutate(effective, {
      onSuccess: () => {
        setDirty(false)
        setNotice(copy.review.saved)
      },
    })
  }

  const totals = effective

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-[var(--color-text-muted)]">
          <Link to={`/exams/${examId}/submissions`} className="underline">{copy.submissions.backToList}</Link>
        </p>
        <h1 className="mt-2 text-2xl font-bold text-[var(--color-text)]">{copy.review.title}</h1>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">{copy.review.subtitle}</p>
      </div>

      {notice ? (
        <p className="rounded-[var(--radius)] bg-[var(--color-success-soft)] px-4 py-3 text-sm text-[var(--color-success)]" role="status" aria-live="polite">
          {notice}
        </p>
      ) : null}

      <QueryBoundary
        isLoading={query.isLoading}
        error={query.error ? new Error(messageForError(query.error)) : null}
        onRetry={() => void query.refetch()}
      >
        {submission ? (
          <div className="space-y-4">
            {submission.status === 'processing' ? (
              <Card><p className="text-sm text-[var(--color-info)]">{copy.review.processing}</p></Card>
            ) : null}
            {submission.status === 'failed' ? (
              <Card><p className="text-sm text-[var(--color-danger)]">{copy.review.failed}</p></Card>
            ) : null}

            <Card className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-[var(--color-text)]">{copy.review.studentInfo}</h2>
                {submission.extracted && (submission.extracted.student.name.status !== 'clear' || submission.extracted.student.absen.status !== 'clear') ? (
                  <StatusPill label={copy.review.uncertain} tone="warning" />
                ) : null}
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                <FormField label={copy.review.studentName} name="student_name" value={studentName} onChange={(e) => { setStudentNameDraft(e.target.value); setStudentDirty(true); setNotice(null) }} />
                <FormField label={copy.review.absen} name="absen" type="number" min={1} value={absen} onChange={(e) => { setAbsenDraft(e.target.value); setStudentDirty(true); setNotice(null) }} />
                <FormField label={copy.review.className} name="class_name" value={className} onChange={(e) => { setClassNameDraft(e.target.value); setStudentDirty(true); setNotice(null) }} />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="secondary" onClick={onSaveStudent} disabled={saveStudent.isPending || !studentDirty}>
                  {saveStudent.isPending ? copy.app.saving : copy.review.saveStudent}
                </Button>
                {saveStudent.error ? <p className="text-sm text-[var(--color-danger)]">{messageForError(saveStudent.error)}</p> : null}
              </div>
            </Card>

            {totals ? (
              <>
                <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-[var(--color-text-muted)]">{copy.review.total}</p>
                    <p className="text-2xl font-bold text-[var(--color-text)]">{formatPoints(totals.total_centipoints)} / {formatPoints(totals.max_centipoints)}</p>
                  </div>
                  <StatusPill label={submission.status === 'graded' ? (copy.submissions.status.graded ?? 'Selesai') : (copy.submissions.status.review_needed ?? 'Perlu diperiksa')} tone={submission.status === 'graded' ? 'success' : 'warning'} />
                </Card>

                <Card className="space-y-3">
                  <h2 className="text-lg font-semibold text-[var(--color-text)]">{copy.review.wrongTitle}</h2>
                  {totals.wrong_questions.length === 0 ? (
                    <p className="text-sm text-[var(--color-text-muted)]">{copy.review.noWrong}</p>
                  ) : (
                    <ul className="flex flex-wrap gap-2">
                      {totals.wrong_questions.map((w) => (
                        <li key={`${w.section}-${w.number}`} className="rounded-full bg-[var(--color-danger-soft)] px-3 py-1 text-sm text-[var(--color-danger)]">
                          {(copy.scoring.sectionTitle[w.section] ?? w.section)} no. {w.number}
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>

                {totals.sections.map((section: ScoreSection, sectionIndex) => (
                  <Card key={`${section.type}-${sectionIndex}`} className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="text-lg font-semibold text-[var(--color-text)]">{copy.scoring.sectionTitle[section.type] ?? section.type}</h2>
                      <span className="text-sm text-[var(--color-text-muted)]">{copy.review.sectionTotal}: {formatPoints(section.subtotal_centipoints)} / {formatPoints(section.max_centipoints)}</span>
                    </div>
                    <div className="space-y-3">
                      {section.items.map((item, itemIndex) => {
                        const aiItem = findAiItem(section.type, item.number)
                        return (
                          <div key={`${section.type}-${item.number}`} className="rounded-[var(--radius)] border border-[var(--color-border)] bg-[var(--color-bg)] p-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-sm font-semibold text-[var(--color-text)]">No. {item.number}</p>
                              <div className="flex items-center gap-2">
                                {item.overridden ? <StatusPill label={copy.review.overridden} tone="info" /> : null}
                                <StatusPill label={statusLabel(item.status)} tone={statusTone(item.status) as any} />
                              </div>
                            </div>
                            <div className="mt-3 grid gap-3 md:grid-cols-2">
                              <div>
                                <p className="text-xs font-semibold text-[var(--color-text-muted)]">{copy.review.expected}</p>
                                <p className="mt-1 text-sm text-[var(--color-text)]">{item.expected || '-'}</p>
                              </div>
                              <div>
                                <p className="text-xs font-semibold text-[var(--color-text-muted)]">{copy.review.given}</p>
                                <p className="mt-1 text-sm text-[var(--color-text)]">{item.given || '-'}</p>
                              </div>
                            </div>
                            {item.reason ? (
                              <div className="mt-3">
                                <p className="text-xs font-semibold text-[var(--color-text-muted)]">{copy.review.reason}</p>
                                <p className="mt-1 text-sm text-[var(--color-text)]">{item.reason}</p>
                              </div>
                            ) : null}
                            <div className="mt-3 flex flex-wrap items-end gap-3">
                              <label className="block">
                                <span className="mb-1 block text-xs font-semibold text-[var(--color-text-muted)]">{copy.review.yourScore} (maks {formatPoints(item.max_centipoints)})</span>
                                <input
                                  type="number"
                                  min={0}
                                  max={item.max_centipoints}
                                  className="min-h-11 w-32 rounded-[var(--radius)] border border-[var(--color-border)] bg-white px-3 py-2 text-base"
                                  value={item.awarded_centipoints}
                                  onChange={(e) => updatePoints(sectionIndex, itemIndex, e.target.value)}
                                />
                              </label>
                              {aiItem ? (
                                <p className="text-sm text-[var(--color-text-muted)]">{copy.review.aiSuggestion}: {formatPoints(aiItem.awarded_centipoints)}</p>
                              ) : null}
                              {item.overridden && aiItem ? (
                                <button type="button" className="text-sm font-semibold text-[var(--color-primary)] underline" onClick={() => restoreAi(sectionIndex, itemIndex)}>
                                  {copy.review.restore}
                                </button>
                              ) : null}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </Card>
                ))}

                {finalize.error ? <p className="text-sm text-[var(--color-danger)]" role="alert">{messageForError(finalize.error)}</p> : null}

                <div className="sticky bottom-0 flex flex-col gap-3 border-t border-[var(--color-border)] bg-[var(--color-bg)] py-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-[var(--color-text-muted)]">{copy.review.total}: <span className="font-semibold text-[var(--color-text)]">{formatPoints(totals.total_centipoints)} / {formatPoints(totals.max_centipoints)}</span></p>
                  <Button onClick={onFinalize} disabled={finalize.isPending || !effective || submission.status === 'processing'}>
                    {finalize.isPending ? copy.review.saving : copy.review.saveFinal}
                  </Button>
                </div>
              </>
            ) : submission.status !== 'processing' && submission.status !== 'failed' ? (
              <Card><p className="text-sm text-[var(--color-text-muted)]">{copy.review.noResult}</p></Card>
            ) : null}
          </div>
        ) : null}
      </QueryBoundary>

      {blocker.state === 'blocked' ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4" role="dialog" aria-modal="true" aria-label={copy.scoring.unsavedTitle}>
          <Card className="w-full max-w-md">
            <h2 className="text-lg font-semibold text-[var(--color-text)]">{copy.scoring.unsavedTitle}</h2>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">{copy.scoring.unsavedBody}</p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="secondary" onClick={() => blocker.reset()}>{copy.scoring.stay}</Button>
              <Button variant="danger" onClick={() => blocker.proceed()}>{copy.scoring.leave}</Button>
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  )
}
