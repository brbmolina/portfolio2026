import { createBrowserRouter, Navigate } from 'react-router'
import { RootLayout } from './RootLayout'
import { HomePage } from '@/pages/HomePage'

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
])
