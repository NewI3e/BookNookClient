"use client"

import * as React from "react"

import { authClient } from "@/lib/auth-client"

export interface AuthUser {
  id: string
  name: string
  email: string
  photoUrl?: string
}

export interface AuthSession {
  token: string
  user: AuthUser
}

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

const STORAGE_KEY = "booknook_auth_session"
const listeners = new Set<() => void>()

let cachedRaw: string | null = null
let cachedSession: AuthSession | null = null

function notify() {
  listeners.forEach((listener) => listener())
}

function getSnapshot(): AuthSession | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw !== cachedRaw) {
      cachedRaw = raw
      cachedSession = raw ? (JSON.parse(raw) as AuthSession) : null
    }
    return cachedSession
  } catch {
    return null
  }
}

function getServerSnapshot(): AuthSession | null {
  return null
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      listener()
    }
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

export function setAuthSession(session: AuthSession) {
  if (typeof window === "undefined") return
  const raw = JSON.stringify(session)
  cachedRaw = raw
  cachedSession = session
  window.localStorage.setItem(STORAGE_KEY, raw)
  notify()
}

export function clearAuthSession() {
  if (typeof window === "undefined") return
  cachedRaw = null
  cachedSession = null
  window.localStorage.removeItem(STORAGE_KEY)
  notify()
}

export function getSafeRedirectPath(
  raw: string | null | undefined,
  fallback = "/"
): string {
  if (!raw) return fallback
  const trimmed = raw.trim()
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback
  }
  return trimmed
}

export function getLoginUrl(redirectPath?: string | null): string {
  const safePath = getSafeRedirectPath(redirectPath, "")
  if (!safePath || safePath === "/login" || safePath === "/register") {
    return "/login"
  }
  return `/login?redirect=${encodeURIComponent(safePath)}`
}

export function useAuth() {
  const session = React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  )
  const { data: betterAuthSession } = authClient.useSession()
  const syncedEmailRef = React.useRef<string | null>(null)

  // Fetch BetterAuth JWT when BetterAuth session is active
  React.useEffect(() => {
    const betterUser = betterAuthSession?.user
    if (!betterUser?.email) {
      syncedEmailRef.current = null
      return
    }

    if (
      session?.token &&
      session.user.email.toLowerCase() === betterUser.email.toLowerCase()
    ) {
      return
    }

    if (syncedEmailRef.current === betterUser.email) {
      return
    }
    syncedEmailRef.current = betterUser.email

    authClient
      .token()
      .then((res) => {
        const jwtToken = res?.data?.token
        if (jwtToken) {
          setAuthSession({
            token: jwtToken,
            user: {
              id: betterUser.id,
              name: betterUser.name,
              email: betterUser.email,
              photoUrl: betterUser.image ?? "",
            },
          })
        }
      })
      .catch(() => {
        syncedEmailRef.current = null
      })
  }, [betterAuthSession, session])

  const activeUser: AuthUser | null =
    session?.user ??
    (betterAuthSession?.user
      ? {
          id: betterAuthSession.user.id,
          name: betterAuthSession.user.name,
          email: betterAuthSession.user.email,
          photoUrl: betterAuthSession.user.image ?? "",
        }
      : null)

  const logout = React.useCallback(async () => {
    clearAuthSession()
    try {
      await authClient.signOut()
    } catch {
      // Ignore if no BetterAuth session was active
    }
  }, [])

  return {
    user: activeUser,
    token: session?.token ?? null,
    isLoggedIn: Boolean(activeUser),
    logout,
  }
}
