import { useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Ellipsis,
  LoaderCircle,
  MessageSquareX,
  NotebookText,
  Pencil,
  Settings,
  Share2,
  Star,
  Trash2,
  TriangleAlert,
} from 'lucide-react'
import IconButton from '../../../components/common/IconButton'
import Menu from '../../../components/common/Menu'
import ThemeToggle from '../../../components/common/ThemeToggle'
import type { MenuItem } from '../../../components/common/Menu'
import { useToast } from '../../../components/common/useToast'
import { Button } from '../../../components/ui'
import type { Notebook } from '../../notebooks/types'
import styles from './NotebookHeader.module.css'

type SaveStatus = 'saved' | 'saving' | 'error'

const TITLE_MAX = 100

type NotebookHeaderProps = {
  notebook: Notebook
  onSaveTitle: (title: string) => Promise<void>
  onShare: () => void
  onOpenSettings: () => void
  onToggleStar: () => void
  onClearConversation: () => void
  onDelete: () => void
}

export default function NotebookHeader({
  notebook,
  onSaveTitle,
  onShare,
  onOpenSettings,
  onToggleStar,
  onClearConversation,
  onDelete,
}: NotebookHeaderProps) {
  const toast = useToast()
  const inputRef = useRef<HTMLInputElement>(null)
  const finishedRef = useRef(false)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(notebook.title)
  const [status, setStatus] = useState<SaveStatus>('saved')

  function startEditing() {
    finishedRef.current = false
    setDraft(notebook.title)
    setEditing(true)
    requestAnimationFrame(() => inputRef.current?.select())
  }

  async function commit() {
    if (finishedRef.current) return
    finishedRef.current = true
    const next = draft.trim()
    setEditing(false)
    if (!next || next === notebook.title) return
    if (next.length > TITLE_MAX) {
      toast.error(`Title must be at most ${TITLE_MAX} characters`)
      return
    }

    setStatus('saving')
    try {
      await onSaveTitle(next)
      setStatus('saved')
    } catch (error) {
      setStatus('error')
      toast.error(error instanceof Error ? error.message : 'Could not save the title')
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      commit()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      finishedRef.current = true
      setEditing(false)
    }
  }

  const menuItems: MenuItem[] = [
    {
      label: notebook.isStarred ? 'Remove from starred' : 'Add to starred',
      icon: <Star size={16} aria-hidden="true" />,
      onSelect: onToggleStar,
    },
    { label: 'Rename notebook', icon: <Pencil size={16} aria-hidden="true" />, onSelect: startEditing },
    { label: 'Clear conversation', icon: <MessageSquareX size={16} aria-hidden="true" />, onSelect: onClearConversation },
    { label: 'Delete notebook', icon: <Trash2 size={16} aria-hidden="true" />, onSelect: onDelete, danger: true },
  ]

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <Link to="/notebooks" className={styles.back} aria-label="Back to notebooks">
          <ArrowLeft size={18} aria-hidden="true" />
        </Link>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <ChevronRight size={13} aria-hidden="true" />
          <Link to="/notebooks">My Notebooks</Link>
          <ChevronRight size={13} aria-hidden="true" />
          <span className={styles.current} aria-current="page">
            {notebook.title}
          </span>
        </nav>
      </div>

      <div className={styles.center}>
        <span className={styles.icon} aria-hidden="true">
          <NotebookText size={18} />
        </span>
        {editing ? (
          <input
            ref={inputRef}
            className={styles.titleInput}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={commit}
            onKeyDown={handleKeyDown}
            aria-label="Notebook title"
            autoFocus
          />
        ) : (
          <button type="button" className={styles.title} onClick={startEditing} title="Rename notebook">
            <span className={styles.titleText}>{notebook.title}</span>
            <Pencil size={13} className={styles.pencil} aria-hidden="true" />
          </button>
        )}
        <span className={styles.status} data-status={status} role="status">
          {status === 'saved' && <Check size={13} aria-hidden="true" />}
          {status === 'saving' && <LoaderCircle size={13} className={styles.spin} aria-hidden="true" />}
          {status === 'error' && <TriangleAlert size={13} aria-hidden="true" />}
          <span className={styles.statusText}>
            {status === 'saved' ? 'Saved' : status === 'saving' ? 'Saving…' : 'Not saved'}
          </span>
        </span>
      </div>

      <div className={styles.right}>
        <Button variant="ghost" className={styles.share} onClick={onShare} aria-label="Share notebook">
          <Share2 size={16} aria-hidden="true" />
          <span className={styles.shareLabel}>Share</span>
        </Button>
        <ThemeToggle />
        <IconButton label="Notebook settings" onClick={onOpenSettings}>
          <Settings size={18} aria-hidden="true" />
        </IconButton>
        <Menu
          label="Notebook options"
          items={menuItems}
          renderTrigger={(triggerProps) => (
            <IconButton label="More options" {...triggerProps}>
              <Ellipsis size={18} aria-hidden="true" />
            </IconButton>
          )}
        />
      </div>
    </header>
  )
}
