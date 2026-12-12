import { Outlet } from 'react-router-dom'
import ToastProvider from '../components/common/ToastProvider'
import NotebooksProvider from '../features/notebooks/NotebooksProvider'

export default function AppProviders() {
  return (
    <ToastProvider>
      <NotebooksProvider>
        <Outlet />
      </NotebooksProvider>
    </ToastProvider>
  )
}
