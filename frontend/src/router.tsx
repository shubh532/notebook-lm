import { createBrowserRouter, Navigate } from 'react-router-dom'
import AppLayout from './layouts/AppLayout'
import AppProviders from './layouts/AppProviders'
import AuthLayout from './layouts/AuthLayout'
import HomePage from './features/notebooks/pages/HomePage'
import NotebookWorkspacePage from './features/workspace/pages/NotebookWorkspacePage'
import TrashPage from './features/notebooks/pages/TrashPage'
import ComingSoonPage from './pages/ComingSoonPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import GuestRoute from './routes/GuestRoute'
import ProtectedRoute from './routes/ProtectedRoute'

export const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppProviders />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { path: '/', element: <HomePage view="home" /> },
              { path: '/notebooks', element: <HomePage view="all" /> },
              { path: '/recent', element: <HomePage view="recent" /> },
              { path: '/starred', element: <HomePage view="starred" /> },
              { path: '/trash', element: <TrashPage /> },
              { path: '/settings', element: <ComingSoonPage title="Settings" /> },
              { path: '/profile', element: <ComingSoonPage title="My Profile" /> },
            ],
          },
          { path: '/notebooks/:notebookId', element: <NotebookWorkspacePage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])
