import { createContext } from 'react'
import type { Notebook, NotebookInput } from './types'

export type NotebooksStatus = 'loading' | 'ready' | 'error'

export type NotebooksContextValue = {
  notebooks: Notebook[]
  status: NotebooksStatus
  reload: () => Promise<void>
  create: (input: NotebookInput) => Promise<Notebook>
  update: (id: string, input: NotebookInput) => Promise<Notebook>
  toggleStar: (id: string) => Promise<void>
  setSourceCount: (id: string, count: number) => Promise<void>
  remove: (id: string) => Promise<void>
  restore: (id: string) => Promise<Notebook>
}

export const NotebooksContext = createContext<NotebooksContextValue | null>(null)
