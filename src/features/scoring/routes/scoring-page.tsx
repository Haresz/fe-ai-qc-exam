import { useEffect, useMemo, useState } from 'react'
import { Link, useBlocker, useParams } from 'react-router-dom'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form-field'
import { StatusPill } from '@/components/ui/status-pill'
import { QueryBoundary } from '@/components/shared/query-boundary'
import { copy } from '@/copy/id'
import { ApiError, messageForError } from '@/lib/api/client'
import { scoringTotal, sectionMaxPoints, suggestPointsEach } from '@/lib/points'
import { useScoringConfig, useSaveScoringConfig } from '../api'
import { defaultScoringForm, scoringFormSchema, type ScoringFormValues } from '../schema'

function numberValue(value: string): number {
  if (value.trim() === '') return 0
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

function scoringSaveErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.code === 'invalid_input' && error.details && typeof error.details === 'object') {
    const details = error.details as Record<string, unknown>
    const messages: string[] = []
    for (const [field, value] of Object.entries(details)) {
      if (typeof value !== 'string') continue
      const m = field.match(/^sections\[(\d+)\]\.question_count$/)
      if (m) {
        const count = value.match(/^must be (\d+) to match the confirmed answer key$/)?.[1]
        if (count !== undefined) {
          const n = Number(count)
          messages.push(n === 0 ? copy.scoring.sectionNotInKey : copy.scoring.questionCountMismatch(n))
        } else messages.push(copy.scoring.questionCountMismatchGeneric)
        continue
      }
      if (field.startsWith('sections.') && value === 'confirmed answer key has this section') {
        messages.push(copy.scoring.sectionMissingInConfig)
        continue
      }
    }
    if (messages.length > 0) return messages.join(' ')
  }
  return messageForError(error)
}

export function ScoringPage() {
  const { examId = '' } = useParams()
  const query = useScoringConfig(examId)
  const save = useSaveScoringConfig(examId)
  const [notice, setNotice] = useState<string | null>(null)

  const form = useForm<ScoringFormValues>({
    resolver: zodResolver(scoringFormSchema),
    defaultValues: defaultScoringForm,
  })
  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'sections' })
  const values = useWatch({ control: form.control }) as ScoringFormValues
  const sectionTypes = (values.sections ?? []).map((s) => s.type)

  useEffect(() => {
    if (!query.data) return
    form.reset({
      target_total: query.data.config.target_total,
      notes: query.data.notes ?? '',
      sections: query.data.config.sections.map((s) => ({
        type: s.type,
        question_count: s.question_count,
        points_each: s.points_each,
        penalty_each: s.penalty_each ?? 0,
        strictness: s.type === 'essay' ? (s.strictness ?? 'medium') : undefined,
        per_question_points: s.per_question_points ?? {},
      })),
    })
  }, [query.data, form])

  const blocker = useBlocker(form.formState.isDirty && !save.isSuccess)

  const total = useMemo(() => scoringTotal({ sections: values.sections ?? [] }), [values.sections])
  const target = values.target_total ?? 0
  const matches = total === target

  const canAutoFix = useMemo(() => {
    const sections = values.sections ?? []
    const totalQuestions = sections.reduce((sum, s) => sum + (s.question_count || 0), 0)
    const suggested = suggestPointsEach(totalQuestions, target)
    return suggested !== null
  }, [values.sections, target])

  const applyAutoFix = () => {
    const sections = values.sections ?? []
    const totalQuestions = sections.reduce((sum, s) => sum + (s.question_count || 0), 0)
    const suggested = suggestPointsEach(totalQuestions, target)
    if (suggested === null) return
    sections.forEach((_s, index) => {
      form.setValue(`sections.${index}.points_each`, suggested, { shouldDirty: true, shouldValidate: true })
      form.setValue(`sections.${index}.per_question_points`, {}, { shouldDirty: true })
    })
  }

  const onSubmit = (formValues: ScoringFormValues) => {
    setNotice(null)
    save.mutate(formValues, {
      onSuccess: () => {
        setNotice(copy.scoring.saved)
        form.reset(formValues)
      },
      onError: (err) => {
        if (!(err instanceof ApiError) || err.code !== 'invalid_input' || !err.details || typeof err.details !== 'object') return
        const details = err.details as Record<string, unknown>
        for (const [field, value] of Object.entries(details)) {
          if (typeof value !== 'string') continue
          const m = field.match(/^sections\[(\d+)\]\.question_count$/)
          if (m) {
            const idx = Number(m[1])
            const count = value.match(/^must be (\d+) to match the confirmed answer key$/)?.[1]
            const n = count !== undefined ? Number(count) : null
            form.setError(`sections.${idx}.question_count`, {
              type: 'server',
              message: n === null ? copy.scoring.questionCountMismatchGeneric : n === 0 ? copy.scoring.sectionNotInKey : copy.scoring.questionCountMismatch(n),
            })
          }
          if (field.startsWith('sections.') && value === 'confirmed answer key has this section') {
            // section exists in key but not configured - shown via summary
          }
        }
      },
    })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-[var(--color-text-muted)]">
            <Link to="/exams">{copy.app.back}</Link>
          </p>
          <h1 className="mt-2 text-2xl font-bold text-[var(--color-text)]">{copy.scoring.title}</h1>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">{copy.scoring.subtitle}</p>
        </div>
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
        {query.data === null ? (
          <p className="rounded-[var(--radius)] bg-[var(--color-info-soft)] px-4 py-3 text-sm text-[var(--color-info)]">
            {copy.scoring.notSetYet}
          </p>
        ) : null}

        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <Card className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-xs">
                <FormField
                  label={copy.scoring.targetTotal}
                  name="target_total"
                  type="number"
                  min={0}
                  value={String(values.target_total ?? 0)}
                  onChange={(e) => form.setValue('target_total', numberValue(e.target.value), { shouldDirty: true, shouldValidate: true })}
                />
              </div>
              <div className="min-w-[220px] rounded-[var(--radius)] border border-[var(--color-border)] bg-[var(--color-bg)] p-4">
                <p className="text-sm text-[var(--color-text-muted)]">{copy.scoring.currentTotal}</p>
                <p className="mt-1 text-xl font-bold text-[var(--color-text)]">
                  {total} <span className="text-sm font-semibold text-[var(--color-text-muted)]">{copy.scoring.of} {target}</span>
                </p>
                <div className="mt-2">
                  <StatusPill label={matches ? copy.scoring.match : copy.scoring.mismatch(total, target)} tone={matches ? 'success' : 'warning'} />
                </div>
              </div>
            </div>
            {!matches ? (
              <div className="flex flex-wrap items-center gap-3">
                <Button type="button" variant="secondary" onClick={applyAutoFix} disabled={!canAutoFix}>
                  {copy.scoring.fixTotal}
                </Button>
                <p className="text-sm text-[var(--color-text-muted)]">{canAutoFix ? copy.scoring.fixTotalHint : copy.scoring.cannotFix}</p>
              </div>
            ) : null}
          </Card>

          <Card className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[var(--color-text-muted)]">{copy.scoring.sectionPickerHint}</p>
              <div className="flex flex-wrap gap-2">
                {(['multiple_choice','short_answer','essay'] as const).map((type) => (
                  <Button key={type} type="button" variant="secondary" disabled={sectionTypes.includes(type)} onClick={() => append({ type, question_count: 1, points_each: 0, penalty_each: 0, ...(type === 'essay' ? { strictness: 'medium' as const } : {}), per_question_points: {} })}>
                    {copy.scoring.addSection}: {copy.scoring.sectionTitle[type]}
                  </Button>
                ))}
              </div>
            </div>
          </Card>

          {fields.map((field, index) => {
            const section = values.sections?.[index]
            const type = section?.type ?? field.type
            const sectionTotal = section ? sectionMaxPoints(section) : 0
            return (
              <Card key={field.id} className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-[var(--color-text)]">{copy.scoring.sectionTitle[type] ?? copy.app.emptyValue}</h2>
                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">{copy.scoring.questionCountHint}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusPill label={copy.scoring.sectionTotal(sectionTotal)} tone="neutral" />
                    <Button type="button" variant="ghost" onClick={() => remove(index)} disabled={fields.length === 1}>{copy.scoring.removeSection}</Button>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <FormField
                    label={copy.scoring.questionCount}
                    name={`sections.${index}.question_count`}
                    type="number"
                    min={1}
                    value={String(section?.question_count ?? 0)}
                    onChange={(e) =>
                      form.setValue(`sections.${index}.question_count`, Math.max(0, numberValue(e.target.value)), {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                    error={form.formState.errors.sections?.[index]?.question_count?.message}
                  />
                  <FormField
                    label={copy.scoring.pointsEach}
                    name={`sections.${index}.points_each`}
                    type="number"
                    min={0}
                    value={String(section?.points_each ?? 0)}
                    onChange={(e) =>
                      form.setValue(`sections.${index}.points_each`, numberValue(e.target.value), {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                    error={form.formState.errors.sections?.[index]?.points_each?.message}
                  />
                  {type !== 'essay' ? (
                    <FormField
                      label={copy.scoring.penaltyEach}
                      name={`sections.${index}.penalty_each`}
                      type="number"
                      min={0}
                      hint={copy.scoring.penaltyHint}
                      value={String(section?.penalty_each ?? 0)}
                      onChange={(e) =>
                        form.setValue(`sections.${index}.penalty_each`, numberValue(e.target.value), {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                      error={form.formState.errors.sections?.[index]?.penalty_each?.message}
                    />
                  ) : (
                    <div />
                  )}
                </div>

                {type === 'essay' ? (
                  <div className="space-y-3">
                    <p className="text-sm font-semibold text-[var(--color-text)]">{copy.scoring.strictness}</p>
                    <div className="grid gap-3 md:grid-cols-3">
                      {(['strict', 'medium', 'lenient'] as const).map((option) => {
                        const selected = section?.strictness === option
                        const meta = copy.scoring.strictnessOptions[option]
                        return (
                          <label
                            key={option}
                            className={`block cursor-pointer rounded-[var(--radius)] border p-3 ${selected ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)]' : 'border-[var(--color-border)] bg-white'}`}
                          >
                            <input
                              type="radio"
                              className="sr-only"
                              name={`sections.${index}.strictness`}
                              value={option}
                              checked={selected}
                              onChange={() => form.setValue(`sections.${index}.strictness`, option, { shouldDirty: true, shouldValidate: true })}
                            />
                            <span className="block text-sm font-semibold text-[var(--color-text)]">{meta?.label ?? option}</span>
                            <span className="mt-1 block text-sm text-[var(--color-text-muted)]">{meta?.hint ?? ''}</span>
                          </label>
                        )
                      })}
                    </div>
                  </div>
                ) : null}

                <details className="rounded-[var(--radius)] border border-[var(--color-border)] bg-[var(--color-bg)] p-3">
                  <summary className="cursor-pointer text-sm font-semibold text-[var(--color-text)]">{copy.scoring.perQuestion}</summary>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
                    {Array.from({ length: Math.max(0, section?.question_count ?? 0) }, (_, i) => {
                      const q = String(i + 1)
                      const override = section?.per_question_points?.[q]
                      return (
                        <label key={q} className="block">
                          <span className="mb-1 block text-sm text-[var(--color-text-muted)]">{copy.scoring.questionLabel(Number(q))}</span>
                          <input
                            type="number"
                            min={0}
                            className="min-h-11 w-full rounded-[var(--radius)] border border-[var(--color-border)] bg-white px-3 py-2 text-base"
                            value={override ?? ''}
                            placeholder={String(section?.points_each ?? 0)}
                            onChange={(e) => {
                              const next = { ...(section?.per_question_points ?? {}) }
                              if (e.target.value === '') {
                                delete next[q]
                              } else {
                                next[q] = numberValue(e.target.value)
                              }
                              form.setValue(`sections.${index}.per_question_points`, next, { shouldDirty: true, shouldValidate: true })
                            }}
                          />
                        </label>
                      )
                    })}
                  </div>
                </details>
              </Card>
            )
          })}

          <Card className="space-y-3">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-[var(--color-text)]">{copy.scoring.notesLabel}</span>
              <textarea aria-label={copy.scoring.notesLabel}
                className="w-full rounded-[var(--radius)] border border-[var(--color-border)] bg-white px-3 py-2 text-base outline-none"
                rows={4}
                maxLength={2000}
                placeholder={copy.scoring.notesPlaceholder}
                {...form.register('notes')}
              />
            </label>
            <p className="text-sm text-[var(--color-text-muted)]">{copy.scoring.notesHint}</p>
          </Card>

          {save.error ? (
            <div className="rounded-[var(--radius)] bg-[var(--color-danger-soft)] px-4 py-3 text-sm text-[var(--color-danger)]" role="alert">
              <p>{scoringSaveErrorMessage(save.error)}</p>
            </div>
          ) : null}

          {!matches ? (
            <p className="text-sm text-[var(--color-warning)]" role="status">
              {copy.scoring.mismatch(total, target)}
            </p>
          ) : null}

          <div className="sticky bottom-0 flex flex-col gap-3 border-t border-[var(--color-border)] bg-[var(--color-bg)] py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-[var(--color-text-muted)]">
              {copy.scoring.currentTotal}: <span className="font-semibold text-[var(--color-text)]">{total} / {target}</span>
            </p>
            <Button type="submit" disabled={!matches || save.isPending}>
              {save.isPending ? copy.app.saving : copy.scoring.save}
            </Button>
          </div>
        </form>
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
