import { createContext, useContext } from 'react'
import type { ScannerEventDto, SignalRConnectionState } from '@/types/scanner'

export interface ScannerRealtimeContextValue {
  connectionState: SignalRConnectionState
  lastError: string | null
  lastEventAt: string | null
  reconnectCount: number
  recentEvents: ScannerEventDto[]
  reconcileNow: () => Promise<void>
  subscribeToMarket: (symbol: string) => Promise<void>
  unsubscribeFromMarket: (symbol: string) => Promise<void>
}

export const ScannerRealtimeContext = createContext<ScannerRealtimeContextValue | null>(null)

export function useScannerRealtime(): ScannerRealtimeContextValue {
  const ctx = useContext(ScannerRealtimeContext)
  if (!ctx) {
    throw new Error('useScannerRealtime must be used within ScannerRealtimeProvider')
  }
  return ctx
}
