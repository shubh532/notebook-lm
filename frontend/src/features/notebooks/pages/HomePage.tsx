import { useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { CircleAlert, NotebookText, Plus, SearchX, Star } from 'lucide-react'
import EmptyState from '../../../components/common/EmptyState'
import { Button } from '../../../components/ui'
import { useAuth } from '../../../auth/useAuth'
import { useAppOutlet } from '../../../layouts/useAppOutlet'
import { useDebouncedValue } from '../../../hooks/useDebouncedValue'
import NotebookFilters from '../components/NotebookFilters'
import NotebookGrid from '../components/NotebookGrid'
import NotebookGridSkeleton from '../components/NotebookGridSkeleton'
import NotebookSearch from '../components/NotebookSearch'
import WelcomeSection from '../components/WelcomeSection'
import type { NotebookFilter, NotebookView } from '../types'
import { filterNotebooks } from '../utils/filterNotebooks'
import { useSearchQuery } from '../utils/useSearchQuery'
import { useNotebooks } from '../useNotebooks'
import styles from './HomePage.module.css'

const FILTER_PATHS: Record<NotebookFilter, string> = {
  all: '/notebooks',
  recent: '/recent',
  starred: '/starred',
}

const VIEW_TITLES: Record<NotebookFilter, string> = {
  all: 'My Notebooks',
  recent: 'Recent',
  starred: 'Starred',
}

export default function HomePage({ view }: { view: NotebookView }) {
  const { user } = useAuth()
  const { notebooks, status, reload } = useNotebooks()
  const { openCreateDialog } = useAppOutlet()
  const navigate = useNavigate()
  const location = useLocation()
  const [query, setQuery] = useSearchQuery()
  const debouncedQuery = useDebouncedValue(query, 200)

  const filter: NotebookFilter = view === 'home' ? 'all' : view
  const visible = useMemo(
    () => filterNotebooks(notebooks, filter, debouncedQuery),
    [notebooks, filter, debouncedQuery],
  )

  function handleFilterChange(next: NotebookFilter) {
    navigate({ pathname: FILTER_PATHS[next], search: location.search })
  }

  function renderContent() {
    if (status === 'loading') return <NotebookGridSkeleton />

    if (status === 'error') {
      return (
        <EmptyState
          icon={<CircleAlert size={26} />}
          title="We couldn't load your notebooks"
          description="Something went wrong while loading your workspace."
          action={<Button onClick={reload}>Try again</Button>}
        />
      )
    }

    if (notebooks.length === 0) {
      return (
        <EmptyState
          icon={<NotebookText size={26} />}
          title="Create your first notebook"
          description="Notebooks keep your sources and conversations together."
          action={
            <Button onClick={openCreateDialog}>
              <Plus size={18} aria-hidden="true" />
              Create new notebook
            </Button>
          }
        />
      )
    }

    if (visible.length === 0 && debouncedQuery.trim()) {
      return (
        <EmptyState
          icon={<SearchX size={26} />}
          title={`No results for “${debouncedQuery.trim()}”`}
          description="Try a different keyword, or check another filter."
          action={
            <Button variant="ghost" onClick={() => setQuery('')}>
              Clear search
            </Button>
          }
        />
      )
    }

    if (visible.length === 0) {
      return (
        <EmptyState
          icon={<Star size={26} />}
          title="Nothing starred yet"
          description="Star a notebook to pin it here for quick access."
        />
      )
    }

    return <NotebookGrid notebooks={visible} />
  }

  return (
    <div className={styles.page}>
      {view === 'home' ? (
        <WelcomeSection
          name={user?.firstName ?? 'there'}
          onCreate={openCreateDialog}
          onExploreRecent={() => navigate('/recent')}
        />
      ) : (
        <div className={styles.headingRow}>
          <h1 className={styles.heading}>{VIEW_TITLES[view]}</h1>
          <Button onClick={openCreateDialog}>
            <Plus size={18} aria-hidden="true" />
            New Notebook
          </Button>
        </div>
      )}

      <NotebookSearch value={query} onChange={setQuery} />

      <div className={styles.toolbar}>
        <NotebookFilters value={filter} onChange={handleFilterChange} />
        {status === 'ready' && (
          <span className={styles.count}>
            {visible.length} {visible.length === 1 ? 'notebook' : 'notebooks'}
          </span>
        )}
      </div>

      {renderContent()}
    </div>
  )
}
