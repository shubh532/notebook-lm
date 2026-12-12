import { Copy, NotebookPen, RefreshCw, Sparkles, ThumbsDown, ThumbsUp } from 'lucide-react'
import IconButton from '../../../components/common/IconButton'
import { cx } from '../../../components/ui/cx'
import { formatTime } from '../../../utils/format'
import type { ChatFeedback, ChatMessage as ChatMessageModel } from '../types/workspace.types'
import styles from './ChatMessage.module.css'

type ChatMessageProps = {
  message: ChatMessageModel
  canRegenerate: boolean
  onCopy: (message: ChatMessageModel) => void
  onRegenerate: (message: ChatMessageModel) => void
  onFeedback: (message: ChatMessageModel, feedback: ChatFeedback) => void
  onSaveAsNote: (message: ChatMessageModel) => void
  onOpenCitation: (resourceId: string, page?: number) => void
}

type Block = { kind: 'paragraph'; text: string } | { kind: 'list'; items: string[] }

function parseBlocks(content: string): Block[] {
  const blocks: Block[] = []

  for (const chunk of content.split(/\n{2,}/)) {
    let list: string[] | null = null
    const paragraph: string[] = []

    for (const line of chunk.split('\n')) {
      if (line.startsWith('- ')) {
        list ??= []
        list.push(line.slice(2))
      } else {
        if (list) {
          blocks.push({ kind: 'list', items: list })
          list = null
        }
        paragraph.push(line)
      }
    }

    const text = paragraph.join('\n').trim()
    if (text) blocks.push({ kind: 'paragraph', text })
    if (list) blocks.push({ kind: 'list', items: list })
  }

  return blocks
}

function MessageContent({ content }: { content: string }) {
  return (
    <>
      {parseBlocks(content).map((block, index) =>
        block.kind === 'list' ? (
          <ul key={index} className={styles.list}>
            {block.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        ) : (
          <p key={index} className={styles.paragraph}>
            {block.text}
          </p>
        ),
      )}
    </>
  )
}

export default function ChatMessage({
  message,
  canRegenerate,
  onCopy,
  onRegenerate,
  onFeedback,
  onSaveAsNote,
  onOpenCitation,
}: ChatMessageProps) {
  if (message.role === 'user') {
    return (
      <div className={cx(styles.row, styles.userRow)}>
        <div className={styles.userBubble}>
          <p className={styles.paragraph}>{message.content}</p>
        </div>
        <time className={styles.time} dateTime={message.createdAt}>
          {formatTime(message.createdAt)}
        </time>
      </div>
    )
  }

  return (
    <div className={styles.row}>
      <div className={styles.assistantHeader}>
        <span className={styles.avatar} aria-hidden="true">
          <Sparkles size={16} />
        </span>
        <span className={styles.name}>Notebook-LM</span>
        <time className={styles.time} dateTime={message.createdAt}>
          {formatTime(message.createdAt)}
        </time>
      </div>

      <div className={styles.assistantBubble}>
        <MessageContent content={message.content} />

        {message.citations.length > 0 && (
          <div className={styles.citations} aria-label="Sources used">
            {message.citations.map((citation, index) => (
              <button
                key={citation.id}
                type="button"
                className={styles.citation}
                onClick={() => onOpenCitation(citation.resourceId, citation.page)}
              >
                <span className={styles.citationIndex}>[{index + 1}]</span>
                <span className={styles.citationTitle}>
                  {citation.title}
                  {citation.page ? ` — Page ${citation.page}` : ''}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className={styles.actions}>
        <IconButton label="Copy response" className={styles.action} onClick={() => onCopy(message)}>
          <Copy size={15} aria-hidden="true" />
        </IconButton>
        {canRegenerate && (
          <IconButton label="Regenerate response" className={styles.action} onClick={() => onRegenerate(message)}>
            <RefreshCw size={15} aria-hidden="true" />
          </IconButton>
        )}
        <IconButton
          label="Good response"
          className={styles.action}
          aria-pressed={message.feedback === 'like'}
          onClick={() => onFeedback(message, 'like')}
        >
          <ThumbsUp size={15} fill={message.feedback === 'like' ? 'currentColor' : 'none'} aria-hidden="true" />
        </IconButton>
        <IconButton
          label="Poor response"
          className={styles.action}
          aria-pressed={message.feedback === 'dislike'}
          onClick={() => onFeedback(message, 'dislike')}
        >
          <ThumbsDown size={15} fill={message.feedback === 'dislike' ? 'currentColor' : 'none'} aria-hidden="true" />
        </IconButton>
        <button type="button" className={styles.saveNote} onClick={() => onSaveAsNote(message)}>
          <NotebookPen size={15} aria-hidden="true" />
          Save as Note
        </button>
      </div>
    </div>
  )
}
