import { EllipsisVertical, Eye, Pencil, Trash2 } from 'lucide-react'
import IconButton from '../../../components/common/IconButton'
import Menu from '../../../components/common/Menu'
import type { MenuItem } from '../../../components/common/Menu'
import { formatRelativeTime } from '../../../utils/time'
import type { NotebookNote } from '../types/workspace.types'
import styles from './NoteCard.module.css'

type NoteCardProps = {
  note: NotebookNote
  onOpen: (note: NotebookNote) => void
  onEdit: (note: NotebookNote) => void
  onDelete: (note: NotebookNote) => void
}

export default function NoteCard({ note, onOpen, onEdit, onDelete }: NoteCardProps) {
  const items: MenuItem[] = [
    { label: 'Open', icon: <Eye size={16} aria-hidden="true" />, onSelect: () => onOpen(note) },
    { label: 'Edit', icon: <Pencil size={16} aria-hidden="true" />, onSelect: () => onEdit(note) },
    { label: 'Delete', icon: <Trash2 size={16} aria-hidden="true" />, onSelect: () => onDelete(note), danger: true },
  ]

  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <button type="button" className={styles.title} onClick={() => onOpen(note)}>
          {note.title}
        </button>
        <Menu
          label={`Options for ${note.title}`}
          items={items}
          renderTrigger={(triggerProps) => (
            <IconButton label="More options" className={styles.more} {...triggerProps}>
              <EllipsisVertical size={16} aria-hidden="true" />
            </IconButton>
          )}
        />
      </div>
      <p className={styles.preview}>{note.content || 'Empty note'}</p>
      <time className={styles.time} dateTime={note.updatedAt}>
        Updated {formatRelativeTime(note.updatedAt)}
      </time>
    </article>
  )
}
