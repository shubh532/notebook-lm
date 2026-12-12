import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { Button, TextArea, TextField } from '../../../../components/ui'
import styles from './AddSources.module.css'

const TITLE_MAX = 120
const TEXT_MAX = 50_000

type PasteTextTabProps = {
  onAddText: (title: string, text: string) => void
}

export default function PasteTextTab({ onAddText }: PasteTextTabProps) {
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [titleError, setTitleError] = useState<string>()
  const [textError, setTextError] = useState<string>()

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedTitle = title.trim()
    const trimmedText = text.trim()

    const nextTitleError = !trimmedTitle
      ? 'Title is required'
      : trimmedTitle.length > TITLE_MAX
        ? `Title must be at most ${TITLE_MAX} characters`
        : undefined
    const nextTextError = !trimmedText
      ? 'Paste or type some text'
      : trimmedText.length > TEXT_MAX
        ? `Text must be at most ${TEXT_MAX.toLocaleString()} characters`
        : undefined

    setTitleError(nextTitleError)
    setTextError(nextTextError)
    if (nextTitleError || nextTextError) return

    try {
      onAddText(trimmedTitle, trimmedText)
    } catch (caught) {
      setTextError(caught instanceof Error ? caught.message : 'Could not add the text')
    }
  }

  return (
    <form className={styles.tab} onSubmit={handleSubmit} noValidate>
      <TextField
        label="Title"
        placeholder="e.g. Meeting notes"
        value={title}
        onChange={(event) => {
          setTitle(event.target.value)
          setTitleError(undefined)
        }}
        error={titleError}
        data-autofocus
      />
      <TextArea
        label="Text"
        rows={9}
        placeholder="Paste or type the content you want the AI to use…"
        value={text}
        onChange={(event) => {
          setText(event.target.value)
          setTextError(undefined)
        }}
        error={textError}
      />
      <div className={styles.actions}>
        <Button type="submit">Add text</Button>
      </div>
    </form>
  )
}
