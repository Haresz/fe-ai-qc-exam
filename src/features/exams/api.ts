import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api/client'
import { examKeys } from '@/lib/api/query-keys'
import { examListSchema, examSchema, type Exam, type ExamFormValues, toExamPayload } from './schema'

export function useExams() {
  return useQuery({
    queryKey: examKeys.list({ limit: 100, offset: 0 }),
    queryFn: async () => examListSchema.parse(await api.get('/v1/exams?limit=100&offset=0')),
  })
}

export function useExam(id: string) {
  return useQuery({
    queryKey: examKeys.detail(id),
    queryFn: async () => examSchema.parse(await api.get(`/v1/exams/${id}`)),
    enabled: Boolean(id),
  })
}

export function useCreateExam() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values: ExamFormValues) =>
      examSchema.parse(await api.post('/v1/exams', toExamPayload(values))),
    onSuccess: () => qc.invalidateQueries({ queryKey: examKeys.all }),
  })
}

export function useUpdateExam(id: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values: ExamFormValues) =>
      examSchema.parse(await api.patch(`/v1/exams/${id}`, toExamPayload(values))),
    onSuccess: (exam: Exam) => {
      qc.setQueryData(examKeys.detail(id), exam)
      void qc.invalidateQueries({ queryKey: examKeys.all })
    },
  })
}

export function useArchiveExam() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => examSchema.parse(await api.delete(`/v1/exams/${id}`)),
    onSuccess: () => qc.invalidateQueries({ queryKey: examKeys.all }),
  })
}
