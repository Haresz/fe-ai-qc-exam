import { lazy } from 'react'

export const LoginPage = lazy(() =>
  import('@/features/exams/routes/login-page').then((module) => ({ default: module.LoginPage })),
)

export const ExamsPage = lazy(() =>
  import('@/features/exams/routes/exams-page').then((module) => ({ default: module.ExamsPage })),
)

export const ScoringPage = lazy(() =>
  import('@/features/scoring/routes/scoring-page').then((module) => ({ default: module.ScoringPage })),
)

export const ExamShellPage = lazy(() =>
  import('@/features/exams/routes/exam-shell-page').then((module) => ({ default: module.ExamShellPage })),
)

export const AnswerKeyPage = lazy(() =>
  import('@/features/answer-key/routes/answer-key-page').then((module) => ({ default: module.AnswerKeyPage })),
)

export const SubmissionsPage = lazy(() =>
  import('@/features/submissions/routes/submissions-page').then((module) => ({
    default: module.SubmissionsPage,
  })),
)

export const SubmissionReviewPage = lazy(() =>
  import('@/features/submissions/routes/submission-review-page').then((module) => ({
    default: module.SubmissionReviewPage,
  })),
)
