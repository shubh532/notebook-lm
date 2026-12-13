import { api } from './client'
import { ApiError, toApiError } from './errors'
import { ensureCsrf } from './auth'

export type ConversationDto = {
  id: string
  notebookId: string
  title: string
  createdAt: string
  updatedAt: string
}

export type MessageDto = {
  id: string
  conversationId: string
  role: 'USER' | 'ASSISTANT' | 'SYSTEM'
  content: string
  createdAt: string
}

function toChatError(error: unknown): ApiError {
  const apiError = toApiError(error)
  const [firstFieldError] = Object.values(apiError.fieldErrors)
  if (firstFieldError) {
    return new ApiError(firstFieldError, apiError.status, apiError.fieldErrors)
  }
  return apiError
}

function base(notebookId: string): string {
  return `/notebook/${notebookId}/conversations`
}

export async function fetchConversations(notebookId: string): Promise<ConversationDto[]> {
  try {
    const { data } = await api.get<ConversationDto[]>(base(notebookId))
    return data
  } catch (error) {
    throw toChatError(error)
  }
}

export async function createConversation(notebookId: string): Promise<ConversationDto> {
  try {
    await ensureCsrf()
    const { data } = await api.post<ConversationDto>(base(notebookId), {})
    return data
  } catch (error) {
    throw toChatError(error)
  }
}

export async function fetchMessages(notebookId: string, conversationId: string): Promise<MessageDto[]> {
  try {
    const { data } = await api.get<MessageDto[]>(`${base(notebookId)}/${conversationId}/messages`)
    return data
  } catch (error) {
    throw toChatError(error)
  }
}

export async function sendMessage(
  notebookId: string,
  conversationId: string,
  content: string,
): Promise<MessageDto> {
  try {
    await ensureCsrf()
    const { data } = await api.post<MessageDto>(`${base(notebookId)}/${conversationId}/messages`, { content })
    return data
  } catch (error) {
    throw toChatError(error)
  }
}

export async function clearMessages(notebookId: string, conversationId: string): Promise<void> {
  try {
    await ensureCsrf()
    await api.delete(`${base(notebookId)}/${conversationId}/messages`)
  } catch (error) {
    throw toChatError(error)
  }
}

export async function renameConversation(
  notebookId: string,
  conversationId: string,
  title: string,
): Promise<ConversationDto> {
  try {
    await ensureCsrf()
    const { data } = await api.patch<ConversationDto>(`${base(notebookId)}/${conversationId}`, { title })
    return data
  } catch (error) {
    throw toChatError(error)
  }
}

export async function deleteConversation(notebookId: string, conversationId: string): Promise<void> {
  try {
    await ensureCsrf()
    await api.delete(`${base(notebookId)}/${conversationId}`)
  } catch (error) {
    throw toChatError(error)
  }
}
