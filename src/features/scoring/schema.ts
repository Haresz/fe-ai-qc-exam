import { z } from 'zod'
import { copy } from '@/copy/id'

const wholeNumber = (message: string) =>
  z.number({ message }).int(message).min(0, message)

export const scoringSectionSchema = z
  .object({
    type: z.enum(['multiple_choice', 'short_answer', 'essay']),
    question_count: z.number().int().min(1, copy.form.required),
    points_each: wholeNumber(copy.scoring.pointsError),
    penalty_each: wholeNumber(copy.scoring.penaltyError).default(0),
    strictness: z.enum(['strict', 'medium', 'lenient']).optional(),
    per_question_points: z.record(z.string(), z.number().int().min(0)).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.type === 'essay' && !value.strictness) {
      ctx.addIssue({ code: 'custom', message: copy.form.required, path: ['strictness'] })
    }
  })

export const scoringConfigSchema = z.object({
  target_total: z.number().int().min(0),
  sections: z.array(scoringSectionSchema).min(1),
})

export const scoringFormSchema = z.object({
  target_total: z.number().int().min(0),
  notes: z.string().max(2000),
  sections: z.array(scoringSectionSchema).min(1),
})

export type ScoringFormValues = z.infer<typeof scoringFormSchema>
export type ScoringSectionForm = z.infer<typeof scoringSectionSchema>

export const defaultScoringForm: ScoringFormValues = {
  target_total: 100,
  notes: '',
  sections: [
    { type: 'multiple_choice', question_count: 20, points_each: 2, penalty_each: 0 },
    { type: 'short_answer', question_count: 5, points_each: 4, penalty_each: 0 },
    { type: 'essay', question_count: 2, points_each: 20, penalty_each: 0, strictness: 'medium' },
  ],
}
