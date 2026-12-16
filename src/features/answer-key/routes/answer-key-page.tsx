import { useEffect, useMemo, useState } from 'react'
import { useBlocker, useOutletContext, useParams } from 'react-router-dom'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { StatusPill } from '@/components/ui/status-pill'
import { QueryBoundary } from '@/components/shared/query-boundary'
import { UploadDropzone } from '@/components/shared/upload-dropzone'
import { copy } from '@/copy/id'
import { messageForError } from '@/lib/api/client'
import type { Exam } from '@/features/exams/schema'
import { useAnswerKey, useConfirmAnswerKey, useUploadAnswerKey } from '../api'
import type { AnswerKey, AnswerKeyItem, AnswerKeySection } from '../schema'

type OutletCtx = { exam: Exam }

function itemTone(status: AnswerKeyItem['status']) {
  if (status === 'ambiguous' || status === 'unreadable') return 'warning'
  if (status === 'blank') return 'neutral'
  return 'success'
}

function needsCheck(item: AnswerKeyItem) {
  return item.status === 'ambiguous' || item.status === 'unreadable'
}

export function AnswerKeyPage() {
  const { examId = '' } = useParams()
  const { exam } = useOutletContext<OutletCtx>()
  const query = useAnswerKey(examId)
  const upload = useUploadAnswerKey(examId)
  const confirm = useConfirmAnswerKey(examId)
  const [files, setFiles] = useState<File[]>([])
  const [draft, setDraft] = useState<AnswerKey | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [dirty, setDirty] = useState(false)

  const serverDraft = query.data?.confirmed ?? query.data?.extracted ?? null
  const effectiveDraft = dirty ? draft : (draft ?? serverDraft)
  const blocker = useBlocker(dirty)

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (!dirty) return
      e.preventDefault()
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [dirty])

  const extraction = query.data?.extraction_status ?? 'idle'
  const checkCount = useMemo(
    () => (effectiveDraft?.sections ?? []).flatMap((s) => s.items).filter(needsCheck).length,
    [effectiveDraft],
  )

  const updateItem = (sectionIndex: number, itemIndex: number, value: string) => {
    setDraft((current) => {
      const base = current ?? serverDraft
      if (!base) return current
      const sections = base.sections.map((section, si) => {
        if (si !== sectionIndex) return section
        const items = section.items.map((item, ii) => {
          if (ii !== itemIndex) return item
          const nextStatus = item.status === 'ambiguous' || item.status === 'unreadable' ? 'clear' : item.status
          return { ...item, value, status: nextStatus }
        })
        return { ...section, items }
      })
      return { sections }
    })
    setDirty(true)
    setNotice(null)
  }

  const markChecked = (sectionIndex: number, itemIndex: number) => {
    setDraft((current) => {
      const base = current ?? serverDraft
      if (!base) return current
      const sections = base.sections.map((section, si) => {
        if (si !== sectionIndex) return section
        const items = section.items.map((item, ii) => (ii === itemIndex ? { ...item, status: 'clear' as const } : item))
        return { ...section, items }
      })
      return { sections }
    })
    setDirty(true)
  }

  const onUpload = () => {
    setActionError(null)
    setNotice(null)
    upload.mutate(files, {
      onSuccess: () => {
        setFiles([])
        setDirty(false)
        setNotice(copy.answerKey.uploaded)
      },
      onError: (err) => {
        const code = err instanceof Error ? err.message : ''
        if (code === 'UNSUPPORTED_IMAGE') { setActionError(copy.answerKey.unsupportedImage); return }
        if (code === 'IMAGE_TOO_LARGE') { setActionError(copy.answerKey.imageTooLarge); return }
        if (code === 'UPLOAD_FAILED') { setActionError(copy.answerKey.uploadFailed); return }
        setActionError(messageForError(err))
      },
    })
  }

  const onConfirm = () => {
    if (!effectiveDraft) return
    setActionError(null)
    confirm.mutate(effectiveDraft, {
      onSuccess: () => {
        setDirty(false)
        setNotice(copy.answerKey.confirmed)
      },
      onError: (err) => setActionError(messageForError(err)),
    })
  }

  return (
    <div className="space-y-5">
      <Card className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-[var(--color-text)]">{copy.answerKey.title}</h2>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">{copy.answerKey.subtitle}</p>
        </div>

        <UploadDropzone
          files={files}
          onChange={setFiles}
          disabled={upload.isPending}
          title={copy.answerKey.uploadTitle}
          hint={copy.answerKey.uploadHint}
          pickLabel={copy.answerKey.pickGallery}
          cameraLabel={copy.answerKey.pickCamera}
          removeLabel={copy.answerKey.removeFile}
        />

        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={onUpload} disabled={upload.isPending || files.length === 0}>
            {upload.isPending ? copy.answerKey.uploading : copy.answerKey.startUpload}
          </Button>
          {exam.status === 'key_confirmed' ? <StatusPill label={copy.answerKey.keyConfirmed} tone="success" /> : null}
        </div>
      </Card>

      {notice ? (
        <p className="rounded-[var(--radius)] bg-[var(--color-success-soft)] px-4 py-3 text-sm text-[var(--color-success)]" role="status" aria-live="polite">
          {notice}
        </p>
      ) : null}
      {actionError ? (
        <p className="rounded-[var(--radius)] bg-[var(--color-danger-soft)] px-4 py-3 text-sm text-[var(--color-danger)]" role="alert">
          {actionError}
        </p>
      ) : null}

      <QueryBoundary
        isLoading={query.isLoading}
        error={query.error ? new Error(messageForError(query.error)) : null}
        onRetry={() => void query.refetch()}
      >
        {query.data ? (
          <div className="space-y-4">
            <Card className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[var(--color-text)]">{copy.answerKey.statusLabel}</p>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                  {extraction === 'processing'
                    ? copy.answerKey.processing
                    : extraction === 'failed'
                      ? copy.answerKey.failed
                      : extraction === 'done'
                        ? copy.answerKey.done
                        : copy.answerKey.idle}
                </p>
              </div>
              <StatusPill
                label={copy.answerKey.status[extraction] ?? extraction}
                tone={extraction === 'done' ? 'success' : extraction === 'processing' ? 'info' : extraction === 'failed' ? 'danger' : 'neutral'}
              />
            </Card>

            {query.data.error_code ? (
              <p className="text-sm text-[var(--color-danger)]" role="alert">{copy.errors[query.data.error_code] ?? copy.errors.generic}</p>
            ) : null}

            {effectiveDraft ? (
              <div className="space-y-4">
{effectiveDraft.sections.map((section: AnswerKeySection, sectionIndex) => (
                  <Card key={`${section.type}-${sectionIndex}`} className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-base font-semibold text-[var(--color-text)]">{copy.scoring.sectionTitle[section.type] ?? section.type}</h3>
                      <span className="text-sm text-[var(--color-text-muted)]">{section.items.length} soal</span>
                    </div>
                    <div className="space-y-2">
                      {section.items.map((item, itemIndex) => (
                        <div key={`${section.type}-${item.number}`} className="grid gap-2 rounded-[var(--radius)] border border-[var(--color-border)] bg-[var(--color-bg)] p-3 md:grid-cols-[64px_1fr_1fr_auto] md:items-start">
                          <div className="text-sm font-semibold text-[var(--color-text)]">No. {item.number}</div>
                          <label className="block">
                            <span className="mb-1 block text-xs font-semibold text-[var(--color-text-muted)]">{copy.answerKey.answerLabel}</span>
                            <input
                              className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--color-border)] bg-white px-3 py-2 text-base"
                              value={item.value}
                              onChange={(e) => updateItem(sectionIndex, itemIndex, e.target.value)}
                              aria-label={`${copy.answerKey.answerLabel} ${item.number}`}
                            />
                          </label>
                          <div>
                            <p className="mb-1 text-xs font-semibold text-[var(--color-text-muted)]">{copy.answerKey.rawTextLabel}</p>
                            <p className="min-h-11 rounded-[var(--radius)] border border-[var(--color-border)] bg-white px-3 py-2 text-sm text-[var(--color-text-muted)]">
                              {item.raw_text || '-'}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 pt-1 md:pt-6">
                            <StatusPill label={copy.answerKey.itemStatus[item.status] ?? item.status} tone={itemTone(item.status)} />
                            {needsCheck(item) ? (
                              <button type="button" className="text-sm font-semibold text-[var(--color-primary)] underline" onClick={() => markChecked(sectionIndex, itemIndex)}>
                                {copy.answerKey.markChecked}
                              </button>
                            ) : null}
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                ))}

                <div className="sticky bottom-0 flex flex-col gap-3 border-t border-[var(--color-border)] bg-[var(--color-bg)] py-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-[var(--color-text-muted)]">
                    {checkCount > 0 ? copy.answerKey.needsCheckCount(checkCount) : copy.answerKey.readyToConfirm}
                  </p>
                  <Button onClick={onConfirm} disabled={confirm.isPending || !effectiveDraft || checkCount > 0}>
                    {confirm.isPending ? copy.app.saving : copy.answerKey.confirm}
                  </Button>
                </div>
              </div>
            ) : extraction === 'idle' ? (
              <Card>
                <p className="text-sm text-[var(--color-text-muted)]">{copy.answerKey.empty}</p>
              </Card>
            ) : null}
          </div>
        ) : (
          <Card>
            <p className="text-sm text-[var(--color-text-muted)]">{copy.answerKey.empty}</p>
          </Card>
        )}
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
