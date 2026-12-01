import { memo } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ConditionBadge } from '@/components/scanner/ConditionBadge'
import { DataFreshnessIndicator } from '@/components/scanner/DataFreshnessIndicator'
import { StatusBadge } from '@/components/scanner/StatusBadge'
import { TrendBadge } from '@/components/scanner/TrendBadge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatCompactCurrency, formatPrice, formatSlope } from '@/lib/utils'
import type { MarketListItemDto } from '@/types/scanner'

interface MarketTableProps {
  items: MarketListItemDto[]
  page: number
  pageSize: number
  total: number
  totalPages: number
  sortBy: string
  sortDirection: 'asc' | 'desc'
  onSort: (column: string) => void
  onPageChange: (page: number) => void
}

const MarketRow = memo(function MarketRow({ market }: { market: MarketListItemDto }) {
  return (
    <tr className="border-b border-zinc-800/60 text-xs transition-colors hover:bg-zinc-900/50">
      <td className="px-3.5 py-2.5 whitespace-nowrap">
        <Link
          to={`/dashboard/markets/${encodeURIComponent(market.symbol)}`}
          className="group flex flex-col"
        >
          <span className="font-mono font-semibold text-zinc-100 group-hover:text-emerald-400">
            {market.symbol}
          </span>
          <span className="text-[11px] text-zinc-500">
            {market.exchangeSymbol}
            {market.rank ? ` · #${market.rank}` : ''}
          </span>
        </Link>
      </td>

      <td className="px-3 py-2.5 text-right font-mono tabular-nums text-zinc-200 whitespace-nowrap">
        <div>{formatPrice(market.currentPrice)}</div>
        {market.quoteVolume24h ? (
          <div className="text-[11px] text-zinc-500">
            Vol {formatCompactCurrency(market.quoteVolume24h)}
          </div>
        ) : null}
      </td>

      <td className="px-3 py-2.5 whitespace-nowrap">
        <TrendBadge direction={market.trendDirection} />
      </td>

      <td className="px-3 py-2.5 whitespace-nowrap">
        <ConditionBadge condition={market.trendCondition} />
      </td>

      <td className="px-3 py-2.5 text-right font-mono tabular-nums text-zinc-300 whitespace-nowrap">
        {formatSlope(market.upperSlope)}
      </td>

      <td className="px-3 py-2.5 text-right font-mono tabular-nums text-zinc-300 whitespace-nowrap">
        {formatSlope(market.lowerSlope)}
      </td>

      <td className="px-3 py-2.5 text-right font-mono tabular-nums text-zinc-300 whitespace-nowrap">
        {formatPrice(market.atr)}
      </td>

      <td className="px-3 py-2.5 text-zinc-300 whitespace-nowrap">
        {market.boundaryStatus ?? '—'}
      </td>

      <td className="px-3 py-2.5 whitespace-nowrap">
        <StatusBadge status={market.initializationStatus} />
      </td>

      <td className="px-3 py-2.5 whitespace-nowrap">
        <DataFreshnessIndicator
          timestamp={market.lastEvaluatedCandle}
          mode="candle"
          showAbsolute
        />
      </td>

      <td className="px-3.5 py-2.5 whitespace-nowrap">
        <StatusBadge status={market.monitoringStatus} />
      </td>
    </tr>
  )
})

function SortHeader({
  label,
  column,
  activeSort,
  direction,
  align = 'left',
  onSort,
}: {
  label: string
  column: string
  activeSort: string
  direction: 'asc' | 'desc'
  align?: 'left' | 'right'
  onSort: (col: string) => void
}) {
  const isActive = activeSort === column
  const Icon = isActive ? (direction === 'asc' ? ArrowUp : ArrowDown) : ArrowUpDown

  return (
    <th
      className={`px-3 py-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400 select-none ${
        align === 'right' ? 'text-right' : 'text-left'
      }`}
    >
      <button
        type="button"
        onClick={() => onSort(column)}
        className={`inline-flex items-center gap-1 hover:text-zinc-100 cursor-pointer ${
          align === 'right' ? 'flex-row-reverse' : ''
        } ${isActive ? 'text-zinc-100' : ''}`}
      >
        <span>{label}</span>
        <Icon className="h-3 w-3 opacity-70" />
      </button>
    </th>
  )
}

export function MarketTable({
  items,
  page,
  pageSize,
  total,
  totalPages,
  sortBy,
  sortDirection,
  onSort,
  onPageChange,
}: MarketTableProps) {
  const startIdx = total === 0 ? 0 : (page - 1) * pageSize + 1
  const endIdx = Math.min(page * pageSize, total)

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead className="border-b border-zinc-800/80 bg-[#0b0e14]">
            <tr>
              <SortHeader
                label="Symbol"
                column="symbol"
                activeSort={sortBy}
                direction={sortDirection}
                onSort={onSort}
              />
              <SortHeader
                label="Price"
                column="price"
                activeSort={sortBy}
                direction={sortDirection}
                align="right"
                onSort={onSort}
              />
              <SortHeader
                label="Trend"
                column="direction"
                activeSort={sortBy}
                direction={sortDirection}
                onSort={onSort}
              />
              <SortHeader
                label="Condition"
                column="condition"
                activeSort={sortBy}
                direction={sortDirection}
                onSort={onSort}
              />
              <SortHeader
                label="Upper Slope"
                column="upperslope"
                activeSort={sortBy}
                direction={sortDirection}
                align="right"
                onSort={onSort}
              />
              <SortHeader
                label="Lower Slope"
                column="lowerslope"
                activeSort={sortBy}
                direction={sortDirection}
                align="right"
                onSort={onSort}
              />
              <SortHeader
                label="ATR"
                column="atr"
                activeSort={sortBy}
                direction={sortDirection}
                align="right"
                onSort={onSort}
              />
              <th className="px-3 py-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                Boundary Status
              </th>
              <th className="px-3 py-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                Initialized
              </th>
              <SortHeader
                label="Last Evaluated"
                column="lastevaluated"
                activeSort={sortBy}
                direction={sortDirection}
                onSort={onSort}
              />
              <th className="px-3.5 py-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                Monitoring
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((market) => (
              <MarketRow key={`${market.provider}:${market.symbol}`} market={market} />
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-2 border-t border-zinc-800/80 bg-[#0b0e14] px-4 py-2.5 text-xs text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
        <div className="tabular-nums">
          Showing <span className="text-zinc-200">{startIdx}</span>–
          <span className="text-zinc-200">{endIdx}</span> of{' '}
          <span className="text-zinc-200">{total}</span> markets
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Previous
          </Button>
          <span className="px-2 font-mono text-zinc-300 tabular-nums">
            Page {totalPages === 0 ? 0 : page} / {totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page >= totalPages || totalPages === 0}
            onClick={() => onPageChange(page + 1)}
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </Card>
  )
}
