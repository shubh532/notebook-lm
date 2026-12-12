import { useCallback, useEffect, useRef, useState } from 'react'
import type { Notebook } from '../../notebooks/types'
import { buildAiAnswer } from '../data/mockAiResponses'
import { loadSession, patchSession } from '../data/workspaceSession'
import type { ChatFeedback, ChatMessage, NotebookResource } from '../types/workspace.types'

const MIN_DELAY_MS = 900
const EXTRA_DELAY_MS = 600

const FAILURE_TEXT = 'Sorry, something went wrong while generating a response. Please try again.'

function createMessage(role: ChatMessage['role'], content: string, extra?: Partial<ChatMessage>): ChatMessage {
  return {
    id: crypto.randomUUID(),
    role,
    content,
    createdAt: new Date().toISOString(),
    citations: [],
    feedback: null,
    ...extra,
  }
}

export function useChat(notebook: Notebook, contextResources: NotebookResource[]) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadSession(notebook).messages)
  const [thinking, setThinking] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const variants = useRef(new Map<string, number>())

  useEffect(() => {
    patchSession(notebook.id, { messages })
  }, [notebook.id, messages])

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )

  const respond = useCallback(
    (question: string, variant: number, replaceId?: string) => {
      setThinking(true)
      const delay = MIN_DELAY_MS + Math.random() * EXTRA_DELAY_MS

      timer.current = setTimeout(() => {
        try {
          const answer = buildAiAnswer(question, contextResources, variant)
          const reply = createMessage('assistant', answer.content, {
            id: replaceId ?? crypto.randomUUID(),
            citations: answer.citations,
          })
          setMessages((current) =>
            replaceId
              ? current.map((message) => (message.id === replaceId ? reply : message))
              : [...current, reply],
          )
        } catch {
          setMessages((current) => [...current, createMessage('assistant', FAILURE_TEXT)])
        } finally {
          setThinking(false)
          timer.current = null
        }
      }, delay)
    },
    [contextResources],
  )

  const send = useCallback(
    (text: string): boolean => {
      const trimmed = text.trim()
      if (!trimmed || thinking) return false
      setMessages((current) => [...current, createMessage('user', trimmed)])
      respond(trimmed, 0)
      return true
    },
    [thinking, respond],
  )

  const regenerate = useCallback(
    (messageId: string) => {
      if (thinking) return
      const index = messages.findIndex((message) => message.id === messageId)
      const question = messages
        .slice(0, index)
        .reverse()
        .find((message) => message.role === 'user')?.content
      if (index === -1 || !question) return

      const next = (variants.current.get(messageId) ?? 0) + 1
      variants.current.set(messageId, next)
      respond(question, next, messageId)
    },
    [thinking, messages, respond],
  )

  const setFeedback = useCallback((messageId: string, feedback: ChatFeedback) => {
    setMessages((current) =>
      current.map((message) =>
        message.id === messageId
          ? { ...message, feedback: message.feedback === feedback ? null : feedback }
          : message,
      ),
    )
  }, [])

  const clear = useCallback(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
    variants.current.clear()
    setThinking(false)
    setMessages([])
  }, [])

  return { messages, thinking, send, regenerate, setFeedback, clear }
}
