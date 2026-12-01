import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { DataFreshnessIndicator } from '@/components/scanner/DataFreshnessIndicator'
import { EmptyState, ErrorState, LoadingState } from '@/components/scanner/StateViews'
import { MarketTable } from '@/features/markets/MarketTable'
import { MarketTableFilters } from '@/features/markets/MarketTableFilters'
import type { MarketListItemDto } from '@/types/scanner'

const sampleMarkets: MarketListItemDto[] = [
  {
    symbol: 'BTCUSDT',
    exchangeSymbol: 'BTC_USDT',
    provider: 'GateIo',
    marketType: 'USDTPerpetual',
    timeframe: '4H',
    initializationStatus: 'Initialized',
    monitoringStatus: 'Monitoring',
    trendDirection: 'Bullish',
    trendCondition: 'Mature',
    lastEvaluatedCandle: new Date().toISOString(),
    lastMarketDataUpdate: new Date().toISOString(),
    currentPrice: 95420.5,
    rank: 1,
    quoteVolume24h: 1200000000,
    upperSlope: 18.4,
    lowerSlope: 16.2,
    atr: 520.1,
    boundaryStatus: 'Within Channel',
    boundaryRetestCount: 2,
    lastError: null,
  },
]

describe('Scanner UI components', () => {
  it('renders MarketTable rows with real fields and handles sorting/pagination', () => {
    const onSort = vi.fn()
    const onPageChange = vi.fn()

    render(
      <MemoryRouter>
        <MarketTable
          items={sampleMarkets}
          page={1}
          pageSize={25}
          total={1}
          totalPages={1}
          sortBy="rank"
          sortDirection="asc"
          onSort={onSort}
          onPageChange={onPageChange}
        />
      </MemoryRouter>,
    )

    expect(screen.getByText('BTCUSDT')).toBeInTheDocument()
    expect(screen.getByText('Bullish')).toBeInTheDocument()
    expect(screen.getByText('Mature')).toBeInTheDocument()
    expect(screen.getByText('Within Channel')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Symbol/i }))
    expect(onSort).toHaveBeenCalledWith('symbol')
  })

  it('triggers search and filter callbacks in MarketTableFilters', () => {
    const onSearch = vi.fn()
    const onDirection = vi.fn()
    const onCondition = vi.fn()
    const onStatus = vi.fn()
    const onReset = vi.fn()

    render(
      <MarketTableFilters
        search=""
        direction=""
        condition=""
        status=""
        onSearchChange={onSearch}
        onDirectionChange={onDirection}
        onConditionChange={onCondition}
        onStatusChange={onStatus}
        onReset={onReset}
      />,
    )

    fireEvent.change(screen.getByLabelText('Search market symbol'), {
      target: { value: 'SOL' },
    })
    expect(onSearch).toHaveBeenCalledWith('SOL')

    fireEvent.change(screen.getByLabelText('Filter by trend direction'), {
      target: { value: 'Bearish' },
    })
    expect(onDirection).toHaveBeenCalledWith('Bearish')
  })

  it('renders loading, empty, error, and stale-data states clearly', () => {
    const onRetry = vi.fn()
    const staleTimestamp = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()

    render(
      <div>
        <LoadingState rows={3} />
        <EmptyState title="No markets" description="Waiting for discovery" />
        <ErrorState message="Backend offline" onRetry={onRetry} />
        <DataFreshnessIndicator timestamp={staleTimestamp} />
      </div>,
    )

    expect(screen.getByText('No markets')).toBeInTheDocument()
    expect(screen.getByText('Backend offline')).toBeInTheDocument()
    expect(screen.getByText('Stale')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Retry/i }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})
