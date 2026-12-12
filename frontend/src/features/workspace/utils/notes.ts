import type { ChatMessage, NoteDraft } from '../types/workspace.types'

const TITLE_MAX = 80

export function draftFromMessage(messages: ChatMessage[], messageId: string): NoteDraft {
  const index = messages.findIndex((message) => message.id === messageId)
  const message = messages[index]
  if (!message) return { title: '', content: '' }

  const question = messages
    .slice(0, index)
    .reverse()
    .find((candidate) => candidate.role === 'user')?.content

  const rawTitle = (question ?? 'AI response').replace(/[?.!\s]+$/, '').trim()
  const title = rawTitle.length > TITLE_MAX ? `${rawTitle.slice(0, TITLE_MAX - 1)}…` : rawTitle

  const references = message.citations
    .map((citation, i) => `[${i + 1}] ${citation.title}${citation.page ? ` — Page ${citation.page}` : ''}`)
    .join('\n')

  const content = references ? `${message.content}\n\nSources:\n${references}` : message.content
  return { title, content }
}
