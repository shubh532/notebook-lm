export interface Notebook {
  id: string
  title: string
  description: string
  sourceCount: number
  updatedAt: string
  isStarred: boolean
  createdAt: string
}

export interface NotebookInput {
  title: string
  description: string
}

export type NotebookFilter = 'all' | 'recent' | 'starred'

export type NotebookView = 'home' | NotebookFilter
