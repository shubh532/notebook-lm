import { use } from 'react'
import { NotebooksContext } from './NotebooksContext'
import type { NotebooksContextValue } from './NotebooksContext'

export function useNotebooks(): NotebooksContextValue {
  const context = use(NotebooksContext)
  if (!context) throw new Error('useNotebooks must be used inside <NotebooksProvider>')
  return context
}
