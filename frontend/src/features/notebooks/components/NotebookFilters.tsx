import { cx } from '../../../components/ui/cx'
import type { NotebookFilter } from '../types'
import styles from './NotebookFilters.module.css'

type NotebookFiltersProps = {
  value: NotebookFilter
  onChange: (filter: NotebookFilter) => void
}

const OPTIONS: Array<{ value: NotebookFilter; label: string }> = [
  { value: 'all', label: 'All Notebooks' },
  { value: 'recent', label: 'Recent' },
  { value: 'starred', label: 'Starred' },
]

export default function NotebookFilters({ value, onChange }: NotebookFiltersProps) {
  return (
    <div className={styles.tabs} role="tablist" aria-label="Filter notebooks">
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          role="tab"
          aria-selected={value === option.value}
          className={cx(styles.tab, value === option.value && styles.active)}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
