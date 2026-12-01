import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  if (value === 0) return '0'
  const abs = Math.abs(value)
  if (abs >= 1000) {
    return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }
  if (abs >= 1) {
    return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })
  }
  if (abs >= 0.01) {
    return value.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 6 })
  }
  return value.toLocaleString('en-US', { minimumFractionDigits: 6, maximumFractionDigits: 8 })
}

export function formatSlope(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  const abs = Math.abs(value)
  const digits = abs >= 1 ? 3 : abs >= 0.01 ? 5 : 7
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(digits)}`
}

export function formatCompactCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(2)}B`
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`
  return `$${value.toFixed(0)}`
}

export function formatTimestamp(value: string | null | undefined): string {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

export function formatUtcCandleTime(value: string | null | undefined): string {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return `${d.toISOString().slice(0, 16).replace('T', ' ')} UTC`
}

export function formatRelativeTime(value: string | null | undefined, nowMs: number = Date.now()): string {
  if (!value) return 'Never'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  const diffSec = Math.floor((nowMs - d.getTime()) / 1000)
  if (diffSec < 0) return 'just now'
  if (diffSec < 60) return `${diffSec}s ago`
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 48) return `${diffHr}h ${diffMin % 60}m ago`
  const diffDays = Math.floor(diffHr / 24)
  return `${diffDays}d ${diffHr % 24}h ago`
}

export function formatDotNetTimeSpan(value: string | null | undefined): string {
  if (!value) return '—'
  // Formats like "1.02:03:04.1234567" or "02:03:04.1234567" or "02:03:04"
  const match = value.match(/^(?:(\d+)\.)?(\d{2}):(\d{2}):(\d{2})/)
  if (!match) return value
  const days = Number(match[1] ?? 0)
  const hours = Number(match[2])
  const minutes = Number(match[3])
  const seconds = Number(match[4])

  const parts: string[] = []
  if (days > 0) parts.push(`${days}d`)
  if (hours > 0 || days > 0) parts.push(`${hours}h`)
  if (minutes > 0 || hours > 0 || days > 0) parts.push(`${minutes}m`)
  if (days === 0 && hours === 0) parts.push(`${seconds}s`)
  return parts.join(' ')
}

export type FreshnessLevel = 'fresh' | 'aging' | 'stale' | 'unknown'

/**
 * Evaluates data freshness for a 4H scanner:
 * - For market data updates / SignalR: fresh <= 10m, aging <= 30m, stale > 30m
 * - For closed 4H candles: fresh <= 5h, aging <= 9h, stale > 9h
 */
export function evaluateFreshness(
  timestamp: string | null | undefined,
  mode: 'realtime' | 'candle' = 'realtime',
  nowMs: number = Date.now(),
): FreshnessLevel {
  if (!timestamp) return 'unknown'
  const ms = new Date(timestamp).getTime()
  if (Number.isNaN(ms)) return 'unknown'
  const ageMinutes = (nowMs - ms) / 60_000

  if (mode === 'candle') {
    if (ageMinutes <= 5 * 60) return 'fresh'
    if (ageMinutes <= 9 * 60) return 'aging'
    return 'stale'
  }

  if (ageMinutes <= 10) return 'fresh'
  if (ageMinutes <= 30) return 'aging'
  return 'stale'
}

export function formatConditionLabel(condition: string | null | undefined): string {
  if (!condition) return '—'
  switch (condition) {
    case 'NoValidTrend':
      return 'No Valid Trend'
    case 'PotentialReversal':
      return 'Potential Reversal'
    default:
      return condition
  }
}
