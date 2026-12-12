import { useEffect, useRef } from 'react'
import { useToast } from '../../../components/common/useToast'
import type { ChatFeedback, ChatMessage as ChatMessageModel } from '../types/workspace.types'
import ChatComposer from './ChatComposer'
import ChatEmptyState from './ChatEmptyState'
import ChatMessage from './ChatMessage'
import ThinkingIndicator from './ThinkingIndicator'
import styles from './ChatPanel.module.css'

type ChatPanelProps = {
  messages: ChatMessageModel[]
  thinking: boolean
  selectedCount: number
  onSend: (text: string) => boolean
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
  thinking,
  selectedCount,
  onSend,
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
  }, [messages.length, thinking])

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
        {messages.length === 0 && !thinking ? (
          <ChatEmptyState selectedCount={selectedCount} onSelectPrompt={onSend} />
        ) : (
          <div className={styles.thread}>
            {messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                canRegenerate={message.id === lastAssistantId && !thinking}
                onCopy={handleCopy}
                onRegenerate={(target) => onRegenerate(target.id)}
                onFeedback={(target, feedback) => onFeedback(target.id, feedback)}
                onSaveAsNote={(target) => onSaveAsNote(target.id)}
                onOpenCitation={onOpenCitation}
              />
            ))}
            {thinking && <ThinkingIndicator />}
            <div ref={endRef} />
          </div>
        )}
      </div>

      <div className={styles.composerWrap}>
        <ChatComposer
          selectedCount={selectedCount}
          busy={thinking}
          onSend={onSend}
          onAttachSource={onAttachSource}
          onOpenWebSearch={onOpenWebSearch}
          onOpenSources={onOpenSources}
        />
      </div>
    </div>
  )
}
