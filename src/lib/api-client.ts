import { env } from './env'
import type {
  CandleDto,
  EventsQueryParams,
  HealthDto,
  MarketDetailDto,
  MarketListItemDto,
  MarketOverviewDto,
  MarketsQueryParams,
  PagedResponse,
  RegressionBoundaryPointDto,
  ScannerEventDto,
  ScannerSettingsDto,
  ScannerStatusDto,
  TrendHistoryItemDto,
} from '@/types/scanner'

export class ApiError extends Error {
  status: number
  detail?: string

  constructor(message: string, status: number, detail?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.detail = detail
  }
}

function buildQueryString(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      search.set(key, String(value))
    }
  }
  const qs = search.toString()
  return qs ? `?${qs}` : ''
}

async function fetchJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const url = `${env.apiBaseUrl}${path}`
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    signal,
  })

  if (!response.ok) {
    let detail: string | undefined
    try {
      const body = (await response.json()) as { error?: string; message?: string }
      detail = body.error ?? body.message
    } catch {
      detail = response.statusText
    }
    throw new ApiError(
      detail || `Request failed with status ${response.status}`,
      response.status,
      detail,
    )
  }

  return (await response.json()) as T
}

export const scannerApi = {
  getOverview(signal?: AbortSignal): Promise<MarketOverviewDto> {
    return fetchJson<MarketOverviewDto>('/api/v1/dashboard/overview', signal)
  },

  getMarkets(
    params: MarketsQueryParams = {},
    signal?: AbortSignal,
  ): Promise<PagedResponse<MarketListItemDto>> {
    const qs = buildQueryString({
      page: params.page,
      pageSize: params.pageSize,
      search: params.search,
      direction: params.direction,
      condition: params.condition,
      status: params.status,
      sortBy: params.sortBy,
      sortDirection: params.sortDirection,
    })
    return fetchJson<PagedResponse<MarketListItemDto>>(`/api/v1/markets${qs}`, signal)
  },

  getMarketDetail(symbol: string, signal?: AbortSignal): Promise<MarketDetailDto> {
    return fetchJson<MarketDetailDto>(`/api/v1/markets/${encodeURIComponent(symbol)}`, signal)
  },

  getCandles(
    symbol: string,
    options: { timeframe?: string; limit?: number } = {},
    signal?: AbortSignal,
  ): Promise<CandleDto[]> {
    const qs = buildQueryString({
      timeframe: options.timeframe ?? '4H',
      limit: options.limit ?? 150,
    })
    return fetchJson<CandleDto[]>(`/api/v1/markets/${encodeURIComponent(symbol)}/candles${qs}`, signal)
  },

  getBoundaries(
    symbol: string,
    options: { timeframe?: string; limit?: number } = {},
    signal?: AbortSignal,
  ): Promise<RegressionBoundaryPointDto[]> {
    const qs = buildQueryString({
      timeframe: options.timeframe ?? '4H',
      limit: options.limit ?? 150,
    })
    return fetchJson<RegressionBoundaryPointDto[]>(
      `/api/v1/markets/${encodeURIComponent(symbol)}/boundaries${qs}`,
      signal,
    )
  },

  getTrendHistory(symbol: string, signal?: AbortSignal): Promise<TrendHistoryItemDto[]> {
    return fetchJson<TrendHistoryItemDto[]>(
      `/api/v1/markets/${encodeURIComponent(symbol)}/trends`,
      signal,
    )
  },

  getEvents(
    params: EventsQueryParams = {},
    signal?: AbortSignal,
  ): Promise<PagedResponse<ScannerEventDto>> {
    const qs = buildQueryString({
      page: params.page,
      pageSize: params.pageSize,
      eventType: params.eventType,
      category: params.category,
      symbol: params.symbol,
      severity: params.severity,
      startDate: params.startDate,
      endDate: params.endDate,
    })
    return fetchJson<PagedResponse<ScannerEventDto>>(`/api/v1/events${qs}`, signal)
  },

  getScannerStatus(signal?: AbortSignal): Promise<ScannerStatusDto> {
    return fetchJson<ScannerStatusDto>('/api/v1/scanner/status', signal)
  },

  getScannerSettings(signal?: AbortSignal): Promise<ScannerSettingsDto> {
    return fetchJson<ScannerSettingsDto>('/api/v1/scanner/settings', signal)
  },

  getHealth(signal?: AbortSignal): Promise<HealthDto> {
    return fetchJson<HealthDto>('/health', signal)
  },
}
