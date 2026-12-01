import { describe, expect, it } from 'vitest'
import {
  applyTrendEventToMarketsPage,
  isValidScannerEvent,
  mergeDeduplicatedEvents,
} from '@/realtime/event-utils'
import type { MarketListItemDto, PagedResponse, ScannerEventDto } from '@/types/scanner'

describe('SignalR event utilities', () => {
  it('validates event shape strictly', () => {
    expect(isValidScannerEvent(null)).toBe(false)
    expect(isValidScannerEvent({ id: '', eventType: 'TrendUpdated' })).toBe(false)
    expect(
      isValidScannerEvent({
        id: 'evt-1',
        eventType: 'TrendUpdated',
        category: 'TrendDetection',
        symbol: 'BTCUSDT',
        provider: 'GateIo',
        timeframe: '4H',
        timestamp: '2026-12-01T12:00:00Z',
        severity: 'Information',
        description: 'Trend updated for BTCUSDT',
        details: null,
      }),
    ).toBe(true)
  })

  it('deduplicates events by id and sorts newest first', () => {
    const older: ScannerEventDto = {
      id: 'a1',
      eventType: 'MarketInitialized',
      category: 'MarketInitialization',
      symbol: 'ETHUSDT',
      provider: 'GateIo',
      timeframe: '4H',
      timestamp: '2026-12-01T08:00:00Z',
      severity: 'Information',
      description: 'Initialized ETHUSDT',
      details: null,
    }
    const newer: ScannerEventDto = {
      id: 'b2',
      eventType: 'TrendEstablished',
      category: 'TrendDetection',
      symbol: 'BTCUSDT',
      provider: 'GateIo',
      timeframe: '4H',
      timestamp: '2026-12-01T12:00:00Z',
      severity: 'Information',
      description: 'Established BTCUSDT',
      details: null,
    }

    const merged = mergeDeduplicatedEvents([newer, older], [older])
    expect(merged).toHaveLength(2)
    expect(merged[0].id).toBe('b2')
    expect(merged[1].id).toBe('a1')
  })

  it('reconciles a TrendUpdated event into matching market row without mutating others', () => {
    const initialPage: PagedResponse<MarketListItemDto> = {
      page: 1,
      pageSize: 25,
      total: 2,
      totalPages: 1,
      items: [
        {
          symbol: 'BTCUSDT',
          exchangeSymbol: 'BTC_USDT',
          provider: 'GateIo',
          marketType: 'USDTPerpetual',
          timeframe: '4H',
          initializationStatus: 'Initialized',
          monitoringStatus: 'Monitoring',
          trendDirection: 'Neutral',
          trendCondition: 'NoValidTrend',
          lastEvaluatedCandle: '2026-12-01T08:00:00Z',
          lastMarketDataUpdate: '2026-12-01T08:00:00Z',
          currentPrice: 95000,
          rank: 1,
          quoteVolume24h: 1000000000,
          upperSlope: 10,
          lowerSlope: 9,
          atr: 450,
          boundaryStatus: 'No Active Channel',
          boundaryRetestCount: 0,
          lastError: null,
        },
        {
          symbol: 'ETHUSDT',
          exchangeSymbol: 'ETH_USDT',
          provider: 'GateIo',
          marketType: 'USDTPerpetual',
          timeframe: '4H',
          initializationStatus: 'Initialized',
          monitoringStatus: 'Monitoring',
          trendDirection: 'Bearish',
          trendCondition: 'Developing',
          lastEvaluatedCandle: '2026-12-01T08:00:00Z',
          lastMarketDataUpdate: '2026-12-01T08:00:00Z',
          currentPrice: 3200,
          rank: 2,
          quoteVolume24h: 500000000,
          upperSlope: -5,
          lowerSlope: -4,
          atr: 45,
          boundaryStatus: 'Within Channel',
          boundaryRetestCount: 0,
          lastError: null,
        },
      ],
    }

    const evt: ScannerEventDto = {
      id: 'evt-btc',
      eventType: 'TrendEstablished',
      category: 'TrendDetection',
      symbol: 'BTCUSDT',
      provider: 'GateIo',
      timeframe: '4H',
      timestamp: '2026-12-01T12:00:00Z',
      severity: 'Information',
      description: 'Trend established for BTCUSDT: Bullish/Developing',
      details: {
        newDirection: 'Bullish',
        newCondition: 'Developing',
        upperSlope: 25.5,
        lowerSlope: 22.1,
        atr: 460,
        boundaryRetestCount: 1,
      },
    }

    const updated = applyTrendEventToMarketsPage(initialPage, evt)
    expect(updated?.items[0].trendDirection).toBe('Bullish')
    expect(updated?.items[0].trendCondition).toBe('Developing')
    expect(updated?.items[0].upperSlope).toBe(25.5)
    expect(updated?.items[0].boundaryRetestCount).toBe(1)
    expect(updated?.items[1]).toBe(initialPage.items[1])
  })
})
