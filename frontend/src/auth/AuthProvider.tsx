import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import * as authApi from '../api/auth'
import type { LoginPayload, RegisterPayload, User } from '../api/auth'
import { setUnauthorizedHandler } from '../api/client'
import { AuthContext } from './AuthContext'
import type { AuthContextValue, AuthStatus } from './AuthContext'

export default function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<AuthStatus>('loading')

  const applyUser = useCallback((next: User | null) => {
    setUser(next)
    setStatus(next ? 'authenticated' : 'anonymous')
  }, [])

  useEffect(() => {
    let cancelled = false

    async function restoreSession() {
      try {
        await authApi.ensureCsrf()
        const me = await authApi.fetchCurrentUser()
        if (!cancelled) applyUser(me)
      } catch {
        if (!cancelled) applyUser(null)
      }
    }

    restoreSession()
    return () => {
      cancelled = true
    }
  }, [applyUser])

  useEffect(() => {
    setUnauthorizedHandler(() => applyUser(null))
    return () => setUnauthorizedHandler(null)
  }, [applyUser])

  const login = useCallback(
    async (payload: LoginPayload) => applyUser(await authApi.login(payload)),
    [applyUser],
  )

  const register = useCallback(
    async (payload: RegisterPayload) => applyUser(await authApi.register(payload)),
    [applyUser],
  )

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      // Local state is cleared below even if the server could not be reached.
    } finally {
      applyUser(null)
      try {
        await authApi.ensureCsrf(true)
      } catch {
        // A missing CSRF cookie is re-fetched lazily by the next mutating call.
      }
    }
  }, [applyUser])

  const value = useMemo<AuthContextValue>(
    () => ({ user, status, login, register, logout }),
    [user, status, login, register, logout],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
