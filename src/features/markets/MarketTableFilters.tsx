import { Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input, Select } from '@/components/ui/input'

interface MarketTableFiltersProps {
  search: string
  direction: string
  condition: string
  status: string
  onSearchChange: (value: string) => void
  onDirectionChange: (value: string) => void
  onConditionChange: (value: string) => void
  onStatusChange: (value: string) => void
  onReset: () => void
}

export function MarketTableFilters({
  search,
  direction,
  condition,
  status,
  onSearchChange,
  onDirectionChange,
  onConditionChange,
  onStatusChange,
  onReset,
}: MarketTableFiltersProps) {
  const hasFilters = Boolean(search || direction || condition || status)

  return (
    <div className="flex flex-col gap-2.5 rounded-lg border border-zinc-800/90 bg-[#0f131a] p-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="relative flex-1 max-w-sm">
        <Search className="pointer-events-none absolute left-2.5 top-2 h-4 w-4 text-zinc-500" />
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search symbol (e.g. BTCUSDT, ETH_USDT)..."
          className="pl-8"
          aria-label="Search market symbol"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={direction}
          onChange={(e) => onDirectionChange(e.target.value)}
          aria-label="Filter by trend direction"
        >
          <option value="">All Directions</option>
          <option value="Bullish">Bullish</option>
          <option value="Bearish">Bearish</option>
          <option value="Neutral">Neutral</option>
        </Select>

        <Select
          value={condition}
          onChange={(e) => onConditionChange(e.target.value)}
          aria-label="Filter by trend condition"
        >
          <option value="">All Conditions</option>
          <option value="Developing">Developing</option>
          <option value="Established">Established</option>
          <option value="Accelerating">Accelerating</option>
          <option value="Mature">Mature</option>
          <option value="PotentialReversal">Potential Reversal</option>
          <option value="NoValidTrend">No Valid Trend</option>
        </Select>

        <Select
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          aria-label="Filter by monitoring status"
        >
          <option value="">All Statuses</option>
          <option value="Monitoring">Monitoring</option>
          <option value="NotMonitoring">Not Monitoring</option>
          <option value="Initialized">Initialized</option>
          <option value="Failed">Failed</option>
        </Select>

        {hasFilters ? (
          <Button variant="ghost" size="sm" onClick={onReset}>
            <X className="h-3.5 w-3.5" />
            Clear
          </Button>
        ) : null}
      </div>
    </div>
  )
}
