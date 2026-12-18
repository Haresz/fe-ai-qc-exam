import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { FormField } from '@/components/ui/form-field'
import { copy } from '@/copy/id'
import { examFormSchema, type Exam, type ExamFormValues } from '../schema'

type Props = {
  open: boolean
  exam?: Exam | null
  busy?: boolean
  error?: string | null
  onClose: () => void
  onSubmit: (values: ExamFormValues) => void
}

export function ExamFormDialog({ open, exam, busy, error, onClose, onSubmit }: Props) {
  const form = useForm<ExamFormValues>({
    resolver: zodResolver(examFormSchema),
    defaultValues: { title: '', subject: '', class_name: '' },
  })

  useEffect(() => {
    if (!open) return
    form.reset({
      title: exam?.title ?? '',
      subject: exam?.subject ?? '',
      class_name: exam?.class_name ?? '',
    })
  }, [open, exam, form])

  if (!open) return null

  const title = exam ? copy.exams.editTitle : copy.exams.createTitle

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4" role="dialog" aria-modal="true" aria-label={title}>
      <Card className="w-full max-w-lg">
        <h2 className="text-xl font-semibold text-[var(--color-text)]">{title}</h2>
        <form className="mt-5 space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <FormField
            label={copy.exams.examTitle}
            placeholder={copy.exams.examTitlePlaceholder}
            error={form.formState.errors.title?.message}
            {...form.register('title')}
          />
          <FormField
            label={copy.exams.subject}
            placeholder={copy.exams.subjectPlaceholder}
            error={form.formState.errors.subject?.message}
            {...form.register('subject')}
          />
          <FormField
            label={copy.exams.className}
            placeholder={copy.exams.classNamePlaceholder}
            error={form.formState.errors.class_name?.message}
            {...form.register('class_name')}
          />
          {error ? (
            <p className="text-sm text-[var(--color-danger)]" role="alert">
              {error}
            </p>
          ) : null}
          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={onClose} disabled={busy}>
              {copy.app.cancel}
            </Button>
            <Button type="submit" disabled={busy}>
              {busy ? copy.app.saving : copy.exams.save}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
