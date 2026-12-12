import type { ResourceType } from '../types/workspace.types'

export type ParsedWebsite = {
  url: string
  type: ResourceType
  title: string
  host: string
}

const YOUTUBE_HOSTS = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be']

export function isSafeHttpUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value)
    return protocol === 'https:' || protocol === 'http:'
  } catch {
    return false
  }
}

export function normalizeUrl(value: string): string {
  try {
    const parsed = new URL(value)
    const path = parsed.pathname.replace(/\/+$/, '')
    return `${parsed.protocol}//${parsed.host.toLowerCase()}${path}${parsed.search}`
  } catch {
    return value.trim().toLowerCase()
  }
}

export function parseWebsiteUrl(input: string): ParsedWebsite | null {
  const trimmed = input.trim()
  if (!trimmed) return null

  const candidate = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
  try {
    const parsed = new URL(candidate)
    if (!isSafeHttpUrl(candidate) || !parsed.hostname.includes('.')) return null

    const type: ResourceType = YOUTUBE_HOSTS.includes(parsed.hostname) ? 'YOUTUBE' : 'WEBSITE'
    const host = parsed.hostname.replace(/^www\./, '')
    const lastSegment = parsed.pathname.split('/').filter(Boolean).pop()
    const title = lastSegment ? `${host} / ${decodeURIComponent(lastSegment)}` : host

    return { url: parsed.toString(), type, title, host }
  } catch {
    return null
  }
}
