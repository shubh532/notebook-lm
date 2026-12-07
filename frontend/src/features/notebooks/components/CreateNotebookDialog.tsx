import { useToast } from '../../../components/common/useToast'
import { useNotebooks } from '../useNotebooks'
import type { NotebookInput } from '../types'
import NotebookFormDialog from './NotebookFormDialog'

type CreateNotebookDialogProps = {
  open: boolean
  onClose: () => void
}

export default function CreateNotebookDialog({ open, onClose }: CreateNotebookDialogProps) {
  const { create } = useNotebooks()
  const toast = useToast()

  async function handleSubmit(values: NotebookInput) {
    const created = await create(values)
    toast.success(`“${created.title}” created`)
    onClose()
  }

  return (
    <NotebookFormDialog
      open={open}
      heading="Create new notebook"
      description="Give your notebook a name. You can add sources later."
      submitLabel="Create Notebook"
      onSubmit={handleSubmit}
      onClose={onClose}
    />
  )
}
