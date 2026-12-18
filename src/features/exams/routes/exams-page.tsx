import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { StatusPill } from '@/components/ui/status-pill'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { QueryBoundary } from '@/components/shared/query-boundary'
import { copy } from '@/copy/id'
import { messageForError } from '@/lib/api/client'
import { useArchiveExam, useCreateExam, useExams, useUpdateExam } from '../api'
import { ExamFormDialog } from '../components/exam-form-dialog'
import type { Exam, ExamFormValues } from '../schema'

function statusTone(status: Exam['status']) {
  switch (status) {
    case 'key_confirmed':
      return 'success'
    case 'key_review':
      return 'info'
    case 'archived':
      return 'neutral'
    default:
      return 'warning'
  }
}

export function ExamsPage() {
  const examsQuery = useExams()
  const createExam = useCreateExam()
  const [editing, setEditing] = useState<Exam | null | 'new'>(null)
  const [archiveTarget, setArchiveTarget] = useState<Exam | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const updateExam = useUpdateExam(editing && editing !== 'new' ? editing.id : '')
  const archiveExam = useArchiveExam()

  const busy = createExam.isPending || updateExam.isPending
  const formError = createExam.error
    ? messageForError(createExam.error)
    : updateExam.error
      ? messageForError(updateExam.error)
      : null

  const onSubmit = (values: ExamFormValues) => {
    setNotice(null)
    if (editing === 'new') {
      createExam.mutate(values, {
        onSuccess: () => {
          setEditing(null)
          setNotice(copy.exams.created)
        },
      })
      return
    }
    if (editing) {
      updateExam.mutate(values, {
        onSuccess: () => {
          setEditing(null)
          setNotice(copy.exams.updated)
        },
      })
    }
  }

  const onArchive = () => {
    if (!archiveTarget) return
    archiveExam.mutate(archiveTarget.id, {
      onSuccess: () => {
        setArchiveTarget(null)
        setNotice(copy.exams.archived)
      },
    })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-[var(--color-text)]">{copy.exams.title}</h1>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">{copy.app.tagline}</p>
        </div>
        <Button
          className="shrink-0"
          onClick={() => {
            setNotice(null)
            createExam.reset()
            setEditing('new')
          }}
        >
          {copy.exams.create}
        </Button>
      </div>

      {notice ? (
        <p className="rounded-[var(--radius)] bg-[var(--color-success-soft)] px-4 py-3 text-sm text-[var(--color-success)]" role="status" aria-live="polite">
          {notice}
        </p>
      ) : null}

      <QueryBoundary
        isLoading={examsQuery.isLoading}
        error={examsQuery.error ? new Error(messageForError(examsQuery.error)) : null}
        onRetry={() => void examsQuery.refetch()}
        isEmpty={(examsQuery.data?.exams.length ?? 0) === 0}
        empty={
          <Card className="py-10 text-center">
            <h2 className="text-lg font-semibold text-[var(--color-text)]">{copy.exams.emptyTitle}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[var(--color-text-muted)]">{copy.exams.emptyBody}</p>
            {/* <Button className="mt-5" onClick={() => setEditing('new')}>
              {copy.exams.create}
            </Button> */}
          </Card>
        }
      >
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {(examsQuery.data?.exams ?? []).map((exam) => (
            <li key={exam.id}>
              <Card className="flex h-full flex-col gap-4">
                <div className="flex items-start justify-between gap-3 min-w-0">
                  <div className="min-w-0">
                    <h2 className="text-lg font-semibold text-[var(--color-text)] truncate">{exam.title}</h2>
                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                      {[exam.subject, exam.class_name].filter(Boolean).join(' · ') || copy.app.emptyValue}
                    </p>
                  </div>
                  <StatusPill label={copy.exams.status[exam.status] ?? copy.app.emptyValue} tone={statusTone(exam.status)} />
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-2">
                  <Link className="inline-flex min-h-10 items-center justify-center rounded-[var(--radius)] border border-[var(--color-border)] bg-white px-3 py-2 text-sm font-semibold text-[var(--color-text)]" to={`/exams/${exam.id}/answer-key`}>
                    {copy.exams.open}
                  </Link>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setNotice(null)
                      updateExam.reset()
                      setEditing(exam)
                    }}
                  >
                    {copy.app.edit}
                  </Button>
                  {exam.status !== 'archived' ? (
                    <Button variant="ghost" onClick={() => setArchiveTarget(exam)}>
                      {copy.exams.archive}
                    </Button>
                  ) : null}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </QueryBoundary>

      <ExamFormDialog
        open={editing !== null}
        exam={editing === 'new' ? null : editing}
        busy={busy}
        error={formError}
        onClose={() => setEditing(null)}
        onSubmit={onSubmit}
      />

      <ConfirmDialog
        open={archiveTarget !== null}
        title={copy.exams.archiveConfirmTitle}
        body={archiveTarget ? copy.exams.archiveConfirmBody(archiveTarget.title) : ''}
        confirmLabel={copy.exams.archiveAction}
        busy={archiveExam.isPending}
        onClose={() => setArchiveTarget(null)}
        onConfirm={onArchive}
      />
    </div>
  )
}
