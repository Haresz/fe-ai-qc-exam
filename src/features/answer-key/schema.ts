import { z } from 'zod'

export const answerKeyItemSchema = z.object({
  number: z.number().int().min(1),
  value: z.string(),
  raw_text: z.string().optional(),
  status: z.enum(['clear', 'ambiguous', 'blank', 'unreadable']),
  alternates: z.array(z.string()).optional(),
})

export const answerKeySectionSchema = z.object({
  type: z.enum(['multiple_choice', 'short_answer', 'essay']),
  items: z.array(answerKeyItemSchema).min(1),
})

export const answerKeySchema = z.object({
  sections: z.array(answerKeySectionSchema).min(1),
})

export type AnswerKey = z.infer<typeof answerKeySchema>
export type AnswerKeyItem = z.infer<typeof answerKeyItemSchema>
export type AnswerKeySection = z.infer<typeof answerKeySectionSchema>

export const answerKeyResponseSchema = z.object({
  exam_id: z.string().uuid(),
  exam_status: z.enum(['draft', 'key_review', 'key_confirmed', 'archived']),
  extraction_status: z.enum(['idle', 'processing', 'done', 'failed']),
  input_method: z.enum(['ai', 'manual']),
  image_paths: z.array(z.string()),
  extracted: answerKeySchema.nullable().optional(),
  confirmed: answerKeySchema.nullable().optional(),
  confirmed_at: z.string().nullable().optional(),
  error_code: z.string().nullable().optional(),
  attempts: z.number().int().min(0),
  model: z.string().nullable().optional(),
  prompt_version: z.string().nullable().optional(),
  created_at: z.string(),
  updated_at: z.string(),
})

export type AnswerKeyResponse = z.infer<typeof answerKeyResponseSchema>

export const uploadUrlSchema = z.object({
  upload_url: z.string(),
  path: z.string(),
  token: z.string(),
})

export type UploadUrl = z.infer<typeof uploadUrlSchema>
