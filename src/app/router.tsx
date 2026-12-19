import { Suspense, type ReactNode } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from './layout'
import {
  AnswerKeyPage,
  ExamShellPage,
  ExamsPage,
  LoginPage,
  ScoringPage,
  SubmissionReviewPage,
  SubmissionsPage,
} from './lazy-pages'
import { ProtectedRoute, PublicOnlyRoute } from './route-guard'
import { LandingPage } from '@/features/landing/routes/landing-page'
import { copy } from '@/copy/id'

const pageFallback = <div className="p-6 text-sm text-text-muted">{copy.app.loading}</div>

function withSuspense(children: ReactNode) {
  return <Suspense fallback={pageFallback}>{children}</Suspense>
}

export const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  {
    element: <PublicOnlyRoute />,
    children: [{ path: '/login', element: withSuspense(<LoginPage />) }],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/exams', element: withSuspense(<ExamsPage />) },
          {
            path: '/exams/:examId',
            element: withSuspense(<ExamShellPage />),
            children: [
              { index: true, element: <Navigate to="answer-key" replace /> },
              { path: 'answer-key', element: withSuspense(<AnswerKeyPage />) },
              { path: 'scoring', element: withSuspense(<ScoringPage />) },
              { path: 'submissions', element: withSuspense(<SubmissionsPage />) },
              { path: 'submissions/:submissionId', element: withSuspense(<SubmissionReviewPage />) },
            ],
          },
          { path: '*', element: <Navigate to="/" replace /> },
        ],
      },
    ],
  },
])
