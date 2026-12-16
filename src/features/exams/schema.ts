import { z } from 'zod'
import { copy } from '@/copy/id'

export const examSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  subject: z.string().optional(),
  class_name: z.string().optional(),
  status: z.enum(['draft', 'key_review', 'key_confirmed', 'archived']),
  created_at: z.string(),
  updated_at: z.string(),
})

export type Exam = z.infer<typeof examSchema>

export const examListSchema = z.object({
  exams: z.array(examSchema),
  limit: z.number(),
  offset: z.number(),
})

export type ExamList = z.infer<typeof examListSchema>

export const examFormSchema = z.object({
  title: z.string().trim().min(1, copy.form.required).max(200),
  subject: z.string().trim().max(100),
  class_name: z.string().trim().max(50),
})

export type ExamFormValues = z.infer<typeof examFormSchema>

export function toExamPayload(values: ExamFormValues) {
  const payload: { title: string; subject?: string; class_name?: string } = {
    title: values.title.trim(),
  }
  const subject = values.subject.trim()
  const className = values.class_name.trim()
  if (subject) payload.subject = subject
  if (className) payload.class_name = className
  return payload
}
