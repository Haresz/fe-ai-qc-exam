export const examKeys = {
  all: ['exams'] as const,
  list: (params?: { status?: string; limit?: number; offset?: number }) =>
    ['exams', 'list', params ?? {}] as const,
  detail: (id: string) => ['exams', 'detail', id] as const,
}

export const answerKeyKeys = {
  detail: (examId: string) => ['answer-key', examId] as const,
}

export const scoringKeys = {
  detail: (examId: string) => ['scoring', examId] as const,
}

export const submissionKeys = {
  list: (examId: string, params?: { status?: string; limit?: number; offset?: number }) =>
    ['submissions', 'list', examId, params ?? {}] as const,
  detail: (id: string) => ['submissions', 'detail', id] as const,
}
