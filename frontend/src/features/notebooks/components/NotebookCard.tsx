import { Link } from 'react-router-dom'
import { Clock, EllipsisVertical, FileText, NotebookText, Pencil, Star, Trash2 } from 'lucide-react'
import IconButton from '../../../components/common/IconButton'
import Menu from '../../../components/common/Menu'
import type { MenuItem } from '../../../components/common/Menu'
import { cx } from '../../../components/ui/cx'
import { formatRelativeTime } from '../../../utils/time'
import type { Notebook } from '../types'
import styles from './NotebookCard.module.css'

type NotebookCardProps = {
  notebook: Notebook
  onToggleStar: (notebook: Notebook) => void
  onRename: (notebook: Notebook) => void
  onDelete: (notebook: Notebook) => void
}

const TINTS = ['tintBlue', 'tintTeal', 'tintViolet', 'tintSlate'] as const

function tintFor(id: string): (typeof TINTS)[number] {
  let hash = 0
  for (const char of id) hash = (hash + char.charCodeAt(0)) % TINTS.length
  return TINTS[hash]
}

export default function NotebookCard({ notebook, onToggleStar, onRename, onDelete }: NotebookCardProps) {
  const items: MenuItem[] = [
    { label: 'Rename', icon: <Pencil size={16} aria-hidden="true" />, onSelect: () => onRename(notebook) },
    {
      label: 'Delete',
      icon: <Trash2 size={16} aria-hidden="true" />,
      onSelect: () => onDelete(notebook),
      danger: true,
    },
  ]

  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <span className={cx(styles.icon, styles[tintFor(notebook.id)])} aria-hidden="true">
          <NotebookText size={22} />
        </span>
        <div className={styles.actions}>
          <IconButton
            label={notebook.isStarred ? 'Remove from starred' : 'Add to starred'}
            aria-pressed={notebook.isStarred}
            onClick={() => onToggleStar(notebook)}
          >
            <Star size={18} fill={notebook.isStarred ? 'currentColor' : 'none'} aria-hidden="true" />
          </IconButton>
          <Menu
            label={`Options for ${notebook.title}`}
            items={items}
            renderTrigger={(triggerProps) => (
              <IconButton label="More options" {...triggerProps}>
                <EllipsisVertical size={18} aria-hidden="true" />
              </IconButton>
            )}
          />
        </div>
      </div>

      <h3 className={styles.title}>
        <Link to={`/notebooks/${notebook.id}`} className={styles.link}>
          {notebook.title}
        </Link>
      </h3>
      <p className={styles.description}>{notebook.description || 'No description'}</p>

      <div className={styles.meta}>
        <span className={styles.metaItem}>
          <FileText size={14} aria-hidden="true" />
          {notebook.sourceCount} {notebook.sourceCount === 1 ? 'source' : 'sources'}
        </span>
        <span className={styles.metaItem}>
          <Clock size={14} aria-hidden="true" />
          <time dateTime={notebook.updatedAt}>{formatRelativeTime(notebook.updatedAt)}</time>
        </span>
      </div>
    </article>
  )
}
