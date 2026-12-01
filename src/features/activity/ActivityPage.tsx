import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/layout/PageHeader'
import { EmptyState, ErrorState, LoadingState } from '@/components/scanner/StateViews'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input, Select } from '@/components/ui/input'
import { useScannerEvents } from '@/hooks/useScannerQueries'
import { formatRelativeTime, formatTimestamp } from '@/lib/utils'
import { mergeDeduplicatedEvents } from '@/realtime/event-utils'
import { useScannerRealtime } from '@/realtime/realtime-context'

const INFRASTRUCTURE_CATEGORIES = new Set(['System', 'Connectivity', 'Infrastructure'])

export function ActivityPage() {
  const [scope, setScope] = useState<'all' | 'market' | 'infrastructure'>('all')
  const [eventType, setEventType] = useState('')
  const [symbol, setSymbol] = useState('')
  const [severity, setSeverity] = useState('')
  const [page, setPage] = useState(1)
  const pageSize = 25

  const { recentEvents } = useScannerRealtime()
  const eventsQuery = useScannerEvents({ page: 1, pageSize: 100 })

  const mergedEvents = useMemo(() => {
    const restItems = eventsQuery.data?.items ?? []
    return mergeDeduplicatedEvents(recentEvents, restItems, 500)
  }, [recentEvents, eventsQuery.data])

  const filteredEvents = useMemo(() => {
    return mergedEvents.filter((evt) => {
      const isInfra = INFRASTRUCTURE_CATEGORIES.has(evt.category)
      if (scope === 'infrastructure' && !isInfra) return false
      if (scope === 'market' && isInfra) return false
      if (eventType && evt.eventType !== eventType) return false
      if (severity && evt.severity !== severity) return false
      if (
        symbol.trim() &&
        (!evt.symbol || !evt.symbol.toLowerCase().includes(symbol.trim().toLowerCase()))
      ) {
        return false
      }
      return true
    })
  }, [mergedEvents, scope, eventType, severity, symbol])

  const total = filteredEvents.length
  const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize)
  const safePage = totalPages === 0 ? 1 : Math.min(page, totalPages)
  const pagedItems = filteredEvents.slice((safePage - 1) * pageSize, safePage * pageSize)

  const hasFilters = Boolean(scope !== 'all' || eventType || symbol || severity)

  return (
    <div className="space-y-4">
      <PageHeader
        title="Activity & Events"
        description="Chronological scanner feed combining live SignalR events with backend runtime history."
      />

      <div className="flex flex-col gap-2.5 rounded-lg border border-zinc-800/90 bg-[#0f131a] p-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'market', 'infrastructure'] as const).map((tab) => (
            <Button
              key={tab}
              variant={scope === tab ? 'default' : 'secondary'}
              size="sm"
              onClick={() => {
                setScope(tab)
                setPage(1)
              }}
            >
              {tab === 'all'
                ? 'All Events'
                : tab === 'market'
                  ? 'Market Events'
                  : 'Infrastructure Events'}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-44">
            <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-zinc-500" />
            <Input
              value={symbol}
              onChange={(e) => {
                setSymbol(e.target.value)
                setPage(1)
              }}
              placeholder="Filter symbol..."
              className="pl-8"
              aria-label="Filter events by symbol"
            />
          </div>

          <Select
            value={eventType}
            onChange={(e) => {
              setEventType(e.target.value)
              setPage(1)
            }}
            aria-label="Filter by event type"
          >
            <option value="">All Event Types</option>
            <option value="TrendUpdated">TrendUpdated</option>
            <option value="TrendEstablished">TrendEstablished</option>
            <option value="TrendAccelerated">TrendAccelerated</option>
            <option value="TrendMatured">TrendMatured</option>
            <option value="TrendInvalidated">TrendInvalidated</option>
            <option value="MarketDiscovered">MarketDiscovered</option>
            <option value="MarketInitialized">MarketInitialized</option>
            <option value="ScannerStatusChanged">ScannerStatusChanged</option>
            <option value="ScannerError">ScannerError</option>
          </Select>

          <Select
            value={severity}
            onChange={(e) => {
              setSeverity(e.target.value)
              setPage(1)
            }}
            aria-label="Filter by severity"
          >
            <option value="">All Severities</option>
            <option value="Information">Information</option>
            <option value="Warning">Warning</option>
            <option value="Error">Error</option>
          </Select>

          {hasFilters ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setScope('all')
                setEventType('')
                setSymbol('')
                setSeverity('')
                setPage(1)
              }}
            >
              <X className="h-3.5 w-3.5" />
              Clear
            </Button>
          ) : null}
        </div>
      </div>

      {eventsQuery.isLoading && recentEvents.length === 0 ? (
        <LoadingState rows={8} />
      ) : eventsQuery.error && recentEvents.length === 0 ? (
        <ErrorState
          message={
            eventsQuery.error instanceof Error
              ? eventsQuery.error.message
              : 'Failed to load events.'
          }
          onRetry={() => void eventsQuery.refetch()}
        />
      ) : pagedItems.length === 0 ? (
        <EmptyState
          title="No scanner events recorded"
          description="Events appear as the scanner initializes markets, evaluates closed 4H candles, or reports system status transitions."
        />
      ) : (
        <Card className="overflow-hidden">
          <ul className="divide-y divide-zinc-800/70">
            {pagedItems.map((evt) => {
              const isInfra = INFRASTRUCTURE_CATEGORIES.has(evt.category)
              return (
                <li
                  key={evt.id}
                  className="flex flex-col gap-1.5 px-4 py-3 text-xs hover:bg-zinc-900/40 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          evt.severity === 'Error'
                            ? 'bearish'
                            : evt.severity === 'Warning'
                              ? 'amber'
                              : 'default'
                        }
                      >
                        {evt.eventType}
                      </Badge>
                      <Badge variant={isInfra ? 'sky' : 'outline'}>
                        {isInfra ? 'Infrastructure' : evt.category}
                      </Badge>
                      {evt.symbol ? (
                        <Link
                          to={`/dashboard/markets/${encodeURIComponent(evt.symbol)}`}
                          className="font-mono font-semibold text-zinc-100 hover:text-emerald-400"
                        >
                          {evt.symbol}
                        </Link>
                      ) : null}
                      {evt.timeframe ? (
                        <span className="font-mono text-[11px] text-zinc-500">
                          {evt.timeframe}
                        </span>
                      ) : null}
                    </div>
                    <p className="text-zinc-300">{evt.description}</p>
                  </div>

                  <div className="shrink-0 text-right font-mono text-[11px] text-zinc-500 tabular-nums">
                    <div>{formatTimestamp(evt.timestamp)}</div>
                    <div>{formatRelativeTime(evt.timestamp)}</div>
                  </div>
                </li>
              )
            })}
          </ul>

          <div className="flex items-center justify-between border-t border-zinc-800/80 bg-[#0b0e14] px-4 py-2.5 text-xs text-zinc-400">
            <span className="tabular-nums">{total} events</span>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </Button>
              <span className="font-mono text-zinc-300 tabular-nums">
                {totalPages === 0 ? 0 : safePage} / {totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={safePage >= totalPages || totalPages === 0}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
