import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { ErrorState, LoadingState } from '@/components/scanner/StateViews'
import {
  useMarketBoundaries,
  useMarketCandles,
  useMarketDetail,
  useMarketTrendHistory,
} from '@/hooks/useScannerQueries'
import { useScannerRealtime } from '@/realtime/realtime-context'
import { CandlestickChart } from './CandlestickChart'
import { MarketDetailsHeader } from './MarketDetailsHeader'
import { TrendHistoryPanel } from './TrendHistoryPanel'
import { TrendMetricsPanel } from './TrendMetricsPanel'

export function MarketDetailPage() {
  const { symbol = '' } = useParams<{ symbol: string }>()
  const decodedSymbol = decodeURIComponent(symbol).toUpperCase()
  const { subscribeToMarket, unsubscribeFromMarket, connectionState } = useScannerRealtime()

  const detailQuery = useMarketDetail(decodedSymbol)
  const timeframe = detailQuery.data?.timeframe ?? '4H'
  const candlesQuery = useMarketCandles(decodedSymbol, timeframe, 150)
  const boundariesQuery = useMarketBoundaries(decodedSymbol, timeframe, 150)
  const historyQuery = useMarketTrendHistory(decodedSymbol)

  useEffect(() => {
    if (!decodedSymbol || connectionState !== 'connected') return
    void subscribeToMarket(decodedSymbol)
    return () => {
      void unsubscribeFromMarket(decodedSymbol)
    }
  }, [decodedSymbol, connectionState, subscribeToMarket, unsubscribeFromMarket])

  if (detailQuery.isLoading) {
    return <LoadingState rows={10} />
  }

  if (detailQuery.error || !detailQuery.data) {
    return (
      <ErrorState
        title={`Market ${decodedSymbol} unavailable`}
        message={
          detailQuery.error instanceof Error
            ? detailQuery.error.message
            : 'Market details could not be loaded.'
        }
        onRetry={() => void detailQuery.refetch()}
      />
    )
  }

  const market = detailQuery.data

  return (
    <div className="space-y-6">
      <MarketDetailsHeader market={market} />

      <CandlestickChart
        symbol={market.symbol}
        timeframe={market.timeframe}
        candles={candlesQuery.data ?? []}
        boundaries={boundariesQuery.data ?? []}
        isLoading={candlesQuery.isLoading || boundariesQuery.isLoading}
        error={candlesQuery.error instanceof Error ? candlesQuery.error : null}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <TrendMetricsPanel market={market} />
        <TrendHistoryPanel history={historyQuery.data ?? []} />
      </div>
    </div>
  )
}
