import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { CircleAlert, Globe, History, SearchX } from 'lucide-react'
import EmptyState from '../../../components/common/EmptyState'
import SearchInput from '../../../components/common/SearchInput'
import { Button } from '../../../components/ui'
import type { useWebSearch } from '../hooks/useWebSearch'
import type { WebSearchResult } from '../types/workspace.types'
import WebResultCard from './WebResultCard'
import WebResultPreview from './WebResultPreview'
import styles from './WebSearchPanel.module.css'

type WebSearchPanelProps = {
  search: ReturnType<typeof useWebSearch>
  isAdded: (result: WebSearchResult) => boolean
  onAdd: (result: WebSearchResult) => void
}

const STARTER_QUERIES = ['RAG techniques', 'Vector databases', 'Embedding models']

export default function WebSearchPanel({ search, isAdded, onAdd }: WebSearchPanelProps) {
  const { query, setQuery, lastQuery, results, status, history, search: runSearch, clearHistory } = search
  const [previewTarget, setPreviewTarget] = useState<WebSearchResult | null>(null)

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    runSearch(query)
  }

  function renderResults() {
    if (status === 'idle') {
      return (
        <EmptyState
          icon={<Globe size={24} />}
          title="Search the web"
          description="Find articles and documentation, then add the useful ones to this notebook."
          action={
            <div className={styles.starters}>
              {STARTER_QUERIES.map((starter) => (
                <button key={starter} type="button" className={styles.chip} onClick={() => runSearch(starter)}>
                  {starter}
                </button>
              ))}
            </div>
          }
        />
      )
    }

    if (status === 'loading') {
      return (
        <ul className={styles.skeletons} aria-busy="true" aria-label="Searching">
          {[0, 1, 2].map((index) => (
            <li key={index} className={styles.skeleton} />
          ))}
        </ul>
      )
    }

    if (status === 'error') {
      return (
        <EmptyState
          icon={<CircleAlert size={24} />}
          title="Search failed"
          description="Something went wrong while searching. Please try again."
          action={<Button onClick={() => runSearch(lastQuery)}>Try again</Button>}
        />
      )
    }

    if (results.length === 0) {
      return (
        <EmptyState
          icon={<SearchX size={24} />}
          title={`No results for “${lastQuery}”`}
          description="Try different keywords, such as RAG, embeddings or vector databases."
        />
      )
    }

    return (
      <>
        <p className={styles.summary} aria-live="polite">
          {results.length} {results.length === 1 ? 'result' : 'results'} for “{lastQuery}”
        </p>
        <ul className={styles.results}>
          {results.map((result) => (
            <li key={result.id}>
              <WebResultCard
                result={result}
                added={isAdded(result)}
                onAdd={onAdd}
                onPreview={setPreviewTarget}
              />
            </li>
          ))}
        </ul>
      </>
    )
  }

  return (
    <div className={styles.panel}>
      <form className={styles.form} onSubmit={handleSubmit} role="search">
        <SearchInput
          variant="hero"
          value={query}
          onChange={setQuery}
          label="Search the web"
          placeholder="Search the web for articles, papers and docs…"
        />
        <Button type="submit" loading={status === 'loading'} disabled={!query.trim()}>
          Search
        </Button>
      </form>

      {history.length > 0 && (
        <div className={styles.history}>
          <History size={15} className={styles.historyIcon} aria-hidden="true" />
          <ul className={styles.chips} aria-label="Search history">
            {history.map((item) => (
              <li key={item}>
                <button type="button" className={styles.chip} onClick={() => runSearch(item)}>
                  {item}
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className={styles.clear} onClick={clearHistory}>
            Clear
          </button>
        </div>
      )}

      <div className={styles.scroll}>{renderResults()}</div>

      <WebResultPreview
        result={previewTarget}
        added={previewTarget ? isAdded(previewTarget) : false}
        onAdd={onAdd}
        onClose={() => setPreviewTarget(null)}
      />
    </div>
  )
}
