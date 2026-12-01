export type TrendDirection = 'Bullish' | 'Bearish' | 'Neutral'

export type TrendCondition =
  | 'NoValidTrend'
  | 'Developing'
  | 'Established'
  | 'Mature'
  | 'Accelerating'
  | 'PotentialReversal'

export type InitializationStatus = 'Discovered' | 'Initializing' | 'Initialized' | 'Failed' | 'Unavailable'
export type MonitoringStatus = 'Monitoring' | 'NotMonitoring' | 'Failed'

export interface MarketOverviewDto {
  totalDiscoveredMarkets: number
  totalInitializedMarkets: number
  totalActivelyMonitoredMarkets: number
  bullishMarketCount: number
  bearishMarketCount: number
  neutralMarketCount: number
  developingTrendCount: number
  establishedTrendCount: number
  acceleratingTrendCount: number
  matureTrendCount: number
  potentialReversalCount: number
  noValidTrendCount: number
  initializingMarketCount: number
  failedOrUnavailableMarketCount: number
  currentTimeframe: string
  activeExchangeProvider: string
  scannerStatus: string
  lastSuccessfulMarketDataUpdate: string | null
  scannerStartTime: string | null
  scannerUptime: string | null
  generatedAt: string
}

export interface MarketListItemDto {
  symbol: string
  exchangeSymbol: string
  provider: string
  marketType: string
  timeframe: string
  initializationStatus: string
  monitoringStatus: string
  trendDirection: string | null
  trendCondition: string | null
  lastEvaluatedCandle: string | null
  lastMarketDataUpdate: string | null
  currentPrice: number | null
  rank: number | null
  quoteVolume24h: number | null
  upperSlope: number | null
  lowerSlope: number | null
  atr: number | null
  boundaryStatus: string | null
  boundaryRetestCount: number
  lastError: string | null
}

export interface PagedResponse<T> {
  items: T[]
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface MarketDetailDto {
  symbol: string
  exchangeSymbol: string
  provider: string
  marketType: string
  timeframe: string
  initializationStatus: string
  monitoringStatus: string
  isInitialized: boolean
  isActive: boolean
  rank: number | null
  quoteVolume24h: number | null
  lastPrice: number | null
  contractStatus: string | null
  discoveredAt: string
  lastTickerUpdate: string | null
  lastProcessedCandleTime: string | null
  lastEvaluationTime: string | null
  lastReceivedDataTime: string | null
  trendDirection: string | null
  trendCondition: string | null
  trendEstablishedAt: string | null
  confirmedRetestCount: number
  upperSlope: number | null
  lowerSlope: number | null
  upperNormalizedSlope: number | null
  lowerNormalizedSlope: number | null
  upperBoundaryPrice: number | null
  lowerBoundaryPrice: number | null
  atr: number | null
  trendAge: string | null
  boundaryRetestCount: number
  upperBoundaryBroken: boolean
  lowerBoundaryBroken: boolean
  isChannelValid: boolean
  isInRetestInteraction: boolean
  boundaryStatus: string | null
  touchToleranceAtr: number | null
  upperBreakoutThresholdAtr: number | null
  minimumSlopeAtrPerCandle: number | null
  lookbackCandles: number | null
  atrPeriod: number | null
  lastError: string | null
  consecutiveErrors: number
  lastEvaluatedCandle: string | null
}

export interface CandleDto {
  symbol: string
  startTime: string
  open: number
  high: number
  low: number
  close: number
  volume: number
  turnover: number
}

export interface RegressionBoundaryPointDto {
  time: string
  upperBoundaryPrice: number
  lowerBoundaryPrice: number
  direction: string
  isChannelValid: boolean
}

export interface TrendHistoryItemDto {
  symbol: string
  timeframe: string
  previousDirection: string
  previousCondition: string
  newDirection: string
  newCondition: string
  timestamp: string
  reason: string | null
  upperBoundaryPrice: number | null
  lowerBoundaryPrice: number | null
  atr: number | null
}

export interface TrendUpdateEventDetails {
  previousDirection?: string
  previousCondition?: string
  newDirection?: string
  newCondition?: string
  upperSlope?: number | null
  lowerSlope?: number | null
  upperBoundaryPrice?: number | null
  lowerBoundaryPrice?: number | null
  atr?: number | null
  boundaryRetestCount?: number
  trendAge?: number | null
  diagnosticReason?: string | null
}

export interface ScannerEventDto {
  id: string
  eventType: string
  category: string
  symbol: string | null
  provider: string | null
  timeframe: string | null
  timestamp: string
  severity: string
  description: string
  details: Record<string, unknown> | TrendUpdateEventDetails | null
}

export interface ScannerStatusDto {
  overallState: string
  backgroundWorkerState: string
  activeProvider: string
  monitoredMarketCount: number
  activeSubscriptions: number
  lastSuccessfulMarketDataUpdate: string | null
  webSocketConnected: boolean
  reconnectionStatus: string | null
  lastError: string | null
  scannerStartTime: string | null
  uptime: string | null
}

export interface ScannerSettingsDto {
  activeProvider: string
  timeframe: string
  monitoredTimeframes: string[]
  closedCandlesOnly: boolean
  discoveryEnabled: boolean
  discoveryRefreshIntervalMinutes: number
  selectionMode: string
  maxActiveMarkets: number
  minimum24HourQuoteVolume: number
  historicalLookbackCandles: number
  maxRetainedCandlesPerMarket: number
  webSocketEnabled: boolean
  restReconciliationEnabled: boolean
  restReconciliationIntervalMinutes: number
  detectorLookbackCandles: number
  atrPeriod: number
  minimumSlopeAtrPerCandle: number | null
  touchToleranceAtr: number
  upperBreakoutThresholdAtr: number | null
  maturityEnabled: boolean
  minimumDurationDays: number
  minimumConfirmedBoundaryRetests: number
  telegramEnabled: boolean
  notifyTrendEstablished: boolean
  notifyTrendMature: boolean
  notifyAcceleration: boolean
  notifyInvalidation: boolean
}

export interface HealthDto {
  status: string
  scannerState?: string
  startTime?: string
  uptime?: string
  timestamp: string
}

export type SignalRConnectionState =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'error'

export interface MarketsQueryParams {
  page?: number
  pageSize?: number
  search?: string
  direction?: string
  condition?: string
  status?: string
  sortBy?: string
  sortDirection?: 'asc' | 'desc'
}

export interface EventsQueryParams {
  page?: number
  pageSize?: number
  eventType?: string
  category?: string
  symbol?: string
  severity?: string
  startDate?: string
  endDate?: string
}
