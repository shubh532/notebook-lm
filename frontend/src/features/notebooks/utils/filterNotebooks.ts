import type { Notebook, NotebookFilter } from '../types'

const RECENT_LIMIT = 4

function byUpdatedDesc(a: Notebook, b: Notebook): number {
  return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
}

export function filterNotebooks(
  notebooks: Notebook[],
  filter: NotebookFilter,
  query: string,
): Notebook[] {
  const sorted = [...notebooks].sort(byUpdatedDesc)

  let scoped = sorted
  if (filter === 'recent') scoped = sorted.slice(0, RECENT_LIMIT)
  if (filter === 'starred') scoped = sorted.filter((notebook) => notebook.isStarred)

  const needle = query.trim().toLowerCase()
  if (!needle) return scoped

  return scoped.filter(
    (notebook) =>
      notebook.title.toLowerCase().includes(needle) ||
      notebook.description.toLowerCase().includes(needle),
  )
}
