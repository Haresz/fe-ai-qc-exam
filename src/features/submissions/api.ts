import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, ApiError } from '@/lib/api/client'
import { submissionKeys } from '@/lib/api/query-keys'
import { prepareImage } from '@/lib/image'
import { submissionListSchema, submissionSchema, uploadUrlSchema, type ScoreResult } from './schema'

export function useSubmissions(examId: string) {
  return useQuery({
    queryKey: submissionKeys.list(examId, { limit: 100, offset: 0 }),
    queryFn: async () =>
      submissionListSchema.parse(await api.get(`/v1/exams/${examId}/submissions?limit=100&offset=0`)),
    enabled: Boolean(examId),
  })
}

export function useSubmission(id: string) {
  return useQuery({
    queryKey: submissionKeys.detail(id),
    queryFn: async () => submissionSchema.parse(await api.get(`/v1/submissions/${id}`)),
    enabled: Boolean(id),
    refetchInterval: (q) => (q.state.data?.status === 'processing' ? 2000 : false),
  })
}

async function uploadOne(examId: string, file: File) {
  const prepared = await prepareImage(file)
  const signed = uploadUrlSchema.parse(
    await api.post(`/v1/exams/${examId}/submissions/upload-url`, {
      file_name: prepared.file.name,
      content_type: prepared.file.type,
      size_bytes: prepared.file.size,
    }),
  )
  const res = await fetch(signed.upload_url, {
    method: 'PUT',
    headers: { 'Content-Type': prepared.file.type },
    body: prepared.file,
  })
  if (!res.ok) throw new Error('UPLOAD_FAILED')
  return signed.path
}

export function useCreateSubmission(examId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (input: { uploadId: string; files: File[] }) => {
      const imagePaths: string[] = []
      for (const file of input.files) {
        imagePaths.push(await uploadOne(examId, file))
      }
      return submissionSchema.parse(
        await api.post(`/v1/exams/${examId}/submissions`, {
          upload_id: input.uploadId,
          image_paths: imagePaths,
        }),
      )
    },
    onSuccess: (data) => {
      qc.setQueryData(submissionKeys.detail(data.id), data)
      void qc.invalidateQueries({ queryKey: submissionKeys.list(examId, { limit: 100, offset: 0 }) })
    },
  })
}

export function useRetrySubmission(examId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => submissionSchema.parse(await api.post(`/v1/submissions/${id}/retry`)),
    onSuccess: (data) => {
      qc.setQueryData(submissionKeys.detail(data.id), data)
      void qc.invalidateQueries({ queryKey: submissionKeys.list(examId, { limit: 100, offset: 0 }) })
    },
  })
}

export function useUpdateSubmissionStudent(id: string, examId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (payload: { student_name?: string | null; absen?: number | null; class_name?: string | null }) =>
      submissionSchema.parse(await api.patch(`/v1/submissions/${id}`, payload)),
    onSuccess: (data) => {
      qc.setQueryData(submissionKeys.detail(id), data)
      void qc.invalidateQueries({ queryKey: submissionKeys.list(examId, { limit: 100, offset: 0 }) })
    },
  })
}

export function useFinalizeSubmission(id: string, examId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (result: ScoreResult) =>
      submissionSchema.parse(await api.put(`/v1/submissions/${id}/final`, { sections: result.sections })),
    onSuccess: (data) => {
      qc.setQueryData(submissionKeys.detail(id), data)
      void qc.invalidateQueries({ queryKey: submissionKeys.list(examId, { limit: 100, offset: 0 }) })
    },
  })
}

export function isNotFound(error: unknown) {
  return error instanceof ApiError && error.code === 'not_found'
}
