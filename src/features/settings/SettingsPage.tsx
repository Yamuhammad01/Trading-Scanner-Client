import { Lock } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { ErrorState, LoadingState } from '@/components/scanner/StateViews'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useScannerSettings } from '@/hooks/useScannerQueries'
import { formatCompactCurrency } from '@/lib/utils'

function SettingRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-2.5 text-xs">
      <dt className="text-zinc-400">{label}</dt>
      <dd className="text-right font-mono text-zinc-200 tabular-nums">{value}</dd>
    </div>
  )
}

function BoolBadge({ enabled }: { enabled: boolean }) {
  return <Badge variant={enabled ? 'bullish' : 'neutral'}>{enabled ? 'Enabled' : 'Disabled'}</Badge>
}

export function SettingsPage() {
  const { data: settings, isLoading, error, refetch } = useScannerSettings()

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Scanner Settings" />
        <LoadingState rows={8} />
      </div>
    )
  }

  if (error || !settings) {
    return (
      <div className="space-y-6">
        <PageHeader title="Scanner Settings" />
        <ErrorState
          message={error instanceof Error ? error.message : 'Failed to load scanner configuration.'}
          onRetry={() => void refetch()}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Scanner Configuration"
        description="Read-only operational parameters from the .NET scanner backend. Secrets and credentials are excluded."
        actions={
          <Badge variant="outline" className="gap-1.5 py-1">
            <Lock className="h-3 w-3" />
            Read-Only
          </Badge>
        }
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="py-3">
            <CardTitle>Provider & Market Universe</CardTitle>
            <CardDescription>Market discovery and eligibility criteria</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <dl className="divide-y divide-zinc-800/70">
              <SettingRow label="Active Exchange Provider" value={settings.activeProvider} />
              <SettingRow label="Primary Timeframe" value={settings.timeframe} />
              <SettingRow
                label="Monitored Timeframes"
                value={settings.monitoredTimeframes.join(', ') || settings.timeframe}
              />
              <SettingRow label="Closed Candles Only" value={<BoolBadge enabled={settings.closedCandlesOnly} />} />
              <SettingRow label="Discovery Enabled" value={<BoolBadge enabled={settings.discoveryEnabled} />} />
              <SettingRow label="Selection Mode" value={settings.selectionMode} />
              <SettingRow label="Max Active Markets" value={settings.maxActiveMarkets} />
              <SettingRow
                label="Min 24h Quote Volume"
                value={formatCompactCurrency(settings.minimum24HourQuoteVolume)}
              />
              <SettingRow
                label="Discovery Refresh Interval"
                value={`${settings.discoveryRefreshIntervalMinutes} min`}
              />
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="py-3">
            <CardTitle>Rolling Slope Trend Detector</CardTitle>
            <CardDescription>Authoritative backend trend calculation parameters</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <dl className="divide-y divide-zinc-800/70">
              <SettingRow label="Regression Lookback" value={`${settings.detectorLookbackCandles} candles`} />
              <SettingRow label="ATR Period (Wilder)" value={`${settings.atrPeriod} candles`} />
              <SettingRow
                label="Min Slope (ATR/Candle)"
                value={settings.minimumSlopeAtrPerCandle ?? 'Not set'}
              />
              <SettingRow label="Touch Tolerance" value={`${settings.touchToleranceAtr} ATR`} />
              <SettingRow
                label="Opposite Breakout Threshold"
                value={
                  settings.upperBreakoutThresholdAtr !== null
                    ? `${settings.upperBreakoutThresholdAtr} ATR`
                    : 'Not set'
                }
              />
              <SettingRow label="Maturity Evaluation" value={<BoolBadge enabled={settings.maturityEnabled} />} />
              <SettingRow label="Min Maturity Duration" value={`${settings.minimumDurationDays} days`} />
              <SettingRow
                label="Min Confirmed Retests"
                value={settings.minimumConfirmedBoundaryRetests}
              />
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="py-3">
            <CardTitle>Initialization & Transport</CardTitle>
            <CardDescription>Candle buffering, streaming, and REST reconciliation</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <dl className="divide-y divide-zinc-800/70">
              <SettingRow
                label="Historical Lookback"
                value={`${settings.historicalLookbackCandles} candles`}
              />
              <SettingRow
                label="Max Retained Candles / Market"
                value={settings.maxRetainedCandlesPerMarket}
              />
              <SettingRow label="WebSocket Streaming" value={<BoolBadge enabled={settings.webSocketEnabled} />} />
              <SettingRow
                label="REST Reconciliation"
                value={<BoolBadge enabled={settings.restReconciliationEnabled} />}
              />
              <SettingRow
                label="Reconciliation Interval"
                value={`${settings.restReconciliationIntervalMinutes} min`}
              />
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="py-3">
            <CardTitle>Notification Preferences</CardTitle>
            <CardDescription>Server-side Telegram alert flags (tokens and chat IDs hidden)</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <dl className="divide-y divide-zinc-800/70">
              <SettingRow label="Telegram Alerts" value={<BoolBadge enabled={settings.telegramEnabled} />} />
              <SettingRow
                label="Notify Trend Established"
                value={<BoolBadge enabled={settings.notifyTrendEstablished} />}
              />
              <SettingRow
                label="Notify Trend Mature"
                value={<BoolBadge enabled={settings.notifyTrendMature} />}
              />
              <SettingRow
                label="Notify Acceleration"
                value={<BoolBadge enabled={settings.notifyAcceleration} />}
              />
              <SettingRow
                label="Notify Invalidation"
                value={<BoolBadge enabled={settings.notifyInvalidation} />}
              />
            </dl>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
