import { api } from './client'
import { toApiError } from './errors'

export type User = {
  id: string
  firstName: string
  lastName: string
  email: string
  createdAt: string
  updatedAt: string
}

export type RegisterPayload = {
  firstName: string
  lastName: string
  email: string
  password: string
}

export type LoginPayload = {
  email: string
  password: string
}

function hasCsrfCookie(): boolean {
  return document.cookie.split('; ').some((c) => c.startsWith('XSRF-TOKEN='))
}

export async function ensureCsrf(force = false): Promise<void> {
  if (!force && hasCsrfCookie()) return
  try {
    await api.get('/auth/csrf')
  } catch (error) {
    throw toApiError(error)
  }
}

export async function register(payload: RegisterPayload): Promise<User> {
  try {
    await ensureCsrf()
    const { data } = await api.post<User>('/auth/register', payload)
    return data
  } catch (error) {
    throw toApiError(error)
  }
}

export async function login(payload: LoginPayload): Promise<User> {
  try {
    await ensureCsrf()
    const { data } = await api.post<User>('/auth/login', payload)
    return data
  } catch (error) {
    throw toApiError(error)
  }
}

export async function logout(): Promise<void> {
  try {
    await ensureCsrf()
    await api.post('/auth/logout')
  } catch (error) {
    throw toApiError(error)
  }
}

export async function fetchCurrentUser(): Promise<User> {
  try {
    const { data } = await api.get<User>('/auth/me')
    return data
  } catch (error) {
    throw toApiError(error)
  }
}
