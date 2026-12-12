import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { Alert, Button, TextArea, TextField } from '../../../components/ui'
import type { NoteDraft } from '../types/workspace.types'
import styles from './NoteEditor.module.css'

const TITLE_MAX = 120
const CONTENT_MAX = 20_000

type NoteEditorProps = {
  draft: NoteDraft
  onSave: (draft: NoteDraft) => void
  onCancel: () => void
}

export default function NoteEditor({ draft, onSave, onCancel }: NoteEditorProps) {
  const [title, setTitle] = useState(draft.title)
  const [content, setContent] = useState(draft.content)
  const [titleError, setTitleError] = useState<string>()
  const [contentError, setContentError] = useState<string>()
  const [formError, setFormError] = useState<string | null>(null)

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const trimmedTitle = title.trim()
    const nextTitleError = !trimmedTitle
      ? 'Note title is required'
      : trimmedTitle.length > TITLE_MAX
        ? `Title must be at most ${TITLE_MAX} characters`
        : undefined
    const nextContentError =
      content.length > CONTENT_MAX ? `Note must be at most ${CONTENT_MAX.toLocaleString()} characters` : undefined

    setTitleError(nextTitleError)
    setContentError(nextContentError)
    if (nextTitleError || nextContentError) return

    try {
      onSave({ id: draft.id, title: trimmedTitle, content })
    } catch (caught) {
      setFormError(caught instanceof Error ? caught.message : 'Could not save the note')
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <h3 className={styles.heading}>{draft.id ? 'Edit note' : 'New note'}</h3>
      {formError && <Alert variant="error">{formError}</Alert>}

      <TextField
        label="Title"
        placeholder="Note title"
        value={title}
        onChange={(event) => {
          setTitle(event.target.value)
          setTitleError(undefined)
        }}
        error={titleError}
      />
      <TextArea
        label="Content"
        rows={12}
        placeholder="Write your note…"
        value={content}
        onChange={(event) => {
          setContent(event.target.value)
          setContentError(undefined)
        }}
        error={contentError}
      />

      <div className={styles.actions}>
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">{draft.id ? 'Save changes' : 'Save Note'}</Button>
      </div>
    </form>
  )
}
