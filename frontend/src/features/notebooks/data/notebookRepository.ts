import {
  createNotebook,
  deleteNotebook,
  deleteNotebookPermanently,
  fetchNotebooks,
  fetchTrash,
  restoreNotebook,
  updateNotebook,
} from '../../../api/notebooks'
import type { NotebookDto } from '../../../api/notebooks'
import type { Notebook, NotebookInput, TrashedNotebook } from '../types'
import {
  forget,
  isStarred,
  setSourceCountFor,
  setStarred,
  sourceCountFor,
} from './notebookLocalState'

export interface NotebookRepository {
  list(): Promise<Notebook[]>
  create(input: NotebookInput): Promise<Notebook>
  update(id: string, input: NotebookInput): Promise<Notebook>
  toggleStar(id: string): Promise<Notebook>
  setSourceCount(id: string, count: number): Promise<Notebook>
  remove(id: string): Promise<void>
  listTrash(): Promise<TrashedNotebook[]>
  restore(id: string): Promise<Notebook>
  deleteForever(id: string): Promise<void>
}

const cache = new Map<string, Notebook>()

function fromDto(dto: NotebookDto): Notebook {
  const notebook: Notebook = {
    id: dto.id,
    title: dto.title,
    description: dto.description ?? '',
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
    sourceCount: sourceCountFor(dto.id),
    isStarred: isStarred(dto.id),
  }
  cache.set(notebook.id, notebook)
  return notebook
}

function cached(id: string): Notebook {
  const notebook = cache.get(id)
  if (!notebook) throw new Error('Notebook not found')
  return notebook
}

export const notebookRepository: NotebookRepository = {
  async list() {
    try {
      const dtos = await fetchNotebooks()
      cache.clear()
      return dtos.map(fromDto)
    } catch (error) {
      throw error instanceof Error ? error : new Error('Could not load notebooks')
    }
  },

  async create(input) {
    try {
      const dto = await createNotebook({
        title: input.title.trim(),
        description: input.description.trim(),
      })
      return fromDto(dto)
    } catch (error) {
      throw error instanceof Error ? error : new Error('Could not create the notebook')
    }
  },

  async update(id, input) {
    try {
      const dto = await updateNotebook(id, {
        title: input.title.trim(),
        description: input.description.trim(),
      })
      return fromDto(dto)
    } catch (error) {
      throw error instanceof Error ? error : new Error('Could not update the notebook')
    }
  },

  async toggleStar(id) {
    const current = cached(id)
    const next = !current.isStarred
    setStarred(id, next)
    const updated: Notebook = { ...current, isStarred: next }
    cache.set(id, updated)
    return updated
  },

  async setSourceCount(id, count) {
    const current = cached(id)
    setSourceCountFor(id, count)
    const updated: Notebook = { ...current, sourceCount: count }
    cache.set(id, updated)
    return updated
  },

  async remove(id) {
    try {
      await deleteNotebook(id)
      cache.delete(id)
    } catch (error) {
      throw error instanceof Error ? error : new Error('Could not delete the notebook')
    }
  },
  async listTrash() {
    try {
      const dtos = await fetchTrash()
      return dtos.map((dto) => ({
        id: dto.id,
        title: dto.title,
        description: dto.description ?? '',
        deletedAt: dto.deletedAt,
        purgeAt: dto.purgeAt,
      }))
    } catch (error) {
      throw error instanceof Error ? error : new Error('Could not load the trash')
    }
  },

  async restore(id) {
    try {
      return fromDto(await restoreNotebook(id))
    } catch (error) {
      throw error instanceof Error ? error : new Error('Could not restore the notebook')
    }
  },

  async deleteForever(id) {
    try {
      await deleteNotebookPermanently(id)
      forget(id)
    } catch (error) {
      throw error instanceof Error ? error : new Error('Could not delete the notebook')
    }
  },
}
