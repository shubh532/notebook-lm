import { mockNotebooks } from '../../notebooks/data/mockNotebooks'
import type { Notebook } from '../../notebooks/types'
import type { WorkspaceSession } from '../types/workspace.types'
import { mockNotes } from './mockNotes'
import { mockResources } from './mockResources'

const sessions = new Map<string, WorkspaceSession>()

function seedFor(notebook: Notebook): WorkspaceSession {
  const isSeeded = mockNotebooks.some((candidate) => candidate.id === notebook.id)
  if (!isSeeded) return { resources: [], notes: [], messages: [] }

  return {
    resources: mockResources.slice(0, notebook.sourceCount).map((resource) => ({ ...resource })),
    notes: mockNotes.map((note) => ({ ...note })),
    messages: [],
  }
}

export function loadSession(notebook: Notebook): WorkspaceSession {
  const existing = sessions.get(notebook.id)
  if (existing) return existing

  const created = seedFor(notebook)
  sessions.set(notebook.id, created)
  return created
}

export function patchSession(notebookId: string, patch: Partial<WorkspaceSession>): void {
  const current = sessions.get(notebookId)
  if (!current) return
  sessions.set(notebookId, { ...current, ...patch })
}
