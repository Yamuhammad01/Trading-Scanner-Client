import { AlertTriangle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  formatDotNetTimeSpan,
  formatPrice,
  formatSlope,
  formatUtcCandleTime,
} from '@/lib/utils'
import type { MarketDetailDto } from '@/types/scanner'

export function TrendMetricsPanel({ market }: { market: MarketDetailDto }) {
  const metrics = [
    { label: 'Upper Regression Slope', value: formatSlope(market.upperSlope) },
    { label: 'Lower Regression Slope', value: formatSlope(market.lowerSlope) },
    {
      label: 'Upper Normalized Slope (ATR)',
      value:
        market.upperNormalizedSlope !== null && market.upperNormalizedSlope !== undefined
          ? `${formatSlope(market.upperNormalizedSlope)} ATR`
          : '—',
    },
    {
      label: 'Lower Normalized Slope (ATR)',
      value:
        market.lowerNormalizedSlope !== null && market.lowerNormalizedSlope !== undefined
          ? `${formatSlope(market.lowerNormalizedSlope)} ATR`
          : '—',
    },
    { label: 'Projected Upper Boundary', value: formatPrice(market.upperBoundaryPrice) },
    { label: 'Projected Lower Boundary', value: formatPrice(market.lowerBoundaryPrice) },
    { label: `ATR (Wilder ${market.atrPeriod ?? 14})`, value: formatPrice(market.atr) },
    { label: 'Boundary Status', value: market.boundaryStatus ?? '—' },
    { label: 'Confirmed Boundary Retests', value: String(market.boundaryRetestCount) },
    {
      label: 'Upper / Lower Broken',
      value: `${market.upperBoundaryBroken ? 'Upper Broken' : 'Upper Intact'} · ${
        market.lowerBoundaryBroken ? 'Lower Broken' : 'Lower Intact'
      }`,
    },
    {
      label: 'Trend Established At',
      value: formatUtcCandleTime(market.trendEstablishedAt),
    },
    {
      label: 'Trend Age',
      value: formatDotNetTimeSpan(market.trendAge),
    },
    {
      label: 'Last Evaluated Candle',
      value: formatUtcCandleTime(market.lastEvaluatedCandle ?? market.lastProcessedCandleTime),
    },
    {
      label: 'Detector Parameters',
      value:
        market.lookbackCandles !== null
          ? `${market.lookbackCandles} candles · Tol ${market.touchToleranceAtr ?? '—'} ATR · Breakout ${market.upperBreakoutThresholdAtr ?? '—'} ATR`
          : '—',
    },
  ]

  return (
    <Card>
      <CardHeader className="py-3">
        <CardTitle>Rolling Slope Metrics</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {market.lastError ? (
          <div className="flex items-start gap-2 border-b border-rose-500/30 bg-rose-950/20 px-4 py-2.5 text-xs text-rose-300">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
            <div>
              <div className="font-medium">
                Last Error ({market.consecutiveErrors} consecutive)
              </div>
              <div className="text-rose-300/80">{market.lastError}</div>
            </div>
          </div>
        ) : null}

        <dl className="divide-y divide-zinc-800/70 text-xs">
          {metrics.map((m) => (
            <div key={m.label} className="flex items-center justify-between gap-3 px-4 py-2.5">
              <dt className="text-zinc-400">{m.label}</dt>
              <dd className="text-right font-mono text-zinc-200 tabular-nums">{m.value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  )
}
