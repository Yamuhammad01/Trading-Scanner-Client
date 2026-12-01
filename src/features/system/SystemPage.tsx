import { RefreshCw } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { DataFreshnessIndicator } from '@/components/scanner/DataFreshnessIndicator'
import { ErrorState, LoadingState } from '@/components/scanner/StateViews'
import { StatusBadge } from '@/components/scanner/StatusBadge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useHealthStatus, useScannerEvents, useScannerStatus } from '@/hooks/useScannerQueries'
import { formatDotNetTimeSpan, formatTimestamp } from '@/lib/utils'
import { useScannerRealtime } from '@/realtime/realtime-context'

function KeyValueRow({
  label,
  value,
}: {
  label: string
  value: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-2.5 text-xs">
      <dt className="text-zinc-400">{label}</dt>
      <dd className="text-right font-mono text-zinc-200 tabular-nums">{value}</dd>
    </div>
  )
}

export function SystemPage() {
  const statusQuery = useScannerStatus()
  const healthQuery = useHealthStatus()
  const eventsQuery = useScannerEvents({ page: 1, pageSize: 20 })
  const {
    connectionState,
    lastError: signalRError,
    lastEventAt,
    reconnectCount,
    recentEvents,
    reconcileNow,
  } = useScannerRealtime()

  if (statusQuery.isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="System Health" />
        <LoadingState rows={8} />
      </div>
    )
  }

  if (statusQuery.error || !statusQuery.data) {
    return (
      <div className="space-y-6">
        <PageHeader title="System Health" />
        <ErrorState
          message={
            statusQuery.error instanceof Error
              ? statusQuery.error.message
              : 'Failed to retrieve scanner operational status.'
          }
          onRetry={() => void statusQuery.refetch()}
        />
      </div>
    )
  }

  const status = statusQuery.data
  const operationalLogs = (recentEvents.length > 0 ? recentEvents : eventsQuery.data?.items ?? [])
    .filter((e) => e.category === 'System' || e.severity !== 'Information')
    .slice(0, 12)

  return (
    <div className="space-y-6">
      <PageHeader
        title="System Monitoring"
        description="Operational health of the .NET background scanner, exchange WebSocket, REST API, and dashboard SignalR link."
        actions={
          <Button variant="secondary" size="sm" onClick={() => void reconcileNow()}>
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh Health
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="py-3">
            <CardTitle>Market Scanning Engine</CardTitle>
            <CardDescription>Background worker and monitored market universe</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <dl className="divide-y divide-zinc-800/70">
              <KeyValueRow
                label="Scanner State"
                value={<StatusBadge status={status.overallState} />}
              />
              <KeyValueRow
                label="Background Worker"
                value={<StatusBadge status={status.backgroundWorkerState} />}
              />
              <KeyValueRow label="Monitored Markets" value={status.monitoredMarketCount} />
              <KeyValueRow label="Active Subscriptions" value={status.activeSubscriptions} />
              <KeyValueRow label="Scanner Start Time" value={formatTimestamp(status.scannerStartTime)} />
              <KeyValueRow label="Scanner Uptime" value={formatDotNetTimeSpan(status.uptime)} />
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="py-3">
            <CardTitle>Exchange Connectivity</CardTitle>
            <CardDescription>Upstream exchange WebSocket and market-data feed</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <dl className="divide-y divide-zinc-800/70">
              <KeyValueRow label="Active Provider" value={status.activeProvider} />
              <KeyValueRow
                label="Exchange WebSocket"
                value={
                  <StatusBadge status={status.webSocketConnected ? 'Connected' : 'Disconnected'} />
                }
              />
              <KeyValueRow label="Connection State" value={status.reconnectionStatus ?? '—'} />
              <KeyValueRow
                label="Last Market-Data Message"
                value={<DataFreshnessIndicator timestamp={status.lastSuccessfulMarketDataUpdate} />}
              />
              <KeyValueRow
                label="Last Reported Error"
                value={
                  <span className={status.lastError ? 'text-rose-400' : 'text-zinc-500'}>
                    {status.lastError ?? 'None'}
                  </span>
                }
              />
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="py-3">
            <CardTitle>REST API Health</CardTitle>
            <CardDescription>Backend HTTP endpoint & health probe status</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <dl className="divide-y divide-zinc-800/70">
              <KeyValueRow
                label="Health Endpoint (/health)"
                value={
                  healthQuery.isError ? (
                    <StatusBadge status="Failed" />
                  ) : (
                    <StatusBadge status={healthQuery.data?.status === 'healthy' ? 'Running' : 'Unknown'} />
                  )
                }
              />
              <KeyValueRow
                label="Last Health Check"
                value={formatTimestamp(healthQuery.data?.timestamp)}
              />
              <KeyValueRow
                label="HTTP 429 / Retry Telemetry"
                value={<span className="text-zinc-500">Not exposed by backend API</span>}
              />
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="py-3">
            <CardTitle>Frontend SignalR Connectivity</CardTitle>
            <CardDescription>Real-time browser connection to /hubs/scanner</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <dl className="divide-y divide-zinc-800/70">
              <KeyValueRow
                label="SignalR State"
                value={
                  <StatusBadge
                    status={
                      connectionState === 'connected'
                        ? 'Connected'
                        : connectionState === 'reconnecting'
                          ? 'Reconnecting'
                          : 'Disconnected'
                    }
                  />
                }
              />
              <KeyValueRow
                label="Last Received Server Event"
                value={<DataFreshnessIndicator timestamp={lastEventAt} />}
              />
              <KeyValueRow label="Session Reconnect Count" value={reconnectCount} />
              <KeyValueRow
                label="SignalR Error"
                value={
                  <span className={signalRError ? 'text-rose-400' : 'text-zinc-500'}>
                    {signalRError ?? 'None'}
                  </span>
                }
              />
            </dl>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="py-3">
          <CardTitle>Recent Operational Events</CardTitle>
          <CardDescription>
            Safe runtime system events and warnings (sensitive credentials and stack traces are never exposed)
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {operationalLogs.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-zinc-500">
              No operational system events or warnings recorded in this session.
            </div>
          ) : (
            <ul className="divide-y divide-zinc-800/70 text-xs">
              {operationalLogs.map((evt) => (
                <li
                  key={evt.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5"
                >
                  <div className="flex items-center gap-2">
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
                    <span className="text-zinc-300">{evt.description}</span>
                  </div>
                  <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
                    {formatTimestamp(evt.timestamp)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
