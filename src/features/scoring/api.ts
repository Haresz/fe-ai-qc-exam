import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, ApiError } from '@/lib/api/client'
import { scoringKeys } from '@/lib/api/query-keys'
import { scoringConfigSchema, type ScoringFormValues } from './schema'
import { z } from 'zod'

const scoringResponseSchema = z.object({
  config: scoringConfigSchema,
  notes: z.string().nullable(),
  updated_at: z.string(),
})

export type ScoringResponse = z.infer<typeof scoringResponseSchema>

export function useScoringConfig(examId: string) {
  return useQuery({
    queryKey: scoringKeys.detail(examId),
    queryFn: async () => {
      try {
        return scoringResponseSchema.parse(await api.get(`/v1/exams/${examId}/scoring`))
      } catch (error) {
        if (error instanceof ApiError && error.code === 'not_found') return null
        throw error
      }
    },
    enabled: Boolean(examId),
  })
}

export function useSaveScoringConfig(examId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values: ScoringFormValues) => {
      const payload = {
        config: {
          target_total: values.target_total,
          sections: values.sections.map((section) => ({
            type: section.type,
            question_count: section.question_count,
            points_each: section.points_each,
            penalty_each: section.penalty_each ?? 0,
            ...(section.type === 'essay' && section.strictness ? { strictness: section.strictness } : {}),
            ...(section.per_question_points && Object.keys(section.per_question_points).length > 0
              ? { per_question_points: section.per_question_points }
              : {}),
          })),
        },
        notes: values.notes.trim() ? values.notes.trim() : null,
      }
      return scoringResponseSchema.parse(await api.put(`/v1/exams/${examId}/scoring`, payload))
    },
    onSuccess: (data) => {
      qc.setQueryData(scoringKeys.detail(examId), data)
    },
  })
}
