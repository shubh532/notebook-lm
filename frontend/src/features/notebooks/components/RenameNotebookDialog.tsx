import { useToast } from '../../../components/common/useToast'
import { useNotebooks } from '../useNotebooks'
import type { Notebook, NotebookInput } from '../types'
import NotebookFormDialog from './NotebookFormDialog'

type RenameNotebookDialogProps = {
  notebook: Notebook | null
  onClose: () => void
}

export default function RenameNotebookDialog({ notebook, onClose }: RenameNotebookDialogProps) {
  const { update } = useNotebooks()
  const toast = useToast()

  async function handleSubmit(values: NotebookInput) {
    if (!notebook) return
    await update(notebook.id, values)
    toast.success('Notebook updated')
    onClose()
  }

  return (
    <NotebookFormDialog
      open={notebook !== null}
      heading="Rename notebook"
      submitLabel="Save changes"
      initialValues={
        notebook ? { title: notebook.title, description: notebook.description } : undefined
      }
      onSubmit={handleSubmit}
      onClose={onClose}
    />
  )
}
