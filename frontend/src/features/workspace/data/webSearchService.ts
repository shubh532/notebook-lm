import type { WebSearchResult } from '../types/workspace.types'
import { mockSearchResults } from './mockSearchResults'

export interface WebSearchService {
  search(query: string): Promise<WebSearchResult[]>
}

const SEARCH_LATENCY_MS = 700
const STOP_WORDS = new Set(['the', 'and', 'for', 'with', 'what', 'how', 'are', 'was', 'about', 'from'])

function pause(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export const webSearchService: WebSearchService = {
  async search(query) {
    await pause(SEARCH_LATENCY_MS)

    const tokens = query
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((token) => token.length > 2 && !STOP_WORDS.has(token))
    if (tokens.length === 0) return []

    return mockSearchResults
      .map((result) => {
        const haystack = `${result.title} ${result.description} ${result.domain}`.toLowerCase()
        return { result, score: tokens.filter((token) => haystack.includes(token)).length }
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => ({ ...entry.result }))
  },
}
