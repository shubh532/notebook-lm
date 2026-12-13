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
    toast.success(`“${notebook.title}” moved to trash`)
    onClose()
    onDeleted?.()
  }

  return (
    <ConfirmDialog
      open={notebook !== null}
      title="Move to trash?"
      message={
        notebook
          ? `“${notebook.title}” will be moved to trash. You can restore it within 7 days, after which it is deleted permanently.`
          : ''
      }
      confirmLabel="Move to trash"
      danger
      onConfirm={handleConfirm}
      onClose={onClose}
    />
  )
}
