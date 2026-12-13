const STORAGE_KEY = 'notebook-lm:notebook-local-state'

type LocalState = {
  starred: string[]
  sourceCounts: Record<string, number>
}

function read(): LocalState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { starred: [], sourceCounts: {} }
    const parsed = JSON.parse(raw) as Partial<LocalState>
    return {
      starred: Array.isArray(parsed.starred) ? parsed.starred : [],
      sourceCounts: parsed.sourceCounts && typeof parsed.sourceCounts === 'object' ? parsed.sourceCounts : {},
    }
  } catch {
    return { starred: [], sourceCounts: {} }
  }
}

function write(state: LocalState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    return
  }
}

export function isStarred(id: string): boolean {
  return read().starred.includes(id)
}

export function sourceCountFor(id: string): number {
  return read().sourceCounts[id] ?? 0
}

export function setStarred(id: string, starred: boolean): void {
  const state = read()
  const others = state.starred.filter((item) => item !== id)
  write({ ...state, starred: starred ? [...others, id] : others })
}

export function setSourceCountFor(id: string, count: number): void {
  const state = read()
  write({ ...state, sourceCounts: { ...state.sourceCounts, [id]: count } })
}

export function forget(id: string): void {
  const state = read()
  const sourceCounts = { ...state.sourceCounts }
  delete sourceCounts[id]
  write({ starred: state.starred.filter((item) => item !== id), sourceCounts })
}
