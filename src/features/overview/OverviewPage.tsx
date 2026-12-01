import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Flame,
  Layers,
  Minus,
  Radar,
  ShieldCheck,
  Sprout,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/layout/PageHeader'
import { DataFreshnessIndicator } from '@/components/scanner/DataFreshnessIndicator'
import { MetricCard } from '@/components/scanner/MetricCard'
import { ErrorState, LoadingState } from '@/components/scanner/StateViews'
import { Button } from '@/components/ui/button'
import { useDashboardOverview, useScannerStatus } from '@/hooks/useScannerQueries'
import { MarketDistributionPanels } from './MarketDistributionPanels'
import { RecentActivityPanel } from './RecentActivityPanel'
import { ScannerStatusCard } from './ScannerStatusCard'

export function OverviewPage() {
  const {
    data: overview,
    isLoading,
    error,
    refetch,
  } = useDashboardOverview()
  const { data: status } = useScannerStatus()

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Scanner Overview"
          description="Real-time snapshot of discovered markets, 4H trend classifications, and operational state."
        />
        <LoadingState rows={8} />
      </div>
    )
  }

  if (error || !overview) {
    return (
      <div className="space-y-6">
        <PageHeader title="Scanner Overview" />
        <ErrorState
          message={error instanceof Error ? error.message : 'Failed to fetch dashboard overview.'}
          onRetry={() => void refetch()}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Scanner Overview"
        description={`${overview.activeExchangeProvider} USDT Perpetual universe · ${overview.currentTimeframe} closed-candle trend detector`}
        actions={
          <>
            <DataFreshnessIndicator timestamp={overview.generatedAt} label="Snapshot" />
            <Link to="/dashboard/markets">
              <Button variant="secondary" size="sm">
                Open Live Scanner
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </>
        }
      />

      <section className="grid gap-3 grid-cols-2 md:grid-cols-4">
        <MetricCard
          label="Markets Discovered"
          value={overview.totalDiscoveredMarkets}
          subValue={`${overview.totalInitializedMarkets} initialized`}
          icon={<Radar className="h-4 w-4" />}
        />
        <MetricCard
          label="Markets Monitored"
          value={overview.totalActivelyMonitoredMarkets}
          subValue={
            overview.failedOrUnavailableMarketCount > 0
              ? `${overview.failedOrUnavailableMarketCount} failed / unavailable`
              : `${overview.initializingMarketCount} initializing`
          }
          icon={<Activity className="h-4 w-4" />}
        />
        <MetricCard
          label="Bullish Markets"
          value={overview.bullishMarketCount}
          tone="bullish"
          icon={<ArrowUpRight className="h-4 w-4 text-emerald-400" />}
        />
        <MetricCard
          label="Bearish Markets"
          value={overview.bearishMarketCount}
          tone="bearish"
          icon={<ArrowDownRight className="h-4 w-4 text-rose-400" />}
        />
        <MetricCard
          label="Neutral Markets"
          value={overview.neutralMarketCount}
          subValue={`${overview.noValidTrendCount} no valid trend`}
          icon={<Minus className="h-4 w-4" />}
        />
        <MetricCard
          label="Developing Trends"
          value={overview.developingTrendCount}
          tone="amber"
          subValue={`${overview.establishedTrendCount} established`}
          icon={<Sprout className="h-4 w-4 text-amber-300" />}
        />
        <MetricCard
          label="Accelerating Trends"
          value={overview.acceleratingTrendCount}
          tone="sky"
          icon={<Flame className="h-4 w-4 text-sky-300" />}
        />
        <MetricCard
          label="Mature Trends"
          value={overview.matureTrendCount}
          tone="bullish"
          subValue={
            overview.potentialReversalCount > 0
              ? `${overview.potentialReversalCount} potential reversal`
              : undefined
          }
          icon={<ShieldCheck className="h-4 w-4 text-emerald-400" />}
        />
      </section>

      <MarketDistributionPanels overview={overview} />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentActivityPanel />
        </div>
        <div>
          <ScannerStatusCard overview={overview} status={status} />
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-md border border-zinc-800/80 bg-[#0f131a] px-3.5 py-2.5 text-xs text-zinc-400">
        <Layers className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
        <span>
          Current scope: {overview.currentTimeframe} rolling linear regression trend detection on
          closed candles. Trend direction and condition reflect backend detector state only.
        </span>
      </div>
    </div>
  )
}
