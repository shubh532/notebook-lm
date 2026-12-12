import type { Notebook, NotebookInput } from '../types'
import { mockNotebooks } from './mockNotebooks'

export interface NotebookRepository {
  list(): Promise<Notebook[]>
  create(input: NotebookInput): Promise<Notebook>
  update(id: string, input: NotebookInput): Promise<Notebook>
  toggleStar(id: string): Promise<Notebook>
  setSourceCount(id: string, count: number): Promise<Notebook>
  remove(id: string): Promise<void>
}

const LIST_LATENCY_MS = 250

let store: Notebook[] = mockNotebooks.map((notebook) => ({ ...notebook }))

function pause(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function findIndex(id: string): number {
  const index = store.findIndex((notebook) => notebook.id === id)
  if (index === -1) throw new Error('Notebook not found')
  return index
}

export const notebookRepository: NotebookRepository = {
  async list() {
    await pause(LIST_LATENCY_MS)
    return store.map((notebook) => ({ ...notebook }))
  },

  async create(input) {
    const now = new Date().toISOString()
    const notebook: Notebook = {
      id: crypto.randomUUID(),
      title: input.title.trim(),
      description: input.description.trim(),
      sourceCount: 0,
      createdAt: now,
      updatedAt: now,
      isStarred: false,
    }
    store = [notebook, ...store]
    return { ...notebook }
  },

  async update(id, input) {
    const index = findIndex(id)
    const updated: Notebook = {
      ...store[index],
      title: input.title.trim(),
      description: input.description.trim(),
      updatedAt: new Date().toISOString(),
    }
    store = store.map((notebook, i) => (i === index ? updated : notebook))
    return { ...updated }
  },

  async toggleStar(id) {
    const index = findIndex(id)
    const updated: Notebook = { ...store[index], isStarred: !store[index].isStarred }
    store = store.map((notebook, i) => (i === index ? updated : notebook))
    return { ...updated }
  },

  async setSourceCount(id, count) {
    const index = findIndex(id)
    const updated: Notebook = {
      ...store[index],
      sourceCount: count,
      updatedAt: new Date().toISOString(),
    }
    store = store.map((notebook, i) => (i === index ? updated : notebook))
    return { ...updated }
  },

  async remove(id) {
    findIndex(id)
    store = store.filter((notebook) => notebook.id !== id)
  },
}
