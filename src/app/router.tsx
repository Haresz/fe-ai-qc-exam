import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from './layout'
import { ProtectedRoute, PublicOnlyRoute } from './route-guard'
import { LoginPage } from '@/features/exams/routes/login-page'
import { ExamsPage } from '@/features/exams/routes/exams-page'
import { ScoringPage } from '@/features/scoring/routes/scoring-page'
import { ExamShellPage } from '@/features/exams/routes/exam-shell-page'
import { AnswerKeyPage } from '@/features/answer-key/routes/answer-key-page'
import { SubmissionsPage } from '@/features/submissions/routes/submissions-page'
import { SubmissionReviewPage } from '@/features/submissions/routes/submission-review-page'

export const router = createBrowserRouter([
  {
    element: <PublicOnlyRoute />,
    children: [{ path: '/login', element: <LoginPage /> }],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/', element: <ExamsPage /> },
          {
            path: '/exams/:examId',
            element: <ExamShellPage />,
            children: [
              { index: true, element: <Navigate to="answer-key" replace /> },
              { path: 'answer-key', element: <AnswerKeyPage /> },
              { path: 'scoring', element: <ScoringPage /> },
              { path: 'submissions', element: <SubmissionsPage /> },
              { path: 'submissions/:submissionId', element: <SubmissionReviewPage /> },
            ],
          },
          { path: '*', element: <Navigate to="/" replace /> },
        ],
      },
    ],
  },
])
