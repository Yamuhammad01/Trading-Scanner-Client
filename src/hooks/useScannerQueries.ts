import { useQuery } from '@tanstack/react-query'
import { scannerApi } from '@/lib/api-client'
import { useScannerRealtime } from '@/realtime/realtime-context'
import type { EventsQueryParams, MarketsQueryParams } from '@/types/scanner'

function useFallbackPollInterval(): number | false {
  const { connectionState } = useScannerRealtime()
  return connectionState === 'connected' ? false : 30_000
}

export function useDashboardOverview() {
  const refetchInterval = useFallbackPollInterval()
  return useQuery({
    queryKey: ['overview'],
    queryFn: ({ signal }) => scannerApi.getOverview(signal),
    refetchInterval,
    staleTime: 15_000,
  })
}

export function useMarkets(params: MarketsQueryParams) {
  const refetchInterval = useFallbackPollInterval()
  return useQuery({
    queryKey: ['markets', params],
    queryFn: ({ signal }) => scannerApi.getMarkets(params, signal),
    refetchInterval,
    staleTime: 10_000,
  })
}

export function useMarketDetail(symbol: string) {
  const refetchInterval = useFallbackPollInterval()
  return useQuery({
    queryKey: ['market', symbol],
    queryFn: ({ signal }) => scannerApi.getMarketDetail(symbol, signal),
    enabled: Boolean(symbol),
    refetchInterval,
    staleTime: 10_000,
  })
}

export function useMarketCandles(symbol: string, timeframe = '4H', limit = 150) {
  return useQuery({
    queryKey: ['market', symbol, 'candles', timeframe, limit],
    queryFn: ({ signal }) => scannerApi.getCandles(symbol, { timeframe, limit }, signal),
    enabled: Boolean(symbol),
    staleTime: 60_000,
  })
}

export function useMarketBoundaries(symbol: string, timeframe = '4H', limit = 150) {
  return useQuery({
    queryKey: ['market', symbol, 'boundaries', timeframe, limit],
    queryFn: ({ signal }) => scannerApi.getBoundaries(symbol, { timeframe, limit }, signal),
    enabled: Boolean(symbol),
    staleTime: 60_000,
  })
}

export function useMarketTrendHistory(symbol: string) {
  return useQuery({
    queryKey: ['market', symbol, 'trends'],
    queryFn: ({ signal }) => scannerApi.getTrendHistory(symbol, signal),
    enabled: Boolean(symbol),
    staleTime: 15_000,
  })
}

export function useScannerEvents(params: EventsQueryParams) {
  const refetchInterval = useFallbackPollInterval()
  return useQuery({
    queryKey: ['events', params],
    queryFn: ({ signal }) => scannerApi.getEvents(params, signal),
    refetchInterval,
    staleTime: 10_000,
  })
}

export function useScannerStatus() {
  const { connectionState } = useScannerRealtime()
  return useQuery({
    queryKey: ['scanner', 'status'],
    queryFn: ({ signal }) => scannerApi.getScannerStatus(signal),
    refetchInterval: connectionState === 'connected' ? 60_000 : 15_000,
    staleTime: 15_000,
  })
}

export function useScannerSettings() {
  return useQuery({
    queryKey: ['scanner', 'settings'],
    queryFn: ({ signal }) => scannerApi.getScannerSettings(signal),
    staleTime: 5 * 60_000,
  })
}

export function useHealthStatus() {
  return useQuery({
    queryKey: ['health'],
    queryFn: ({ signal }) => scannerApi.getHealth(signal),
    refetchInterval: 30_000,
    staleTime: 15_000,
  })
}
