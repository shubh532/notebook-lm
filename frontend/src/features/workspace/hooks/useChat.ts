import { useCallback, useEffect, useRef, useState } from 'react'
import {
  clearMessages,
  createConversation,
  deleteConversation,
  fetchConversations,
  fetchMessages,
  renameConversation,
  sendMessage,
} from '../../../api/chat'
import type { ConversationDto, MessageDto } from '../../../api/chat'
import { ApiError } from '../../../api/errors'
import { useToast } from '../../../components/common/useToast'
import type { Notebook } from '../../notebooks/types'
import type { ChatMessage } from '../types/workspace.types'

const ASSISTANT_FAILURE_STATUSES = [429, 502, 503, 504]

export type ChatStatus = 'loading' | 'ready' | 'error'

function storageKey(notebookId: string): string {
  return `notebook-lm:active-conversation:${notebookId}`
}

function readActive(notebookId: string): string | null {
  try {
    return localStorage.getItem(storageKey(notebookId))
  } catch {
    return null
  }
}

function writeActive(notebookId: string, id: string | null): void {
  try {
    if (id) localStorage.setItem(storageKey(notebookId), id)
    else localStorage.removeItem(storageKey(notebookId))
  } catch {
    return
  }
}

function toChatMessage(dto: MessageDto): ChatMessage | null {
  if (dto.role === 'SYSTEM') return null
  return {
    id: dto.id,
    role: dto.role === 'USER' ? 'user' : 'assistant',
    content: dto.content,
    createdAt: dto.createdAt,
    citations: [],
    feedback: null,
  }
}

function toChatMessages(dtos: MessageDto[]): ChatMessage[] {
  return dtos.map(toChatMessage).filter((message): message is ChatMessage => message !== null)
}

export function useChat(notebook: Notebook) {
  const toast = useToast()
  const notebookId = notebook.id
  const [conversations, setConversations] = useState<ConversationDto[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [status, setStatus] = useState<ChatStatus>('loading')
  const [sending, setSending] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)
  const ticket = useRef(0)

  useEffect(() => {
    let cancelled = false
    ticket.current += 1

    async function load() {
      setStatus('loading')
      try {
        const list = await fetchConversations(notebookId)
        const remembered = readActive(notebookId)
        const initial = list.find((item) => item.id === remembered) ?? list[0] ?? null
        const loaded = initial ? toChatMessages((await fetchMessages(notebookId, initial.id)).content) : []
        if (cancelled) return
        setConversations(list)
        setActiveId(initial?.id ?? null)
        setMessages(loaded)
        setStatus('ready')
      } catch {
        if (!cancelled) setStatus('error')
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [notebookId, reloadKey])

  const reload = useCallback(() => setReloadKey((key) => key + 1), [])

  const activate = useCallback(
    async (id: string) => {
      const current = ++ticket.current
      setActiveId(id)
      writeActive(notebookId, id)
      setMessages([])
      setStatus('loading')
      try {
        const loaded = toChatMessages((await fetchMessages(notebookId, id)).content)
        if (current !== ticket.current) return
        setMessages(loaded)
        setStatus('ready')
      } catch {
        if (current === ticket.current) setStatus('error')
      }
    },
    [notebookId],
  )

  const startDraft = useCallback(() => {
    ticket.current += 1
    setActiveId(null)
    writeActive(notebookId, null)
    setMessages([])
    setStatus('ready')
  }, [notebookId])

  const select = useCallback(
    (id: string) => {
      if (id === activeId || sending) return
      void activate(id)
    },
    [activeId, sending, activate],
  )

  const newChat = useCallback(() => {
    if (sending || activeId === null) return
    if (status === 'ready' && messages.length === 0) return
    startDraft()
  }, [sending, activeId, status, messages.length, startDraft])

  const refreshConversations = useCallback(async () => {
    try {
      setConversations(await fetchConversations(notebookId))
    } catch {
      return
    }
  }, [notebookId])

  const send = useCallback(
    async (text: string): Promise<boolean> => {
      const trimmed = text.trim()
      if (!trimmed || sending || status !== 'ready') return false

      const pendingId = `pending-${Date.now()}`
      setSending(true)
      setMessages((current) => [
        ...current,
        {
          id: pendingId,
          role: 'user',
          content: trimmed,
          createdAt: new Date().toISOString(),
          citations: [],
          feedback: null,
        },
      ])

      let conversationId = activeId
      try {
        if (!conversationId) {
          const created = await createConversation(notebookId)
          conversationId = created.id
          setConversations((current) => [created, ...current])
          setActiveId(created.id)
          writeActive(notebookId, created.id)
        }
        const reply = toChatMessage(await sendMessage(notebookId, conversationId, trimmed))
        if (reply) setMessages((current) => [...current, reply])
        await refreshConversations()
        return true
      } catch (error) {
        const apiError = error instanceof ApiError ? error : null
        const saved = apiError?.status !== undefined && ASSISTANT_FAILURE_STATUSES.includes(apiError.status)
        if (saved && conversationId) {
          toast.error(`Your message was saved, but the assistant could not reply. ${apiError.message}`)
          try {
            setMessages(toChatMessages((await fetchMessages(notebookId, conversationId)).content))
          } catch {
            return true
          }
          await refreshConversations()
          return true
        }
        setMessages((current) => current.filter((message) => message.id !== pendingId))
        toast.error(error instanceof Error ? error.message : 'Could not send your message')
        return false
      } finally {
        setSending(false)
      }
    },
    [notebookId, activeId, sending, status, toast, refreshConversations],
  )

  const rename = useCallback(
    async (id: string, title: string) => {
      try {
        const updated = await renameConversation(notebookId, id, title)
        setConversations((current) => current.map((item) => (item.id === id ? updated : item)))
      } catch (error) {
        throw error instanceof Error ? error : new Error('Could not rename the conversation')
      }
    },
    [notebookId],
  )

  const remove = useCallback(
    async (id: string) => {
      try {
        await deleteConversation(notebookId, id)
      } catch (error) {
        throw error instanceof Error ? error : new Error('Could not delete the conversation')
      }
      const remaining = conversations.filter((item) => item.id !== id)
      setConversations(remaining)
      if (id !== activeId) return
      if (remaining[0]) await activate(remaining[0].id)
      else startDraft()
    },
    [notebookId, conversations, activeId, activate, startDraft],
  )

  const clear = useCallback(async () => {
    try {
      if (activeId) await clearMessages(notebookId, activeId)
      setMessages([])
    } catch (error) {
      throw error instanceof Error ? error : new Error('Could not clear the conversation')
    }
  }, [notebookId, activeId])

  const regenerate = useCallback((_messageId: string) => undefined, [])

  const setFeedback = useCallback((messageId: string, feedback: 'like' | 'dislike') => {
    setMessages((current) =>
      current.map((message) =>
        message.id === messageId
          ? { ...message, feedback: message.feedback === feedback ? null : feedback }
          : message,
      ),
    )
  }, [])

  return {
    conversations,
    activeId,
    messages,
    status,
    sending,
    reload,
    select,
    newChat,
    send,
    rename,
    remove,
    clear,
    regenerate,
    setFeedback,
  }
}
