import { Radio, Wifi, WifiOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { SignalRConnectionState } from '@/types/scanner'

interface ConnectionStatusProps {
  label: string
  kind: 'signalr' | 'websocket'
  state: SignalRConnectionState | 'connected' | 'disconnected' | 'unknown'
  detail?: string
}

export function ConnectionStatus({ label, kind, state, detail }: ConnectionStatusProps) {
  const isHealthy = state === 'connected'
  const isTransitioning = state === 'connecting' || state === 'reconnecting'
  const isError = state === 'error' || state === 'disconnected'

  const Icon = isError ? WifiOff : kind === 'signalr' ? Radio : Wifi

  return (
    <div
      className="flex items-center gap-2 rounded-md border border-zinc-800/90 bg-[#0b0e14] px-2.5 py-1 text-xs"
      title={detail ?? `${label}: ${state}`}
    >
      <span
        className={cn(
          'h-1.5 w-1.5 rounded-full',
          isHealthy && 'bg-emerald-400',
          isTransitioning && 'bg-amber-400 animate-pulse',
          isError && 'bg-rose-400',
          state === 'unknown' && 'bg-zinc-500',
        )}
      />
      <Icon className="h-3.5 w-3.5 text-zinc-400" />
      <span className="text-zinc-400">{label}</span>
      <span
        className={cn(
          'font-medium capitalize',
          isHealthy && 'text-emerald-400',
          isTransitioning && 'text-amber-300',
          isError && 'text-rose-400',
          state === 'unknown' && 'text-zinc-400',
        )}
      >
        {state}
      </span>
    </div>
  )
}
