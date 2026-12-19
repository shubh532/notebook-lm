import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { ArrowUp, Globe, Paperclip } from 'lucide-react'
import IconButton from '../../../components/common/IconButton'
import styles from './ChatComposer.module.css'

const MAX_HEIGHT_PX = 168

type ChatComposerProps = {
  selectedCount: number
  busy: boolean
  onSend: (text: string) => Promise<boolean>
  onAttachSource: () => void
  onOpenWebSearch: () => void
  onOpenSources: () => void
}

export default function ChatComposer({
  selectedCount,
  busy,
  onSend,
  onAttachSource,
  onOpenWebSearch,
  onOpenSources,
}: ChatComposerProps) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const element = textareaRef.current
    if (!element) return
    element.style.height = 'auto'
    element.style.height = `${Math.min(element.scrollHeight, MAX_HEIGHT_PX)}px`
  }, [value])

  const canSend = value.trim().length > 0 && !busy

  async function submit() {
    if (!canSend) return
    const text = value
    setValue('')
    if (!(await onSend(text))) setValue((current) => current || text)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      submit()
    }
  }

  return (
    <form
      className={styles.composer}
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <textarea
        ref={textareaRef}
        className={styles.input}
        rows={1}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={selectedCount > 0 ? 'Ask about your sources…' : 'Select a source to ground your questions…'}
        aria-label="Message"
      />

      <div className={styles.footer}>
        <div className={styles.tools}>
          <button type="button" className={styles.sources} onClick={onOpenSources}>
            {selectedCount} {selectedCount === 1 ? 'source' : 'sources'} selected
          </button>
          <IconButton label="Add sources" onClick={onAttachSource}>
            <Paperclip size={17} aria-hidden="true" />
          </IconButton>
          <IconButton label="Search the web" onClick={onOpenWebSearch}>
            <Globe size={17} aria-hidden="true" />
          </IconButton>
        </div>

        <button type="submit" className={styles.send} disabled={!canSend} aria-label="Send message">
          <ArrowUp size={18} aria-hidden="true" />
        </button>
      </div>
    </form>
  )
}
