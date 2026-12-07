import { useState } from 'react'
import type { SubmitEvent } from 'react'
import Dialog from '../../../components/common/Dialog'
import { Alert, Button, TextArea, TextField } from '../../../components/ui'
import type { NotebookInput } from '../types'
import styles from './NotebookFormDialog.module.css'

const TITLE_MAX = 100
const DESCRIPTION_MAX = 500

type NotebookFormProps = {
  initialValues: NotebookInput
  submitLabel: string
  onSubmit: (values: NotebookInput) => Promise<void>
  onClose: () => void
}

function validateTitle(title: string): string | undefined {
  if (!title) return 'Notebook title is required'
  if (title.length > TITLE_MAX) return `Title must be at most ${TITLE_MAX} characters`
}

function validateDescription(description: string): string | undefined {
  if (description.length > DESCRIPTION_MAX) {
    return `Description must be at most ${DESCRIPTION_MAX} characters`
  }
}

function NotebookForm({ initialValues, submitLabel, onSubmit, onClose }: NotebookFormProps) {
  const [title, setTitle] = useState(initialValues.title)
  const [description, setDescription] = useState(initialValues.description)
  const [titleError, setTitleError] = useState<string>()
  const [descriptionError, setDescriptionError] = useState<string>()
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const trimmedTitle = title.trim()
    const nextTitleError = validateTitle(trimmedTitle)
    const nextDescriptionError = validateDescription(description.trim())
    setTitleError(nextTitleError)
    setDescriptionError(nextDescriptionError)
    if (nextTitleError || nextDescriptionError) return

    setSubmitting(true)
    try {
      await onSubmit({ title: trimmedTitle, description: description.trim() })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {formError && <Alert variant="error">{formError}</Alert>}

      <TextField
        label="Notebook title"
        placeholder="e.g. Distributed Systems"
        value={title}
        onChange={(event) => {
          setTitle(event.target.value)
          setTitleError(undefined)
        }}
        error={titleError}
        data-autofocus
      />

      <TextArea
        label="Description (optional)"
        placeholder="What is this notebook about?"
        value={description}
        onChange={(event) => {
          setDescription(event.target.value)
          setDescriptionError(undefined)
        }}
        error={descriptionError}
      />

      <div className={styles.actions}>
        <Button variant="ghost" onClick={onClose} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" loading={submitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}

type NotebookFormDialogProps = {
  open: boolean
  heading: string
  description?: string
  submitLabel: string
  initialValues?: NotebookInput
  onSubmit: (values: NotebookInput) => Promise<void>
  onClose: () => void
}

export default function NotebookFormDialog({
  open,
  heading,
  description,
  submitLabel,
  initialValues = { title: '', description: '' },
  onSubmit,
  onClose,
}: NotebookFormDialogProps) {
  return (
    <Dialog open={open} title={heading} description={description} onClose={onClose}>
      <NotebookForm
        initialValues={initialValues}
        submitLabel={submitLabel}
        onSubmit={onSubmit}
        onClose={onClose}
      />
    </Dialog>
  )
}
