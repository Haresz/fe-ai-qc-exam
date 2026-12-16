import { z } from 'zod'

export const submissionStatusSchema = z.enum(['processing', 'review_needed', 'graded', 'failed'])
export const sectionTypeSchema = z.enum(['multiple_choice', 'short_answer', 'essay'])
export const itemStatusSchema = z.enum(['clear', 'ambiguous', 'blank', 'unreadable'])

export const extractedFieldSchema = z.object({ value: z.string(), status: itemStatusSchema })
export const extractedStudentSchema = z.object({
  name: extractedFieldSchema,
  absen: extractedFieldSchema,
  class_name: extractedFieldSchema,
})

export const submissionAnswerSchema = z.object({
  number: z.number().int().min(1),
  value: z.string(),
  raw_text: z.string().nullable().optional(),
  status: itemStatusSchema,
})

export const submissionAnswerSectionSchema = z.object({
  type: sectionTypeSchema,
  items: z.array(submissionAnswerSchema),
})

export const extractedSheetSchema = z.object({
  student: extractedStudentSchema,
  sections: z.array(submissionAnswerSectionSchema),
})

export const scoreItemSchema = z.object({
  number: z.number().int().min(1),
  expected: z.string(),
  given: z.string(),
  awarded_centipoints: z.number().int().min(0),
  max_centipoints: z.number().int().min(0),
  status: z.enum(['correct', 'wrong', 'blank', 'partial', 'unreadable']),
  reason: z.string().nullable().optional(),
  overridden: z.boolean(),
})

export const scoreSectionSchema = z.object({
  type: sectionTypeSchema,
  subtotal_centipoints: z.number().int(),
  max_centipoints: z.number().int(),
  items: z.array(scoreItemSchema),
})

export const wrongQuestionSchema = z.object({ section: sectionTypeSchema, number: z.number().int().min(1) })

export const scoreResultSchema = z.object({
  sections: z.array(scoreSectionSchema),
  total_centipoints: z.number().int(),
  max_centipoints: z.number().int(),
  wrong_questions: z.array(wrongQuestionSchema),
})

export const submissionSchema = z.object({
  id: z.string().uuid(),
  exam_id: z.string().uuid(),
  upload_id: z.string().uuid(),
  student_name: z.string().nullable().optional(),
  absen: z.number().int().nullable().optional(),
  class_name: z.string().nullable().optional(),
  image_paths: z.array(z.string()),
  status: submissionStatusSchema,
  error_code: z.string().nullable().optional(),
  attempts: z.number().int().min(0),
  extracted: extractedSheetSchema.nullable().optional(),
  ai_result: scoreResultSchema.nullable().optional(),
  final_result: scoreResultSchema.nullable().optional(),
  ai_total_centipoints: z.number().int().nullable().optional(),
  final_total_centipoints: z.number().int().nullable().optional(),
  max_centipoints: z.number().int().nullable().optional(),
  model: z.string().nullable().optional(),
  prompt_version: z.string().nullable().optional(),
  finalized_at: z.string().nullable().optional(),
  created_at: z.string(),
  updated_at: z.string(),
})

export type Submission = z.infer<typeof submissionSchema>
export type ScoreResult = z.infer<typeof scoreResultSchema>
export type ScoreSection = z.infer<typeof scoreSectionSchema>
export type ScoreItem = z.infer<typeof scoreItemSchema>

export const submissionListSchema = z.object({
  submissions: z.array(submissionSchema),
  limit: z.number(),
  offset: z.number(),
})

export const uploadUrlSchema = z.object({
  upload_url: z.string(),
  path: z.string(),
  token: z.string(),
})

export const finalizeItemSchema = z.object({
  number: z.number().int().min(1),
  expected: z.string(),
  given: z.string(),
  awarded_centipoints: z.number().int().min(0),
  max_centipoints: z.number().int().min(0),
  status: z.string(),
  reason: z.string().nullable().optional(),
  overridden: z.boolean(),
})

export const finalizeSectionSchema = z.object({
  type: sectionTypeSchema,
  subtotal_centipoints: z.number().int(),
  max_centipoints: z.number().int(),
  items: z.array(finalizeItemSchema).min(1),
})

export const finalizeRequestSchema = z.object({
  sections: z.array(finalizeSectionSchema),
})
