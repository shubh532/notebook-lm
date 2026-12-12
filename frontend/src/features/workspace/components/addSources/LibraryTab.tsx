import { useState } from 'react'
import { Library } from 'lucide-react'
import EmptyState from '../../../../components/common/EmptyState'
import { Button } from '../../../../components/ui'
import { formatDate } from '../../../../utils/format'
import type { LibraryResource } from '../../types/workspace.types'
import { RESOURCE_TYPE_LABELS } from '../../utils/resourceMeta'
import ResourceIcon from '../ResourceIcon'
import styles from './AddSources.module.css'

type LibraryTabProps = {
  items: LibraryResource[]
  onAddLibrary: (items: LibraryResource[]) => void
}

export default function LibraryTab({ items, onAddLibrary }: LibraryTabProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  function toggle(id: string) {
    setSelectedIds((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<Library size={22} />}
        title="Everything is already added"
        description="All resources from your library are already in this notebook."
      />
    )
  }

  return (
    <div className={styles.tab}>
      <ul className={styles.libraryList} aria-label="Library resources">
        {items.map((item) => (
          <li key={item.id}>
            <label className={styles.library}>
              <input
                type="checkbox"
                checked={selectedIds.has(item.id)}
                onChange={() => toggle(item.id)}
              />
              <ResourceIcon type={item.type} />
              <span className={styles.fileText}>
                <span className={styles.fileName}>{item.title}</span>
                <span className={styles.fileMeta}>
                  {RESOURCE_TYPE_LABELS[item.type]} · {formatDate(item.addedAt)}
                </span>
              </span>
            </label>
          </li>
        ))}
      </ul>

      <div className={styles.actions}>
        <Button
          disabled={selectedIds.size === 0}
          onClick={() => onAddLibrary(items.filter((item) => selectedIds.has(item.id)))}
        >
          {selectedIds.size > 0 ? `Add ${selectedIds.size} selected` : 'Add selected'}
        </Button>
      </div>
    </div>
  )
}
