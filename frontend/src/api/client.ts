import axios from 'axios'
import type { AxiosError, InternalAxiosRequestConfig } from 'axios'

const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1'

export const api = axios.create({
  baseURL,
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  headers: { 'Content-Type': 'application/json' },
})

const AUTH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout', '/auth/csrf']

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean }

let onUnauthorized: (() => void) | null = null

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler
}

// Concurrent 401s must share one refresh: a second rotation would look like token reuse.
let refreshPromise: Promise<void> | null = null

function refreshSession(): Promise<void> {
  refreshPromise ??= (async () => {
    try {
      await api.post('/auth/refresh')
    } finally {
      refreshPromise = null
    }
  })()
  return refreshPromise
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined
    const isAuthCall = AUTH_PATHS.some((path) => config?.url?.startsWith(path))

    if (error.response?.status !== 401 || !config || config._retried || isAuthCall) {
      throw error
    }

    config._retried = true
    try {
      await refreshSession()
    } catch {
      onUnauthorized?.()
      throw error
    }
    return api.request(config)
  },
)
