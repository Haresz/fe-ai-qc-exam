import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api, ApiError } from '@/lib/api/client'
import { answerKeyKeys, examKeys } from '@/lib/api/query-keys'
import { answerKeyResponseSchema, answerKeySchema, uploadUrlSchema, type AnswerKey } from './schema'
import { prepareImage } from '@/lib/image'

export function useAnswerKey(examId: string) {
  return useQuery({
    queryKey: answerKeyKeys.detail(examId),
    queryFn: async () => {
      try {
        return answerKeyResponseSchema.parse(await api.get(`/v1/exams/${examId}/answer-key`))
      } catch (error) {
        if (error instanceof ApiError && error.code === 'not_found') return null
        throw error
      }
    },
    enabled: Boolean(examId),
    refetchInterval: (q) => (q.state.data?.extraction_status === 'processing' ? 2000 : false),
  })
}

async function uploadOne(examId: string, file: File) {
  const prepared = await prepareImage(file)
  const signed = uploadUrlSchema.parse(
    await api.post(`/v1/exams/${examId}/answer-key/upload-url`, {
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
  if (!res.ok) {
    throw new Error('UPLOAD_FAILED')
  }
  return signed.path
}

export function useUploadAnswerKey(examId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (files: File[]) => {
      const paths: string[] = []
      for (const file of files) {
        paths.push(await uploadOne(examId, file))
      }
      return answerKeyResponseSchema.parse(
        await api.post(`/v1/exams/${examId}/answer-key/extract`, { image_paths: paths }),
      )
    },
    onSuccess: (data) => {
      qc.setQueryData(answerKeyKeys.detail(examId), data)
      void qc.invalidateQueries({ queryKey: examKeys.detail(examId) })
    },
  })
}

export function useRetryAnswerKey(examId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async () => answerKeyResponseSchema.parse(await api.post(`/v1/exams/${examId}/answer-key/retry`)),
    onSuccess: (data) => {
      qc.setQueryData(answerKeyKeys.detail(examId), data)
      void qc.invalidateQueries({ queryKey: examKeys.detail(examId) })
    },
  })
}

export function useSaveManualAnswerKey(examId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (key: AnswerKey) =>
      answerKeyResponseSchema.parse(await api.put(`/v1/exams/${examId}/answer-key/manual`, answerKeySchema.parse(key))),
    onSuccess: (data) => {
      qc.setQueryData(answerKeyKeys.detail(examId), data)
      void qc.invalidateQueries({ queryKey: examKeys.all })
      void qc.invalidateQueries({ queryKey: examKeys.detail(examId) })
    },
  })
}

export function useConfirmAnswerKey(examId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (key: AnswerKey) =>
      answerKeyResponseSchema.parse(await api.put(`/v1/exams/${examId}/answer-key/confirm`, answerKeySchema.parse(key))),
    onSuccess: (data) => {
      qc.setQueryData(answerKeyKeys.detail(examId), data)
      void qc.invalidateQueries({ queryKey: examKeys.all })
      void qc.invalidateQueries({ queryKey: examKeys.detail(examId) })
    },
  })
}
