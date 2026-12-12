import { useState } from 'react'
import type { SubmitEvent } from 'react'
import Dialog from '../../../components/common/Dialog'
import { Alert, Button, TextField } from '../../../components/ui'
import type { NotebookResource } from '../types/workspace.types'
import styles from './RenameResourceDialog.module.css'

const TITLE_MAX = 120

type RenameFormProps = {
  initialTitle: string
  onSubmit: (title: string) => void
  onClose: () => void
}

function RenameForm({ initialTitle, onSubmit, onClose }: RenameFormProps) {
  const [title, setTitle] = useState(initialTitle)
  const [error, setError] = useState<string>()
  const [formError, setFormError] = useState<string | null>(null)

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return setError('Source name is required')
    if (trimmed.length > TITLE_MAX) return setError(`Name must be at most ${TITLE_MAX} characters`)

    try {
      onSubmit(trimmed)
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'Could not rename the source')
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {formError && <Alert variant="error">{formError}</Alert>}
      <TextField
        label="Source name"
        value={title}
        onChange={(event) => {
          setTitle(event.target.value)
          setError(undefined)
        }}
        error={error}
        data-autofocus
      />
      <div className={styles.actions}>
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Save</Button>
      </div>
    </form>
  )
}

type RenameResourceDialogProps = {
  resource: NotebookResource | null
  onRename: (id: string, title: string) => void
  onClose: () => void
}

export default function RenameResourceDialog({ resource, onRename, onClose }: RenameResourceDialogProps) {
  function handleSubmit(title: string) {
    if (!resource) return
    onRename(resource.id, title)
    onClose()
  }

  return (
    <Dialog open={resource !== null} title="Rename source" onClose={onClose}>
      <RenameForm initialTitle={resource?.title ?? ''} onSubmit={handleSubmit} onClose={onClose} />
    </Dialog>
  )
}
