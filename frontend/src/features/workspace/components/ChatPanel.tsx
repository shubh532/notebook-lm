import { useEffect, useRef } from 'react'
import { CircleAlert } from 'lucide-react'
import EmptyState from '../../../components/common/EmptyState'
import { useToast } from '../../../components/common/useToast'
import { Button } from '../../../components/ui'
import type { ChatStatus } from '../hooks/useChat'
import type { ChatFeedback, ChatMessage as ChatMessageModel } from '../types/workspace.types'
import ChatComposer from './ChatComposer'
import ChatEmptyState from './ChatEmptyState'
import ChatMessage from './ChatMessage'
import ThinkingIndicator from './ThinkingIndicator'
import styles from './ChatPanel.module.css'

type ChatPanelProps = {
  messages: ChatMessageModel[]
  status: ChatStatus
  sending: boolean
  selectedCount: number
  onSend: (text: string) => Promise<boolean>
  onRetry: () => void
  onRegenerate: (messageId: string) => void
  onFeedback: (messageId: string, feedback: ChatFeedback) => void
  onSaveAsNote: (messageId: string) => void
  onOpenCitation: (resourceId: string, page?: number) => void
  onAttachSource: () => void
  onOpenWebSearch: () => void
  onOpenSources: () => void
}

export default function ChatPanel({
  messages,
  status,
  sending,
  selectedCount,
  onSend,
  onRetry,
  onRegenerate,
  onFeedback,
  onSaveAsNote,
  onOpenCitation,
  onAttachSource,
  onOpenWebSearch,
  onOpenSources,
}: ChatPanelProps) {
  const toast = useToast()
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    endRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'end' })
  }, [messages.length, status, sending])

  async function handleCopy(message: ChatMessageModel) {
    try {
      await navigator.clipboard.writeText(message.content)
      toast.success('Response copied to clipboard')
    } catch {
      toast.error('Could not copy to the clipboard')
    }
  }

  const lastAssistantId = [...messages].reverse().find((message) => message.role === 'assistant')?.id

  return (
    <div className={styles.panel}>
      <div className={styles.scroll}>
        {status === 'loading' ? (
          <p className={styles.status} aria-busy="true">
            Loading conversation…
          </p>
        ) : status === 'error' ? (
          <EmptyState
            icon={<CircleAlert size={26} />}
            title="We couldn't load this conversation"
            description="Something went wrong while loading your messages."
            action={<Button onClick={onRetry}>Try again</Button>}
          />
        ) : messages.length === 0 ? (
          <ChatEmptyState selectedCount={selectedCount} onSelectPrompt={onSend} />
        ) : (
          <div className={styles.thread}>
            {messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                canRegenerate={message.id === lastAssistantId && !sending}
                onCopy={handleCopy}
                onRegenerate={(target) => onRegenerate(target.id)}
                onFeedback={(target, feedback) => onFeedback(target.id, feedback)}
                onSaveAsNote={(target) => onSaveAsNote(target.id)}
                onOpenCitation={onOpenCitation}
              />
            ))}
            {sending ? <ThinkingIndicator /> : null}
            <div ref={endRef} />
          </div>
        )}
      </div>

      <div className={styles.composerWrap}>
        <ChatComposer
          selectedCount={selectedCount}
          busy={sending || status !== 'ready'}
          onSend={onSend}
          onAttachSource={onAttachSource}
          onOpenWebSearch={onOpenWebSearch}
          onOpenSources={onOpenSources}
        />
      </div>
    </div>
  )
}
