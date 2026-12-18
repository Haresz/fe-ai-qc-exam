import { useMemo, useState } from 'react'
import { Link, useOutletContext, useParams } from 'react-router-dom'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { StatusPill } from '@/components/ui/status-pill'
import { QueryBoundary } from '@/components/shared/query-boundary'
import { UploadCard } from '@/components/shared/upload-card'
import { copy } from '@/copy/id'
import { messageForError } from '@/lib/api/client'
import { formatPoints } from '@/lib/points'
import type { Exam } from '@/features/exams/schema'
import { useCreateSubmission, useRetrySubmission, useSubmissions } from '../api'

type OutletCtx = { exam: Exam }

function tone(status: string) {
  if (status === 'graded') return 'success'
  if (status === 'review_needed') return 'warning'
  if (status === 'failed') return 'danger'
  return 'info'
}

function newUploadId() {
  return globalThis.crypto?.randomUUID?.() ?? `u-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function SubmissionsPage() {
  const { examId = '' } = useParams()
  const { exam } = useOutletContext<OutletCtx>()
  const query = useSubmissions(examId)
  const create = useCreateSubmission(examId)
  const retry = useRetrySubmission(examId)
  const [files, setFiles] = useState<File[]>([])
  const [uploadId, setUploadId] = useState(newUploadId)
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const canAdd = exam.status === 'key_confirmed'

  const onCreate = () => {
    setError(null)
    setNotice(null)
    create.mutate(
      { uploadId, files },
      {
        onSuccess: () => {
          setFiles([])
          setUploadId(newUploadId())
          setNotice(copy.submissions.uploaded)
        },
        onError: (err) => {
          const msg = err instanceof Error ? err.message : ''
          if (msg === 'UPLOAD_FAILED') { setError(copy.answerKey.uploadFailed); return }
          if (msg === 'UNSUPPORTED_IMAGE') { setError(copy.answerKey.unsupportedImage); return }
          if (msg === 'IMAGE_TOO_LARGE') { setError(copy.answerKey.imageTooLarge); return }
          setError(messageForError(err))
        },
      },
    )
  }

  const rows = useMemo(() => query.data?.submissions ?? [], [query.data])

  return (
    <div className="space-y-5">
      <Card className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-[var(--color-text)]">{copy.submissions.addTitle}</h2>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">{copy.submissions.addHint}</p>
        </div>
        {!canAdd ? (
          <p className="rounded-[var(--radius)] bg-[var(--color-warning-soft)] px-4 py-3 text-sm text-[var(--color-warning)]">
            {copy.errors.key_not_confirmed}
          </p>
        ) : null}
        <UploadCard
          files={files}
          onChange={setFiles}
          disabled={!canAdd || create.isPending}
          title={copy.submissions.add}
          hint={copy.answerKey.uploadHint}
          pickLabel={copy.answerKey.pickGallery}
          cameraLabel={copy.answerKey.pickCamera}
          removeLabel={copy.answerKey.removeFile}
        />
        {error ? <p className="text-sm text-[var(--color-danger)]" role="alert">{error}</p> : null}
        {notice ? <p className="text-sm text-[var(--color-success)]" role="status">{notice}</p> : null}
        <Button onClick={onCreate} disabled={!canAdd || create.isPending || files.length === 0}>
          {create.isPending ? copy.submissions.uploading : copy.submissions.uploadAndGrade}
        </Button>
      </Card>

      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-[var(--color-text)]">{copy.submissions.title}</h2>
        <QueryBoundary
          isLoading={query.isLoading}
          error={query.error ? new Error(messageForError(query.error)) : null}
          onRetry={() => void query.refetch()}
          isEmpty={rows.length === 0}
          empty={
            <Card className="py-8 text-center">
              <h3 className="text-base font-semibold text-[var(--color-text)]">{copy.submissions.emptyTitle}</h3>
              <p className="mt-2 text-sm text-[var(--color-text-muted)]">{copy.submissions.emptyBody}</p>
            </Card>
          }
        >
          <div className="space-y-3">
            {rows.map((s) => {
              const name = s.student_name || copy.app.emptyValue
              const score = s.final_total_centipoints ?? s.ai_total_centipoints
              return (
                <Card key={s.id} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <p className="text-base font-semibold text-[var(--color-text)]">{name}</p>
                    <p className="text-sm text-[var(--color-text-muted)]">
                      {[s.absen != null ? copy.submissions.studentNumber(s.absen) : null, s.class_name].filter(Boolean).join(' · ') || copy.app.emptyValue}
                    </p>
                    {s.error_code ? <p className="text-sm text-[var(--color-danger)]">{copy.errors[s.error_code] ?? copy.errors.generic}</p> : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPill label={copy.submissions.status[s.status] ?? copy.app.emptyValue} tone={tone(s.status) as any} />
                    <span className="min-w-[72px] text-sm font-semibold text-[var(--color-text)]">
                      {score != null && s.max_centipoints != null ? copy.submissions.scoreValue(formatPoints(score), formatPoints(s.max_centipoints)) : copy.app.emptyValue}
                    </span>
                    {s.status === 'failed' ? (
                      <Button variant="secondary" onClick={() => retry.mutate(s.id)} disabled={retry.isPending}>
                        {retry.isPending ? copy.submissions.retrying : copy.submissions.retry}
                      </Button>
                    ) : null}
                    <Link className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius)] border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-semibold text-[var(--color-text)]" to={`/exams/${examId}/submissions/${s.id}`}>
                      {copy.submissions.view}
                    </Link>
                  </div>
                </Card>
              )
            })}
          </div>
        </QueryBoundary>
      </div>
    </div>
  )
}
