import { use } from 'react'
import { ToastContext } from './ToastContext'
import type { ToastContextValue } from './ToastContext'

export function useToast(): ToastContextValue {
  const context = use(ToastContext)
  if (!context) throw new Error('useToast must be used inside <ToastProvider>')
  return context
}
