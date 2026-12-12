import ConfirmDialog from '../../../components/common/ConfirmDialog'
import { useToast } from '../../../components/common/useToast'
import { useNotebooks } from '../useNotebooks'
import type { Notebook } from '../types'

type DeleteNotebookDialogProps = {
  notebook: Notebook | null
  onClose: () => void
  onDeleted?: () => void
}

export default function DeleteNotebookDialog({ notebook, onClose, onDeleted }: DeleteNotebookDialogProps) {
  const { remove } = useNotebooks()
  const toast = useToast()

  async function handleConfirm() {
    if (!notebook) return
    await remove(notebook.id)
    toast.success(`“${notebook.title}” deleted`)
    onClose()
    onDeleted?.()
  }

  return (
    <ConfirmDialog
      open={notebook !== null}
      title="Delete notebook?"
      message={
        notebook
          ? `“${notebook.title}” and its ${notebook.sourceCount} sources will be removed. This cannot be undone.`
          : ''
      }
      confirmLabel="Delete notebook"
      danger
      onConfirm={handleConfirm}
      onClose={onClose}
    />
  )
}
