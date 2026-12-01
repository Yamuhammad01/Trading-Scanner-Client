import { DataFreshnessIndicator } from '@/components/scanner/DataFreshnessIndicator'
import { StatusBadge } from '@/components/scanner/StatusBadge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDotNetTimeSpan } from '@/lib/utils'
import { useScannerRealtime } from '@/realtime/realtime-context'
import type { MarketOverviewDto, ScannerStatusDto } from '@/types/scanner'

export function ScannerStatusCard({
  overview,
  status,
}: {
  overview: MarketOverviewDto
  status?: ScannerStatusDto
}) {
  const { connectionState, lastEventAt } = useScannerRealtime()

  const rows = [
    {
      label: 'Scanner Status',
      value: <StatusBadge status={status?.overallState ?? overview.scannerStatus} />,
    },
    {
      label: 'Active Exchange Provider',
      value: (
        <span className="font-mono text-zinc-100">
          {status?.activeProvider ?? overview.activeExchangeProvider}
        </span>
      ),
    },
    {
      label: 'Monitoring Timeframe',
      value: <span className="font-mono text-zinc-100">{overview.currentTimeframe}</span>,
    },
    {
      label: 'Actively Monitored Markets',
      value: (
        <span className="font-mono text-zinc-100 tabular-nums">
          {status?.monitoredMarketCount ?? overview.totalActivelyMonitoredMarkets}
        </span>
      ),
    },
    {
      label: 'Exchange WebSocket',
      value: (
        <StatusBadge
          status={status ? (status.webSocketConnected ? 'Connected' : 'Disconnected') : 'Unknown'}
        />
      ),
    },
    {
      label: 'Dashboard SignalR',
      value: (
        <StatusBadge
          status={
            connectionState === 'connected'
              ? 'Connected'
              : connectionState === 'reconnecting'
                ? 'Reconnecting'
                : 'Disconnected'
          }
        />
      ),
    },
    {
      label: 'Last Market-Data Update',
      value: (
        <DataFreshnessIndicator
          timestamp={status?.lastSuccessfulMarketDataUpdate ?? overview.lastSuccessfulMarketDataUpdate}
        />
      ),
    },
    {
      label: 'Last SignalR Event',
      value: <DataFreshnessIndicator timestamp={lastEventAt} />,
    },
    {
      label: 'Application Uptime',
      value: (
        <span className="font-mono text-zinc-200 tabular-nums">
          {formatDotNetTimeSpan(status?.uptime ?? overview.scannerUptime)}
        </span>
      ),
    },
  ]

  return (
    <Card>
      <CardHeader className="py-3">
        <CardTitle>Scanner Status</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <dl className="divide-y divide-zinc-800/70 text-xs">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-4 px-4 py-2.5">
              <dt className="text-zinc-400">{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  )
}
