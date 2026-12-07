import { useState } from 'react'
import { useNotebooks } from '../useNotebooks'
import { useToast } from '../../../components/common/useToast'
import type { Notebook } from '../types'
import DeleteNotebookDialog from './DeleteNotebookDialog'
import NotebookCard from './NotebookCard'
import RenameNotebookDialog from './RenameNotebookDialog'
import styles from './NotebookGrid.module.css'

type NotebookGridProps = {
  notebooks: Notebook[]
}

export default function NotebookGrid({ notebooks }: NotebookGridProps) {
  const { toggleStar } = useNotebooks()
  const toast = useToast()
  const [renameTarget, setRenameTarget] = useState<Notebook | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Notebook | null>(null)

  async function handleToggleStar(notebook: Notebook) {
    try {
      await toggleStar(notebook.id)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update the notebook')
    }
  }

  return (
    <>
      <ul className={styles.grid}>
        {notebooks.map((notebook) => (
          <li key={notebook.id} className={styles.item}>
            <NotebookCard
              notebook={notebook}
              onToggleStar={handleToggleStar}
              onRename={setRenameTarget}
              onDelete={setDeleteTarget}
            />
          </li>
        ))}
      </ul>

      <RenameNotebookDialog notebook={renameTarget} onClose={() => setRenameTarget(null)} />
      <DeleteNotebookDialog notebook={deleteTarget} onClose={() => setDeleteTarget(null)} />
    </>
  )
}
