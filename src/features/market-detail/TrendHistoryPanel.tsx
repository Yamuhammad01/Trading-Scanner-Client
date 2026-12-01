import { ArrowRight } from 'lucide-react'
import { ConditionBadge } from '@/components/scanner/ConditionBadge'
import { TrendBadge } from '@/components/scanner/TrendBadge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatPrice, formatTimestamp } from '@/lib/utils'
import type { TrendHistoryItemDto } from '@/types/scanner'

export function TrendHistoryPanel({ history }: { history: TrendHistoryItemDto[] }) {
  return (
    <Card>
      <CardHeader className="py-3">
        <CardTitle>Trend Lifecycle & Transitions</CardTitle>
        <CardDescription>
          Historical trend transitions recorded for this market during the current runtime
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        {history.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-zinc-500">
            No trend transition history recorded yet for this market.
          </div>
        ) : (
          <ul className="divide-y divide-zinc-800/70">
            {history.map((item, idx) => (
              <li key={`${item.timestamp}-${idx}`} className="space-y-2 px-4 py-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <TrendBadge direction={item.previousDirection} />
                    <ConditionBadge condition={item.previousCondition} />
                    <ArrowRight className="h-3.5 w-3.5 text-zinc-500" />
                    <TrendBadge direction={item.newDirection} />
                    <ConditionBadge condition={item.newCondition} />
                  </div>
                  <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
                    {formatTimestamp(item.timestamp)}
                  </span>
                </div>

                {item.reason ? <p className="text-zinc-400">{item.reason}</p> : null}

                {item.upperBoundaryPrice !== null ||
                item.lowerBoundaryPrice !== null ||
                item.atr !== null ? (
                  <div className="flex flex-wrap gap-4 font-mono text-[11px] text-zinc-500 tabular-nums">
                    <span>Upper: {formatPrice(item.upperBoundaryPrice)}</span>
                    <span>Lower: {formatPrice(item.lowerBoundaryPrice)}</span>
                    <span>ATR: {formatPrice(item.atr)}</span>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
