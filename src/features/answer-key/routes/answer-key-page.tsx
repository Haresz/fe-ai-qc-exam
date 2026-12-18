import { useEffect, useMemo, useState } from 'react'
import { useBlocker, useOutletContext, useParams } from 'react-router-dom'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { StatusPill } from '@/components/ui/status-pill'
import { QueryBoundary } from '@/components/shared/query-boundary'
import { UploadCard } from '@/components/shared/upload-card'
import { copy } from '@/copy/id'
import { messageForError } from '@/lib/api/client'
import type { Exam } from '@/features/exams/schema'
import { useAnswerKey, useConfirmAnswerKey, useRetryAnswerKey, useSaveManualAnswerKey, useUploadAnswerKey } from '../api'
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

type SectionType = AnswerKeySection['type']
type ManualItem = { number: string; value: string }
type ManualSection = { type: SectionType; items: ManualItem[] }

function emptyManual(): ManualSection[] {
  return [{ type: 'multiple_choice', items: [{ number: '1', value: '' }] }]
}

function manualFromKey(key: AnswerKey | null | undefined): ManualSection[] {
  if (!key?.sections?.length) return emptyManual()
  return key.sections.map((s) => ({
    type: s.type,
    items: s.items.map((it) => ({ number: String(it.number), value: it.value })),
  }))
}

function storageKey(examId: string) { return `ai-qc-exam:answer-key-manual:${examId}` }

function loadManualDraft(examId: string): ManualSection[] | null {
  try {
    const raw = localStorage.getItem(storageKey(examId))
    if (!raw) return null
    const parsed = JSON.parse(raw) as ManualSection[]
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null
  } catch { return null }
}

function saveManualDraft(examId: string, sections: ManualSection[]) {
  try { localStorage.setItem(storageKey(examId), JSON.stringify(sections)) } catch { /* ignore */ }
}

function clearManualDraft(examId: string) {
  try { localStorage.removeItem(storageKey(examId)) } catch { /* ignore */ }
}

function parseManualSections(sections: ManualSection[]): { key?: AnswerKey; errors: Record<string,string> } {
  const errors: Record<string,string> = {}
  if (sections.length === 0) errors['sections'] = copy.answerKey.manualFixErrors
  const seenTypes = new Set<string>()
  const out: AnswerKeySection[] = sections.map((section, si) => {
    if (seenTypes.has(section.type)) errors[`sections.${si}.type`] = 'duplicate'
    seenTypes.add(section.type)
    if (section.items.length === 0) errors[`sections.${si}.items`] = copy.answerKey.manualSectionEmpty
    const seenNumbers = new Set<number>()
    const items: AnswerKeyItem[] = section.items.map((item, ii) => {
      const n = Number(item.number)
      if (!Number.isInteger(n) || n < 1) errors[`sections.${si}.items.${ii}.number`] = copy.answerKey.questionNumberInvalid
      else if (seenNumbers.has(n)) errors[`sections.${si}.items.${ii}.number`] = copy.answerKey.questionNumberDuplicate
      else seenNumbers.add(n)
      const value = item.value.trim()
      if (!value) errors[`sections.${si}.items.${ii}.value`] = copy.answerKey.answerRequired
      return { number: Number.isInteger(n) && n > 0 ? n : 0, value, status: 'clear' as const }
    })
    return { type: section.type, items }
  })
  if (Object.keys(errors).length > 0) return { errors }
  return { key: { sections: out }, errors }
}

export function AnswerKeyPage() {
  const { examId = '' } = useParams()
  const { exam } = useOutletContext<OutletCtx>()
  const query = useAnswerKey(examId)
  const upload = useUploadAnswerKey(examId)
  const confirm = useConfirmAnswerKey(examId)
  const retry = useRetryAnswerKey(examId)
  const saveManual = useSaveManualAnswerKey(examId)
  const [files, setFiles] = useState<File[]>([])
  const [draft, setDraft] = useState<AnswerKey | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [dirty, setDirty] = useState(false)
  const [manualOpen, setManualOpen] = useState(false)
  const [manualSections, setManualSections] = useState<ManualSection[]>(() => loadManualDraft(examId) ?? emptyManual())
  const [manualErrors, setManualErrors] = useState<Record<string,string>>({})
  const [manualExamId, setManualExamId] = useState(examId)
  if (manualExamId !== examId) {
    setManualExamId(examId)
    if (!manualOpen) setManualSections(loadManualDraft(examId) ?? emptyManual())
  }

  const serverDraft = query.data?.confirmed ?? query.data?.extracted ?? null
  const effectiveDraft = dirty ? draft : (draft ?? serverDraft)
  const blocker = useBlocker(dirty)

  useEffect(() => {
    if (!manualOpen) return
    saveManualDraft(examId, manualSections)
  }, [examId, manualOpen, manualSections])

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

  const onRetry = () => {
    setActionError(null)
    setNotice(null)
    retry.mutate(undefined, {
      onSuccess: () => setNotice(copy.answerKey.retryQueued),
      onError: (err) => setActionError(messageForError(err)),
    })
  }

  const openManual = () => {
    const base = query.data?.confirmed ?? query.data?.extracted ?? null
    const stored = loadManualDraft(examId)
    setManualSections(stored ?? manualFromKey(base))
    setManualErrors({})
    setManualOpen(true)
    setActionError(null)
    setNotice(null)
  }

  const updateManualItem = (si: number, ii: number, patch: Partial<ManualItem>) => {
    setManualSections((prev) => prev.map((s, sIdx) => sIdx !== si ? s : ({ ...s, items: s.items.map((it, iIdx) => iIdx !== ii ? it : { ...it, ...patch }) })))
  }
  const addManualItem = (si: number) => {
    setManualSections((prev) => prev.map((s, sIdx) => {
      if (sIdx !== si) return s
      const max = s.items.reduce((m, it) => { const n = Number(it.number); return Number.isInteger(n) && n > m ? n : m }, 0)
      return { ...s, items: [...s.items, { number: String(max + 1), value: '' }] }
    }))
  }
  const removeManualItem = (si: number, ii: number) => {
    setManualSections((prev) => prev.map((s, sIdx) => sIdx !== si ? s : ({ ...s, items: s.items.filter((_, iIdx) => iIdx !== ii) })))
  }
  const addManualSection = () => {
    const used = new Set(manualSections.map((s) => s.type))
    const next = (['multiple_choice','short_answer','essay'] as SectionType[]).find((t) => !used.has(t))
    if (!next) return
    setManualSections((prev) => [...prev, { type: next, items: [{ number: '1', value: '' }] }])
  }
  const removeManualSection = (si: number) => setManualSections((prev) => prev.filter((_, i) => i !== si))
  const setManualSectionType = (si: number, type: SectionType) => setManualSections((prev) => prev.map((s, i) => i === si ? { ...s, type } : s))

  const onSaveManual = () => {
    const parsed = parseManualSections(manualSections)
    if (!parsed.key) { setManualErrors(parsed.errors); setActionError(copy.answerKey.manualFixErrors); return }
    setManualErrors({})
    setActionError(null)
    saveManual.mutate(parsed.key, {
      onSuccess: () => {
        clearManualDraft(examId)
        setManualOpen(false)
        setDirty(false)
        setNotice(copy.answerKey.manualSaved)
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

        <UploadCard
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
                {query.data.input_method === 'manual' && query.data.confirmed ? (
                  <p className="mt-2 text-sm text-[var(--color-text-muted)]">{copy.answerKey.manualNotice}</p>
                ) : null}
              </div>
              <StatusPill
                label={copy.answerKey.status[extraction] ?? copy.app.emptyValue}
                tone={extraction === 'done' ? 'success' : extraction === 'processing' ? 'info' : extraction === 'failed' ? 'danger' : 'neutral'}
              />
            </Card>

            {query.data.error_code ? (
              <p className="text-sm text-[var(--color-danger)]" role="alert">{copy.errors[query.data.error_code] ?? copy.errors.generic}</p>
            ) : null}

            {extraction === 'failed' ? (
              <Card className="space-y-3">
                <p className="text-sm text-[var(--color-text)]">
                  {query.data.error_code === 'unreadable'
                    ? copy.answerKey.failedHelpUnreadable
                    : copy.answerKey.failedHelpGeneric}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={onRetry} disabled={retry.isPending || saveManual.isPending || (query.data.image_paths?.length ?? 0) === 0}>
                    {retry.isPending ? copy.answerKey.retrying : copy.answerKey.retrySamePhotos}
                  </Button>
                  <Button variant="secondary" onClick={openManual} disabled={retry.isPending || saveManual.isPending}>
                    {copy.answerKey.enterManual}
                  </Button>
                </div>
                <p className="text-xs text-[var(--color-text-muted)]">{copy.answerKey.failedPhotoTitle}: {copy.answerKey.uploadHint}</p>
              </Card>
            ) : null}

            {effectiveDraft ? (
              <div className="space-y-4">
{effectiveDraft.sections.map((section: AnswerKeySection, sectionIndex) => (
                  <Card key={`${section.type}-${sectionIndex}`} className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-base font-semibold text-[var(--color-text)]">{copy.scoring.sectionTitle[section.type] ?? copy.app.emptyValue}</h3>
                      <span className="text-sm text-[var(--color-text-muted)]">{copy.answerKey.questionCount(section.items.length)}</span>
                    </div>
                    <div className="space-y-2">
                      {section.items.map((item, itemIndex) => (
                        <div key={`${section.type}-${item.number}`} className="grid gap-2 rounded-[var(--radius)] border border-[var(--color-border)] bg-[var(--color-bg)] p-3 md:grid-cols-[64px_1fr_1fr_auto] md:items-start">
                          <div className="text-sm font-semibold text-[var(--color-text)]">{copy.answerKey.questionLabel(item.number)}</div>
                          <label className="block">
                            <span className="mb-1 block text-xs font-semibold text-[var(--color-text-muted)]">{copy.answerKey.answerLabel}</span>
                            <input
                              className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--color-border)] bg-white px-3 py-2 text-base"
                              value={item.value}
                              onChange={(e) => updateItem(sectionIndex, itemIndex, e.target.value)}
                              aria-label={copy.answerKey.answerNumberLabel(item.number)}
                            />
                          </label>
                          <div>
                            <p className="mb-1 text-xs font-semibold text-[var(--color-text-muted)]">{copy.answerKey.rawTextLabel}</p>
                            <p className="min-h-11 rounded-[var(--radius)] border border-[var(--color-border)] bg-white px-3 py-2 text-sm text-[var(--color-text-muted)]">
                              {item.raw_text || copy.app.emptyValue}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 pt-1 md:pt-6">
                            <StatusPill label={copy.answerKey.itemStatus[item.status] ?? copy.app.emptyValue} tone={itemTone(item.status)} />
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
                  <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" type="button" onClick={openManual} disabled={confirm.isPending || saveManual.isPending}>
                      {copy.answerKey.enterManual}
                    </Button>
                    <Button onClick={onConfirm} disabled={confirm.isPending || !effectiveDraft || checkCount > 0}>
                      {confirm.isPending ? copy.app.saving : copy.answerKey.confirm}
                    </Button>
                  </div>
                </div>
              </div>
            ) : extraction === 'idle' ? (
              <Card className="space-y-3">
                <p className="text-sm text-[var(--color-text-muted)]">{copy.answerKey.empty}</p>
                <div>
                  <Button variant="secondary" onClick={openManual}>{copy.answerKey.enterManual}</Button>
                </div>
              </Card>
            ) : null}

            {manualOpen ? (
              <Card className="space-y-4">
                <div>
                  <h3 className="text-base font-semibold text-[var(--color-text)]">{copy.answerKey.manualTitle}</h3>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">{copy.answerKey.manualHint}</p>
                </div>
                {manualSections.map((section, si) => (
                  <div key={`manual-${si}`} className="space-y-3 rounded-[var(--radius)] border border-[var(--color-border)] bg-[var(--color-bg)] p-3">
                    <div className="flex flex-wrap items-end gap-3">
                      <label className="block min-w-[220px]">
                        <span className="mb-1 block text-xs font-semibold text-[var(--color-text-muted)]">{copy.answerKey.sectionType}</span>
                        <select
                          className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--color-border)] bg-white px-3 py-2 text-sm"
                          value={section.type}
                          onChange={(e) => setManualSectionType(si, e.target.value as SectionType)}
                        >
                          <option value="multiple_choice">{copy.scoring.sectionTitle.multiple_choice}</option>
                          <option value="short_answer">{copy.scoring.sectionTitle.short_answer}</option>
                          <option value="essay">{copy.scoring.sectionTitle.essay}</option>
                        </select>
                      </label>
                      <Button variant="ghost" type="button" onClick={() => removeManualSection(si)} disabled={manualSections.length === 1}>
                        {copy.answerKey.removeSection}
                      </Button>
                    </div>
                    {manualErrors[`sections.${si}.items`] ? <p className="text-sm text-[var(--color-danger)]">{manualErrors[`sections.${si}.items`]}</p> : null}
                    <div className="space-y-2">
                      {section.items.map((item, ii) => (
                        <div key={`m-${si}-${ii}`} className="grid gap-2 md:grid-cols-[120px_1fr_auto] md:items-end">
                          <label className="block">
                            <span className="mb-1 block text-xs font-semibold text-[var(--color-text-muted)]">{copy.answerKey.questionNumber}</span>
                            <input className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--color-border)] bg-white px-3 py-2 text-base" inputMode="numeric" value={item.number} onChange={(e) => updateManualItem(si, ii, { number: e.target.value })} />
                            {manualErrors[`sections.${si}.items.${ii}.number`] ? <p className="mt-1 text-xs text-[var(--color-danger)]">{manualErrors[`sections.${si}.items.${ii}.number`]}</p> : null}
                          </label>
                          <label className="block">
                            <span className="mb-1 block text-xs font-semibold text-[var(--color-text-muted)]">{copy.answerKey.expectedAnswer}</span>
                            <input className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--color-border)] bg-white px-3 py-2 text-base" value={item.value} onChange={(e) => updateManualItem(si, ii, { value: e.target.value })} />
                            {manualErrors[`sections.${si}.items.${ii}.value`] ? <p className="mt-1 text-xs text-[var(--color-danger)]">{manualErrors[`sections.${si}.items.${ii}.value`]}</p> : null}
                          </label>
                          <Button variant="ghost" type="button" onClick={() => removeManualItem(si, ii)} disabled={section.items.length === 1}>{copy.answerKey.removeItem}</Button>
                        </div>
                      ))}
                    </div>
                    <Button variant="secondary" type="button" onClick={() => addManualItem(si)}>{copy.answerKey.addItem}</Button>
                  </div>
                ))}
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" type="button" onClick={addManualSection} disabled={manualSections.length >= 3}>{copy.answerKey.addSection}</Button>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Button onClick={onSaveManual} disabled={saveManual.isPending || extraction === 'processing'}>
                    {saveManual.isPending ? copy.answerKey.savingManual : copy.answerKey.saveManual}
                  </Button>
                  <Button variant="secondary" type="button" onClick={() => setManualOpen(false)}>{copy.app.cancel}</Button>
                </div>
              </Card>
            ) : null}
          </div>
        ) : (
          <Card className="space-y-3">
            <p className="text-sm text-[var(--color-text-muted)]">{copy.answerKey.empty}</p>
            <div>
              <Button variant="secondary" onClick={openManual}>{copy.answerKey.enterManual}</Button>
            </div>
          </Card>
        )}
        {!query.data && manualOpen ? (
          <Card className="space-y-4">
            <div>
              <h3 className="text-base font-semibold text-[var(--color-text)]">{copy.answerKey.manualTitle}</h3>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">{copy.answerKey.manualHint}</p>
            </div>
            {manualSections.map((section, si) => (
              <div key={`manual-${si}`} className="space-y-3 rounded-[var(--radius)] border border-[var(--color-border)] bg-[var(--color-bg)] p-3">
                <div className="flex flex-wrap items-end gap-3">
                  <label className="block min-w-[220px]">
                    <span className="mb-1 block text-xs font-semibold text-[var(--color-text-muted)]">{copy.answerKey.sectionType}</span>
                    <select className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--color-border)] bg-white px-3 py-2 text-sm" value={section.type} onChange={(e) => setManualSectionType(si, e.target.value as SectionType)}>
                      <option value="multiple_choice">{copy.scoring.sectionTitle.multiple_choice}</option>
                      <option value="short_answer">{copy.scoring.sectionTitle.short_answer}</option>
                      <option value="essay">{copy.scoring.sectionTitle.essay}</option>
                    </select>
                  </label>
                  <Button variant="ghost" type="button" onClick={() => removeManualSection(si)} disabled={manualSections.length === 1}>{copy.answerKey.removeSection}</Button>
                </div>
                {manualErrors[`sections.${si}.items`] ? <p className="text-sm text-[var(--color-danger)]">{manualErrors[`sections.${si}.items`]}</p> : null}
                <div className="space-y-2">
                  {section.items.map((item, ii) => (
                    <div key={`m-${si}-${ii}`} className="grid gap-2 md:grid-cols-[120px_1fr_auto] md:items-end">
                      <label className="block">
                        <span className="mb-1 block text-xs font-semibold text-[var(--color-text-muted)]">{copy.answerKey.questionNumber}</span>
                        <input className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--color-border)] bg-white px-3 py-2 text-base" inputMode="numeric" value={item.number} onChange={(e) => updateManualItem(si, ii, { number: e.target.value })} />
                        {manualErrors[`sections.${si}.items.${ii}.number`] ? <p className="mt-1 text-xs text-[var(--color-danger)]">{manualErrors[`sections.${si}.items.${ii}.number`]}</p> : null}
                      </label>
                      <label className="block">
                        <span className="mb-1 block text-xs font-semibold text-[var(--color-text-muted)]">{copy.answerKey.expectedAnswer}</span>
                        <input className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--color-border)] bg-white px-3 py-2 text-base" value={item.value} onChange={(e) => updateManualItem(si, ii, { value: e.target.value })} />
                        {manualErrors[`sections.${si}.items.${ii}.value`] ? <p className="mt-1 text-xs text-[var(--color-danger)]">{manualErrors[`sections.${si}.items.${ii}.value`]}</p> : null}
                      </label>
                      <Button variant="ghost" type="button" onClick={() => removeManualItem(si, ii)} disabled={section.items.length === 1}>{copy.answerKey.removeItem}</Button>
                    </div>
                  ))}
                </div>
                <Button variant="secondary" type="button" onClick={() => addManualItem(si)}>{copy.answerKey.addItem}</Button>
              </div>
            ))}
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" type="button" onClick={addManualSection} disabled={manualSections.length >= 3}>{copy.answerKey.addSection}</Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={onSaveManual} disabled={saveManual.isPending || extraction === 'processing'}>{saveManual.isPending ? copy.answerKey.savingManual : copy.answerKey.saveManual}</Button>
              <Button variant="secondary" type="button" onClick={() => setManualOpen(false)}>{copy.app.cancel}</Button>
            </div>
          </Card>
        ) : null}
      </QueryBoundary>
      {blocker.state === 'blocked' ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4" role="dialog" aria-modal="true" aria-label={copy.app.unsavedTitle}>
          <Card className="w-full max-w-md">
            <h2 className="text-lg font-semibold text-[var(--color-text)]">{copy.app.unsavedTitle}</h2>
            <p className="mt-2 text-sm text-[var(--color-text-muted)]">{copy.app.unsavedBody}</p>
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="secondary" onClick={() => blocker.reset()}>{copy.app.stay}</Button>
              <Button variant="danger" onClick={() => blocker.proceed()}>{copy.app.leave}</Button>
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  )
}
