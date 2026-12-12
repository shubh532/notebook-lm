import Dialog from '../../../components/common/Dialog'
import { Button } from '../../../components/ui'
import { formatRelativeTime } from '../../../utils/time'
import type { NotebookNote } from '../types/workspace.types'
import styles from './NoteViewerDialog.module.css'

type NoteViewerDialogProps = {
  note: NotebookNote | null
  onEdit: (note: NotebookNote) => void
  onClose: () => void
}

export default function NoteViewerDialog({ note, onEdit, onClose }: NoteViewerDialogProps) {
  return (
    <Dialog
      open={note !== null}
      size="lg"
      title={note?.title ?? ''}
      description={note ? `Updated ${formatRelativeTime(note.updatedAt)}` : undefined}
      onClose={onClose}
    >
      {note && (
        <>
          <p className={styles.content}>{note.content || 'This note is empty.'}</p>
          <div className={styles.actions}>
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
            <Button onClick={() => onEdit(note)}>Edit note</Button>
          </div>
        </>
      )}
    </Dialog>
  )
}
