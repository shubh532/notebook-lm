import { api } from './client'
import { ApiError, toApiError } from './errors'
import { ensureCsrf } from './auth'

export type NotebookDto = {
  id: string
  title: string
  description: string | null
  createdAt: string
  updatedAt: string
}

export type TrashedNotebookDto = NotebookDto & {
  deletedAt: string
  purgeAt: string
}

export type NotebookPayload = {
  title: string
  description: string
}

function toNotebookError(error: unknown): ApiError {
  const apiError = toApiError(error)
  const [firstFieldError] = Object.values(apiError.fieldErrors)
  if (firstFieldError) {
    return new ApiError(firstFieldError, apiError.status, apiError.fieldErrors)
  }
  return apiError
}

export async function fetchNotebooks(): Promise<NotebookDto[]> {
  try {
    const { data } = await api.get<NotebookDto[]>('/notebook')
    return data
  } catch (error) {
    throw toNotebookError(error)
  }
}

export async function createNotebook(payload: NotebookPayload): Promise<NotebookDto> {
  try {
    await ensureCsrf()
    const { data } = await api.post<NotebookDto>('/notebook', payload)
    return data
  } catch (error) {
    throw toNotebookError(error)
  }
}

export async function updateNotebook(id: string, payload: NotebookPayload): Promise<NotebookDto> {
  try {
    await ensureCsrf()
    const { data } = await api.put<NotebookDto>(`/notebook/${id}`, payload)
    return data
  } catch (error) {
    throw toNotebookError(error)
  }
}

export async function deleteNotebook(id: string): Promise<void> {
  try {
    await ensureCsrf()
    await api.delete(`/notebook/${id}`)
  } catch (error) {
    throw toNotebookError(error)
  }
}

export async function fetchTrash(): Promise<TrashedNotebookDto[]> {
  try {
    const { data } = await api.get<TrashedNotebookDto[]>('/notebook/trash')
    return data
  } catch (error) {
    throw toNotebookError(error)
  }
}

export async function restoreNotebook(id: string): Promise<NotebookDto> {
  try {
    await ensureCsrf()
    const { data } = await api.post<NotebookDto>(`/notebook/${id}/restore`)
    return data
  } catch (error) {
    throw toNotebookError(error)
  }
}

export async function deleteNotebookPermanently(id: string): Promise<void> {
  try {
    await ensureCsrf()
    await api.delete(`/notebook/${id}/permanent`)
  } catch (error) {
    throw toNotebookError(error)
  }
}
