import { useCallback, useEffect, useState } from 'react'
import { CircleAlert, Trash2 } from 'lucide-react'
import ConfirmDialog from '../../../components/common/ConfirmDialog'
import EmptyState from '../../../components/common/EmptyState'
import { useToast } from '../../../components/common/useToast'
import { Button } from '../../../components/ui'
import NotebookGridSkeleton from '../components/NotebookGridSkeleton'
import TrashedNotebookCard from '../components/TrashedNotebookCard'
import { notebookRepository } from '../data/notebookRepository'
import type { TrashedNotebook } from '../types'
import { useNotebooks } from '../useNotebooks'
import styles from './TrashPage.module.css'

type Status = 'loading' | 'ready' | 'error'

export default function TrashPage() {
  const { restore } = useNotebooks()
  const toast = useToast()
  const [items, setItems] = useState<TrashedNotebook[]>([])
  const [status, setStatus] = useState<Status>('loading')
  const [restoringId, setRestoringId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<TrashedNotebook | null>(null)

  const load = useCallback(async () => {
    setStatus('loading')
    try {
      setItems(await notebookRepository.listTrash())
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function handleRestore(item: TrashedNotebook) {
    setRestoringId(item.id)
    try {
      await restore(item.id)
      setItems((current) => current.filter((candidate) => candidate.id !== item.id))
      toast.success(`“${item.title}” restored`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not restore the notebook')
    } finally {
      setRestoringId(null)
    }
  }

  async function handleDeleteForever() {
    if (!deleteTarget) return
    await notebookRepository.deleteForever(deleteTarget.id)
    setItems((current) => current.filter((candidate) => candidate.id !== deleteTarget.id))
    toast.success(`“${deleteTarget.title}” deleted permanently`)
    setDeleteTarget(null)
  }

  function renderContent() {
    if (status === 'loading') return <NotebookGridSkeleton />

    if (status === 'error') {
      return (
        <EmptyState
          icon={<CircleAlert size={26} />}
          title="We couldn't load your trash"
          description="Something went wrong while loading deleted notebooks."
          action={<Button onClick={load}>Try again</Button>}
        />
      )
    }

    if (items.length === 0) {
      return (
        <EmptyState
          icon={<Trash2 size={26} />}
          title="Trash is empty"
          description="Deleted notebooks stay here for 7 days before they are removed for good."
        />
      )
    }

    return (
      <ul className={styles.grid}>
        {items.map((item) => (
          <li key={item.id} className={styles.item}>
            <TrashedNotebookCard
              notebook={item}
              restoring={restoringId === item.id}
              onRestore={handleRestore}
              onDeleteForever={setDeleteTarget}
            />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className={styles.page}>
      <div>
        <h1 className={styles.heading}>Trash</h1>
        <p className={styles.subtitle}>
          Notebooks in trash are permanently deleted after 7 days.
        </p>
      </div>

      {renderContent()}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete forever?"
        message={
          deleteTarget
            ? `“${deleteTarget.title}” and its conversations will be permanently deleted. This cannot be undone.`
            : ''
        }
        confirmLabel="Delete forever"
        danger
        onConfirm={handleDeleteForever}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  )
}
