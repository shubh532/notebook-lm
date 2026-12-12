import { useState } from 'react'
import { PanelRightClose, X } from 'lucide-react'
import ConfirmDialog from '../../../components/common/ConfirmDialog'
import IconButton from '../../../components/common/IconButton'
import Tabs from '../../../components/common/Tabs'
import { useToast } from '../../../components/common/useToast'
import type { NoteDraft, NotebookNote } from '../types/workspace.types'
import NoteEditor from './NoteEditor'
import NotesList from './NotesList'
import NoteViewerDialog from './NoteViewerDialog'
import styles from './StudioPanel.module.css'

export type StudioTab = 'notes' | 'create'

type StudioPanelProps = {
  notes: NotebookNote[]
  tab: StudioTab
  onTabChange: (tab: StudioTab) => void
  draft: NoteDraft | null
  draftKey: number
  onNewNote: () => void
  onEditNote: (note: NotebookNote) => void
  onSaveNote: (draft: NoteDraft) => void
  onCancelEdit: () => void
  onDeleteNote: (id: string) => void
  onCollapse: () => void
  onClose: () => void
}

const TABS = [
  { value: 'notes' as const, label: 'Notes' },
  { value: 'create' as const, label: 'Create' },
]

export default function StudioPanel({
  notes,
  tab,
  onTabChange,
  draft,
  draftKey,
  onNewNote,
  onEditNote,
  onSaveNote,
  onCancelEdit,
  onDeleteNote,
  onCollapse,
  onClose,
}: StudioPanelProps) {
  const toast = useToast()
  const [viewTarget, setViewTarget] = useState<NotebookNote | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<NotebookNote | null>(null)

  async function handleDelete() {
    if (!deleteTarget) return
    onDeleteNote(deleteTarget.id)
    toast.success(`“${deleteTarget.title}” deleted`)
    setDeleteTarget(null)
  }

  function handleEdit(note: NotebookNote) {
    setViewTarget(null)
    onEditNote(note)
  }

  return (
    <div className={styles.panel}>
      <header className={styles.header}>
        <h2 className={styles.title}>Studio</h2>
        <IconButton label="Collapse studio panel" className={styles.collapse} onClick={onCollapse}>
          <PanelRightClose size={18} aria-hidden="true" />
        </IconButton>
        <IconButton label="Close studio" className={styles.close} onClick={onClose}>
          <X size={18} aria-hidden="true" />
        </IconButton>
      </header>

      <div className={styles.tabs}>
        <Tabs items={TABS} value={tab} onChange={onTabChange} label="Studio sections" fullWidth />
      </div>

      <div className={styles.scroll}>
        {tab === 'notes' ? (
          <NotesList
            notes={notes}
            onNewNote={onNewNote}
            onOpen={setViewTarget}
            onEdit={onEditNote}
            onDelete={setDeleteTarget}
          />
        ) : (
          <NoteEditor
            key={draftKey}
            draft={draft ?? { title: '', content: '' }}
            onSave={onSaveNote}
            onCancel={onCancelEdit}
          />
        )}
      </div>

      <NoteViewerDialog note={viewTarget} onEdit={handleEdit} onClose={() => setViewTarget(null)} />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete note?"
        message={deleteTarget ? `“${deleteTarget.title}” will be permanently deleted.` : ''}
        confirmLabel="Delete note"
        danger
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}
