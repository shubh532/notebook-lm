import { NotebookPen, Plus } from 'lucide-react'
import EmptyState from '../../../components/common/EmptyState'
import { Button } from '../../../components/ui'
import type { NotebookNote } from '../types/workspace.types'
import NoteCard from './NoteCard'
import styles from './NotesList.module.css'

type NotesListProps = {
  notes: NotebookNote[]
  onNewNote: () => void
  onOpen: (note: NotebookNote) => void
  onEdit: (note: NotebookNote) => void
  onDelete: (note: NotebookNote) => void
}

export default function NotesList({ notes, onNewNote, onOpen, onEdit, onDelete }: NotesListProps) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <span className={styles.count}>
          {notes.length} {notes.length === 1 ? 'note' : 'notes'}
        </span>
        <Button variant="ghost" onClick={onNewNote}>
          <Plus size={15} aria-hidden="true" />
          New note
        </Button>
      </div>

      {notes.length === 0 ? (
        <EmptyState
          icon={<NotebookPen size={22} />}
          title="No notes yet"
          description="Write your own, or save a useful AI response as a note."
          action={<Button onClick={onNewNote}>Create a note</Button>}
        />
      ) : (
        <ul className={styles.list} aria-label="Notes">
          {notes.map((note) => (
            <li key={note.id}>
              <NoteCard note={note} onOpen={onOpen} onEdit={onEdit} onDelete={onDelete} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
