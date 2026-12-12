import { useCallback, useRef, useState } from 'react'
import { webSearchService } from '../data/webSearchService'
import type { WebSearchResult } from '../types/workspace.types'

export type WebSearchStatus = 'idle' | 'loading' | 'ready' | 'error'

const HISTORY_LIMIT = 8

export function useWebSearch() {
  const [query, setQuery] = useState('')
  const [lastQuery, setLastQuery] = useState('')
  const [results, setResults] = useState<WebSearchResult[]>([])
  const [status, setStatus] = useState<WebSearchStatus>('idle')
  const [history, setHistory] = useState<string[]>([])
  const requestId = useRef(0)

  const search = useCallback(async (raw: string) => {
    const term = raw.trim()
    if (!term) return

    const id = ++requestId.current
    setQuery(term)
    setLastQuery(term)
    setStatus('loading')
    setHistory((current) =>
      [term, ...current.filter((item) => item.toLowerCase() !== term.toLowerCase())].slice(0, HISTORY_LIMIT),
    )

    try {
      const found = await webSearchService.search(term)
      if (id !== requestId.current) return
      setResults(found)
      setStatus('ready')
    } catch {
      if (id === requestId.current) setStatus('error')
    }
  }, [])

  const clearHistory = useCallback(() => setHistory([]), [])

  return { query, setQuery, lastQuery, results, status, history, search, clearHistory }
}
