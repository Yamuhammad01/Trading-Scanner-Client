import type {
  MarketListItemDto,
  PagedResponse,
  ScannerEventDto,
  TrendUpdateEventDetails,
} from '@/types/scanner'

export function isValidScannerEvent(payload: unknown): payload is ScannerEventDto {
  if (!payload || typeof payload !== 'object') return false
  const record = payload as Record<string, unknown>
  return (
    typeof record.id === 'string' &&
    record.id.length > 0 &&
    typeof record.eventType === 'string' &&
    typeof record.timestamp === 'string' &&
    typeof record.description === 'string'
  )
}

export function mergeDeduplicatedEvents(
  incoming: ScannerEventDto[],
  existing: ScannerEventDto[],
  maxCount = 250,
): ScannerEventDto[] {
  const seen = new Set<string>()
  const combined: ScannerEventDto[] = []

  for (const item of [...incoming, ...existing]) {
    if (!item?.id || seen.has(item.id)) continue
    seen.add(item.id)
    combined.push(item)
  }

  combined.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  return combined.slice(0, maxCount)
}

export function applyTrendEventToMarketsPage(
  pageData: PagedResponse<MarketListItemDto> | undefined,
  evt: ScannerEventDto,
): PagedResponse<MarketListItemDto> | undefined {
  if (!pageData || !evt.symbol || !evt.details) return pageData

  const details = evt.details as TrendUpdateEventDetails
  const idx = pageData.items.findIndex(
    (item) => item.symbol.toLowerCase() === evt.symbol!.toLowerCase(),
  )

  if (idx === -1) return pageData

  const current = pageData.items[idx]
  const nextItem: MarketListItemDto = {
    ...current,
    trendDirection: details.newDirection ?? current.trendDirection,
    trendCondition: details.newCondition ?? current.trendCondition,
    upperSlope: details.upperSlope ?? current.upperSlope,
    lowerSlope: details.lowerSlope ?? current.lowerSlope,
    atr: details.atr ?? current.atr,
    boundaryRetestCount: details.boundaryRetestCount ?? current.boundaryRetestCount,
    lastMarketDataUpdate: evt.timestamp,
    lastEvaluatedCandle: evt.timestamp,
  }

  const nextItems = [...pageData.items]
  nextItems[idx] = nextItem

  return {
    ...pageData,
    items: nextItems,
  }
}
