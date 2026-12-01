import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { MarketOverviewDto } from '@/types/scanner'

interface Segment {
  label: string
  count: number
  colorClass: string
}

function DistributionBar({
  title,
  segments,
  total,
}: {
  title: string
  segments: Segment[]
  total: number
}) {
  const safeTotal = total > 0 ? total : segments.reduce((acc, s) => acc + s.count, 0)

  return (
    <Card>
      <CardHeader className="py-3">
        <div className="flex items-center justify-between">
          <CardTitle>{title}</CardTitle>
          <span className="text-xs text-zinc-500 tabular-nums">{safeTotal} total</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-900">
          {safeTotal > 0 ? (
            segments.map((seg) => {
              const pct = (seg.count / safeTotal) * 100
              if (pct <= 0) return null
              return (
                <div
                  key={seg.label}
                  className={seg.colorClass}
                  style={{ width: `${pct}%` }}
                  title={`${seg.label}: ${seg.count} (${pct.toFixed(1)}%)`}
                />
              )
            })
          ) : (
            <div className="h-full w-full bg-zinc-800/60" />
          )}
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
          {segments.map((seg) => {
            const pct = safeTotal > 0 ? ((seg.count / safeTotal) * 100).toFixed(0) : '0'
            return (
              <div key={seg.label} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 truncate">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${seg.colorClass}`} />
                  <span className="truncate text-zinc-400">{seg.label}</span>
                </div>
                <span className="font-mono text-zinc-200 tabular-nums">
                  {seg.count} <span className="text-zinc-500">({pct}%)</span>
                </span>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}

export function MarketDistributionPanels({ overview }: { overview: MarketOverviewDto }) {
  const directionSegments: Segment[] = [
    { label: 'Bullish', count: overview.bullishMarketCount, colorClass: 'bg-emerald-500' },
    { label: 'Bearish', count: overview.bearishMarketCount, colorClass: 'bg-rose-500' },
    { label: 'Neutral', count: overview.neutralMarketCount, colorClass: 'bg-zinc-500' },
  ]

  const conditionSegments: Segment[] = [
    { label: 'Developing', count: overview.developingTrendCount, colorClass: 'bg-amber-400' },
    { label: 'Established', count: overview.establishedTrendCount, colorClass: 'bg-violet-400' },
    { label: 'Accelerating', count: overview.acceleratingTrendCount, colorClass: 'bg-sky-400' },
    { label: 'Mature', count: overview.matureTrendCount, colorClass: 'bg-emerald-400' },
    { label: 'Potential Reversal', count: overview.potentialReversalCount, colorClass: 'bg-rose-400' },
    { label: 'No Valid Trend', count: overview.noValidTrendCount, colorClass: 'bg-zinc-600' },
  ]

  const statusSegments: Segment[] = [
    {
      label: 'Monitoring',
      count: overview.totalActivelyMonitoredMarkets,
      colorClass: 'bg-emerald-500',
    },
    {
      label: 'Initializing',
      count: overview.initializingMarketCount,
      colorClass: 'bg-amber-400',
    },
    {
      label: 'Failed / Unavailable',
      count: overview.failedOrUnavailableMarketCount,
      colorClass: 'bg-rose-500',
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <DistributionBar
        title="Trend Direction"
        segments={directionSegments}
        total={
          overview.bullishMarketCount +
          overview.bearishMarketCount +
          overview.neutralMarketCount
        }
      />
      <DistributionBar
        title="Trend Condition"
        segments={conditionSegments}
        total={
          overview.developingTrendCount +
          overview.establishedTrendCount +
          overview.acceleratingTrendCount +
          overview.matureTrendCount +
          overview.potentialReversalCount +
          overview.noValidTrendCount
        }
      />
      <DistributionBar
        title="Monitoring Status"
        segments={statusSegments}
        total={overview.totalDiscoveredMarkets}
      />
    </div>
  )
}
