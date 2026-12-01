import { describe, expect, it } from 'vitest'
import {
  evaluateFreshness,
  formatConditionLabel,
  formatDotNetTimeSpan,
  formatPrice,
} from '@/lib/utils'

describe('formatting and freshness utilities', () => {
  it('evaluates realtime and candle freshness thresholds accurately', () => {
    const now = new Date('2026-12-01T12:00:00Z').getTime()
    expect(evaluateFreshness('2026-12-01T11:55:00Z', 'realtime', now)).toBe('fresh')
    expect(evaluateFreshness('2026-12-01T11:40:00Z', 'realtime', now)).toBe('aging')
    expect(evaluateFreshness('2026-12-01T11:10:00Z', 'realtime', now)).toBe('stale')
    expect(evaluateFreshness(null, 'realtime', now)).toBe('unknown')

    expect(evaluateFreshness('2026-12-01T08:00:00Z', 'candle', now)).toBe('fresh')
    expect(evaluateFreshness('2026-12-01T01:00:00Z', 'candle', now)).toBe('stale')
  })

  it('parses .NET TimeSpan strings', () => {
    expect(formatDotNetTimeSpan('1.04:15:09.1234567')).toBe('1d 4h 15m')
    expect(formatDotNetTimeSpan('00:05:42')).toBe('5m 42s')
    expect(formatDotNetTimeSpan(null)).toBe('—')
  })

  it('formats prices and domain condition labels without fabricating missing data', () => {
    expect(formatPrice(null)).toBe('—')
    expect(formatPrice(95123.45)).toBe('95,123.45')
    expect(formatConditionLabel('NoValidTrend')).toBe('No Valid Trend')
    expect(formatConditionLabel('PotentialReversal')).toBe('Potential Reversal')
  })
})
