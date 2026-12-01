import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ConditionBadge } from '@/components/scanner/ConditionBadge'
import { DataFreshnessIndicator } from '@/components/scanner/DataFreshnessIndicator'
import { StatusBadge } from '@/components/scanner/StatusBadge'
import { TrendBadge } from '@/components/scanner/TrendBadge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { formatCompactCurrency, formatPrice } from '@/lib/utils'
import type { MarketDetailDto } from '@/types/scanner'

export function MarketDetailsHeader({ market }: { market: MarketDetailDto }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link to="/dashboard/markets">
            <Button variant="secondary" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              Markets
            </Button>
          </Link>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-mono text-xl font-bold tracking-tight text-zinc-100">
                {market.symbol}
              </h1>
              <span className="rounded border border-zinc-800 bg-[#0f131a] px-2 py-0.5 font-mono text-xs text-zinc-400">
                {market.exchangeSymbol}
              </span>
              <span className="rounded border border-zinc-800 bg-[#0f131a] px-2 py-0.5 text-xs text-zinc-300">
                {market.provider} · {market.timeframe}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-zinc-500">
              {market.marketType}
              {market.rank ? ` · Volume Rank #${market.rank}` : ''}
              {market.contractStatus ? ` · Contract: ${market.contractStatus}` : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <TrendBadge direction={market.trendDirection} />
          <ConditionBadge condition={market.trendCondition} />
          <StatusBadge status={market.monitoringStatus} />
          <StatusBadge status={market.initializationStatus} />
        </div>
      </div>

      <Card>
        <CardContent className="grid gap-4 py-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-zinc-500">
              Latest Ticker Price (Live)
            </div>
            <div className="mt-1 font-mono text-lg font-semibold text-zinc-100 tabular-nums">
              {formatPrice(market.lastPrice)}
            </div>
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-wider text-zinc-500">
              24h Quote Volume
            </div>
            <div className="mt-1 font-mono text-lg font-semibold text-zinc-200 tabular-nums">
              {formatCompactCurrency(market.quoteVolume24h)}
            </div>
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-wider text-zinc-500">
              Last Evaluated Closed Candle
            </div>
            <div className="mt-1.5">
              <DataFreshnessIndicator
                timestamp={market.lastEvaluatedCandle ?? market.lastProcessedCandleTime}
                mode="candle"
                showAbsolute
              />
            </div>
          </div>

          <div>
            <div className="text-[11px] uppercase tracking-wider text-zinc-500">
              Last Market-Data Message
            </div>
            <div className="mt-1.5">
              <DataFreshnessIndicator timestamp={market.lastReceivedDataTime} />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
