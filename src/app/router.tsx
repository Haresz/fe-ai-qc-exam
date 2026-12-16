import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AppLayout } from './layout'
import { ProtectedRoute, PublicOnlyRoute } from './route-guard'
import { LoginPage } from '@/features/exams/routes/login-page'
import { ExamsPage } from '@/features/exams/routes/exams-page'
import { ScoringPage } from '@/features/scoring/routes/scoring-page'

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
          { path: '/exams/:examId/scoring', element: <ScoringPage /> },
          { path: '*', element: <Navigate to="/" replace /> },
        ],
      },
    ],
  },
])
