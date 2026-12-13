import { useState } from 'react'
import type { SubmitEvent } from 'react'
import Dialog from '../../../components/common/Dialog'
import { Alert, Button, TextField } from '../../../components/ui'
import type { ConversationDto } from '../../../api/chat'
import styles from './RenameResourceDialog.module.css'

const TITLE_MAX = 255

type RenameFormProps = {
  initialTitle: string
  onSubmit: (title: string) => Promise<void>
  onClose: () => void
}

function RenameForm({ initialTitle, onSubmit, onClose }: RenameFormProps) {
  const [title, setTitle] = useState(initialTitle)
  const [error, setError] = useState<string>()
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)
    const trimmed = title.trim()
    if (!trimmed) return setError('Conversation name is required')
    if (trimmed.length > TITLE_MAX) return setError(`Name must be at most ${TITLE_MAX} characters`)

    setSubmitting(true)
    try {
      await onSubmit(trimmed)
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'Could not rename the conversation')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {formError && <Alert variant="error">{formError}</Alert>}
      <TextField
        label="Conversation name"
        value={title}
        onChange={(event) => {
          setTitle(event.target.value)
          setError(undefined)
        }}
        error={error}
        data-autofocus
      />
      <div className={styles.actions}>
        <Button variant="ghost" onClick={onClose} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" loading={submitting}>
          Save
        </Button>
      </div>
    </form>
  )
}

type RenameConversationDialogProps = {
  conversation: ConversationDto | null
  onRename: (id: string, title: string) => Promise<void>
  onClose: () => void
}

export default function RenameConversationDialog({
  conversation,
  onRename,
  onClose,
}: RenameConversationDialogProps) {
  async function handleSubmit(title: string) {
    if (!conversation) return
    await onRename(conversation.id, title)
    onClose()
  }

  return (
    <Dialog open={conversation !== null} title="Rename conversation" onClose={onClose}>
      <RenameForm initialTitle={conversation?.title ?? ''} onSubmit={handleSubmit} onClose={onClose} />
    </Dialog>
  )
}
