function plural(count: number, unit: string): string {
  return `${count} ${unit}${count === 1 ? '' : 's'} ago`
}

export function formatRelativeTime(iso: string, now: number = Date.now()): string {
  const diffMs = Math.max(0, now - new Date(iso).getTime())
  const minutes = Math.floor(diffMs / 60_000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return plural(minutes, 'minute')

  const hours = Math.floor(minutes / 60)
  if (hours < 24) return plural(hours, 'hour')

  const days = Math.floor(hours / 24)
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`

  const weeks = Math.floor(days / 7)
  if (weeks < 5) return plural(weeks, 'week')

  const months = Math.floor(days / 30)
  if (months < 12) return plural(months, 'month')

  return plural(Math.floor(days / 365), 'year')
}

export function getGreeting(date: Date = new Date()): string {
  const hour = date.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export function formatTimeLeft(iso: string, now: number = Date.now()): string {
  const msLeft = new Date(iso).getTime() - now
  if (msLeft <= 0) return 'Deleting soon'

  const days = Math.ceil(msLeft / 86_400_000)
  return `${days} ${days === 1 ? 'day' : 'days'} left`
}
