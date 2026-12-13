import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { notebookRepository } from './data/notebookRepository'
import { NotebooksContext } from './NotebooksContext'
import type { NotebooksContextValue, NotebooksStatus } from './NotebooksContext'
import type { Notebook, NotebookInput } from './types'

function asError(error: unknown, fallback: string): Error {
  return error instanceof Error ? error : new Error(fallback)
}

export default function NotebooksProvider({ children }: { children: ReactNode }) {
  const [notebooks, setNotebooks] = useState<Notebook[]>([])
  const [status, setStatus] = useState<NotebooksStatus>('loading')

  const reload = useCallback(async () => {
    setStatus('loading')
    try {
      setNotebooks(await notebookRepository.list())
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const create = useCallback(async (input: NotebookInput) => {
    try {
      const created = await notebookRepository.create(input)
      setNotebooks((current) => [created, ...current])
      return created
    } catch (error) {
      throw asError(error, 'Could not create the notebook')
    }
  }, [])

  const update = useCallback(async (id: string, input: NotebookInput) => {
    try {
      const updated = await notebookRepository.update(id, input)
      setNotebooks((current) => current.map((n) => (n.id === id ? updated : n)))
      return updated
    } catch (error) {
      throw asError(error, 'Could not update the notebook')
    }
  }, [])

  const toggleStar = useCallback(async (id: string) => {
    try {
      const updated = await notebookRepository.toggleStar(id)
      setNotebooks((current) => current.map((n) => (n.id === id ? updated : n)))
    } catch (error) {
      throw asError(error, 'Could not update the notebook')
    }
  }, [])

  const setSourceCount = useCallback(async (id: string, count: number) => {
    try {
      const updated = await notebookRepository.setSourceCount(id, count)
      setNotebooks((current) => current.map((n) => (n.id === id ? updated : n)))
    } catch (error) {
      throw asError(error, 'Could not update the notebook')
    }
  }, [])

  const remove = useCallback(async (id: string) => {
    try {
      await notebookRepository.remove(id)
      setNotebooks((current) => current.filter((n) => n.id !== id))
    } catch (error) {
      throw asError(error, 'Could not delete the notebook')
    }
  }, [])

  const restore = useCallback(async (id: string) => {
    try {
      const restored = await notebookRepository.restore(id)
      setNotebooks((current) => [restored, ...current.filter((n) => n.id !== id)])
      return restored
    } catch (error) {
      throw asError(error, 'Could not restore the notebook')
    }
  }, [])

  const value = useMemo<NotebooksContextValue>(
    () => ({ notebooks, status, reload, create, update, toggleStar, setSourceCount, remove, restore }),
    [notebooks, status, reload, create, update, toggleStar, setSourceCount, remove, restore],
  )

  return <NotebooksContext value={value}>{children}</NotebooksContext>
}
