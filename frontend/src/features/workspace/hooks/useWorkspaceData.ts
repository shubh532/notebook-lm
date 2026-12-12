import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useToast } from '../../../components/common/useToast'
import type { Notebook } from '../../notebooks/types'
import { useNotebooks } from '../../notebooks/useNotebooks'
import { loadSession, patchSession } from '../data/workspaceSession'
import type {
  LibraryResource,
  NoteDraft,
  NotebookNote,
  NotebookResource,
} from '../types/workspace.types'
import { normalizeUrl } from '../utils/url'

const PROCESSING_MS = 1800

export type NewResourceInput = Pick<
  NotebookResource,
  'title' | 'type' | 'sourceUrl' | 'size' | 'extractedText'
>

export function useWorkspaceData(notebook: Notebook) {
  const { setSourceCount } = useNotebooks()
  const toast = useToast()
  const [resources, setResources] = useState<NotebookResource[]>(() => loadSession(notebook).resources)
  const [notes, setNotes] = useState<NotebookNote[]>(() => loadSession(notebook).notes)
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>())

  useEffect(() => {
    patchSession(notebook.id, { resources })
  }, [notebook.id, resources])

  useEffect(() => {
    patchSession(notebook.id, { notes })
  }, [notebook.id, notes])

  useEffect(() => {
    if (resources.length === notebook.sourceCount) return

    async function syncSourceCount() {
      try {
        await setSourceCount(notebook.id, resources.length)
      } catch {
        toast.error('Could not update the source count')
      }
    }
    syncSourceCount()
  }, [resources.length, notebook.id, notebook.sourceCount, setSourceCount, toast])

  const completeLater = useCallback((ids: string[]) => {
    const timer = setTimeout(() => {
      timers.current.delete(timer)
      setResources((current) =>
        current.map((resource) =>
          ids.includes(resource.id) && resource.status === 'PROCESSING'
            ? { ...resource, status: 'COMPLETED' }
            : resource,
        ),
      )
    }, PROCESSING_MS)
    timers.current.add(timer)
  }, [])

  useEffect(() => {
    const pending = resources.filter((resource) => resource.status === 'PROCESSING')
    if (pending.length > 0) completeLater(pending.map((resource) => resource.id))
    const activeTimers = timers.current
    return () => activeTimers.forEach(clearTimeout)
  }, [])

  const addResources = useCallback(
    (inputs: NewResourceInput[]): NotebookResource[] => {
      const now = new Date().toISOString()
      const created: NotebookResource[] = inputs.map((input) => ({
        ...input,
        id: crypto.randomUUID(),
        status: 'PROCESSING',
        isSelected: true,
        addedAt: now,
      }))
      setResources((current) => [...created, ...current])
      completeLater(created.map((resource) => resource.id))
      return created
    },
    [completeLater],
  )

  const addLibraryResources = useCallback(
    (items: LibraryResource[]) =>
      addResources(
        items.map(({ title, type, sourceUrl, size, extractedText }) => ({
          title,
          type,
          sourceUrl,
          size,
          extractedText,
        })),
      ),
    [addResources],
  )

  const hasUrl = useCallback(
    (url: string) =>
      resources.some(
        (resource) => resource.sourceUrl && normalizeUrl(resource.sourceUrl) === normalizeUrl(url),
      ),
    [resources],
  )

  const toggleResource = useCallback((id: string) => {
    setResources((current) =>
      current.map((resource) =>
        resource.id === id ? { ...resource, isSelected: !resource.isSelected } : resource,
      ),
    )
  }, [])

  const setAllSelected = useCallback((selected: boolean) => {
    setResources((current) =>
      current.map((resource) => ({
        ...resource,
        isSelected: selected && resource.status === 'COMPLETED',
      })),
    )
  }, [])

  const renameResource = useCallback((id: string, title: string) => {
    setResources((current) =>
      current.map((resource) => (resource.id === id ? { ...resource, title } : resource)),
    )
  }, [])

  const removeResource = useCallback((id: string) => {
    setResources((current) => current.filter((resource) => resource.id !== id))
  }, [])

  const saveNote = useCallback(
    (draft: NoteDraft): NotebookNote => {
      const now = new Date().toISOString()
      const title = draft.title.trim()
      const content = draft.content.trim()

      if (draft.id) {
        const existing = notes.find((note) => note.id === draft.id)
        const updated: NotebookNote = {
          id: draft.id,
          title,
          content,
          createdAt: existing?.createdAt ?? now,
          updatedAt: now,
        }
        setNotes((current) => current.map((note) => (note.id === draft.id ? updated : note)))
        return updated
      }

      const created: NotebookNote = { id: crypto.randomUUID(), title, content, createdAt: now, updatedAt: now }
      setNotes((current) => [created, ...current])
      return created
    },
    [notes],
  )

  const deleteNote = useCallback((id: string) => {
    setNotes((current) => current.filter((note) => note.id !== id))
  }, [])

  const contextResources = useMemo(
    () => resources.filter((resource) => resource.isSelected && resource.status === 'COMPLETED'),
    [resources],
  )

  return {
    resources,
    notes,
    contextResources,
    addResources,
    addLibraryResources,
    hasUrl,
    toggleResource,
    setAllSelected,
    renameResource,
    removeResource,
    saveNote,
    deleteNote,
  }
}
