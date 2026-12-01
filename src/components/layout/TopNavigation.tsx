import { Menu, RefreshCw } from 'lucide-react'
import { ConnectionStatus } from '@/components/scanner/ConnectionStatus'
import { DataFreshnessIndicator } from '@/components/scanner/DataFreshnessIndicator'
import { Button } from '@/components/ui/button'
import { useScannerStatus } from '@/hooks/useScannerQueries'
import { useScannerRealtime } from '@/realtime/realtime-context'

interface TopNavigationProps {
  onOpenMobileMenu: () => void
}

export function TopNavigation({ onOpenMobileMenu }: TopNavigationProps) {
  const { connectionState, lastEventAt, reconcileNow } = useScannerRealtime()
  const { data: scannerStatus, isFetching } = useScannerStatus()

  const wsState = scannerStatus
    ? scannerStatus.webSocketConnected
      ? 'connected'
      : 'disconnected'
    : 'unknown'

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-zinc-800/80 bg-[#090b0f]/95 px-4 backdrop-blur-sm lg:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-md border border-zinc-800 bg-[#0f131a] p-1.5 text-zinc-300 hover:bg-zinc-800 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="hidden sm:flex items-center gap-2 text-xs text-zinc-400">
          <span className="font-medium text-zinc-200">
            {scannerStatus?.activeProvider ?? 'Exchange'}
          </span>
          <span className="text-zinc-600">/</span>
          <span>4H Closed-Candle Trend Monitor</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="hidden md:block">
          <DataFreshnessIndicator
            timestamp={scannerStatus?.lastSuccessfulMarketDataUpdate ?? lastEventAt}
            label="Market Data"
          />
        </div>

        <ConnectionStatus
          label="Exchange WS"
          kind="websocket"
          state={wsState}
          detail={scannerStatus?.reconnectionStatus ?? undefined}
        />

        <ConnectionStatus
          label="SignalR"
          kind="signalr"
          state={connectionState}
        />

        <Button
          variant="secondary"
          size="sm"
          onClick={() => void reconcileNow()}
          title="Refresh snapshot from REST API"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Sync</span>
        </Button>
      </div>
    </header>
  )
}
