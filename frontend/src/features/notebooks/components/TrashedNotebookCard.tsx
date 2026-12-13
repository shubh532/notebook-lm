import { Clock, NotebookText, RotateCcw, Trash2 } from 'lucide-react'
import { Button } from '../../../components/ui'
import { formatRelativeTime, formatTimeLeft } from '../../../utils/time'
import type { TrashedNotebook } from '../types'
import styles from './TrashedNotebookCard.module.css'

type TrashedNotebookCardProps = {
  notebook: TrashedNotebook
  restoring: boolean
  onRestore: (notebook: TrashedNotebook) => void
  onDeleteForever: (notebook: TrashedNotebook) => void
}

export default function TrashedNotebookCard({
  notebook,
  restoring,
  onRestore,
  onDeleteForever,
}: TrashedNotebookCardProps) {
  return (
    <article className={styles.card}>
      <span className={styles.icon} aria-hidden="true">
        <NotebookText size={20} />
      </span>

      <h3 className={styles.title}>{notebook.title}</h3>
      <p className={styles.description}>{notebook.description || 'No description'}</p>

      <div className={styles.meta}>
        <span className={styles.metaItem}>
          <Clock size={14} aria-hidden="true" />
          Deleted <time dateTime={notebook.deletedAt}>{formatRelativeTime(notebook.deletedAt)}</time>
        </span>
        <span className={styles.timeLeft}>{formatTimeLeft(notebook.purgeAt)}</span>
      </div>

      <div className={styles.actions}>
        <Button variant="ghost" onClick={() => onRestore(notebook)} loading={restoring}>
          <RotateCcw size={16} aria-hidden="true" />
          Restore
        </Button>
        <Button variant="ghost" className={styles.danger} onClick={() => onDeleteForever(notebook)} disabled={restoring}>
          <Trash2 size={16} aria-hidden="true" />
          Delete forever
        </Button>
      </div>
    </article>
  )
}
