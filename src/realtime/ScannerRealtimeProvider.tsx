import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  HubConnection,
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel,
} from '@microsoft/signalr'
import { useQueryClient } from '@tanstack/react-query'
import { scannerApi } from '@/lib/api-client'
import { env } from '@/lib/env'
import {
  applyTrendEventToMarketsPage,
  isValidScannerEvent,
  mergeDeduplicatedEvents,
} from './event-utils'
import {
  ScannerRealtimeContext,
  type ScannerRealtimeContextValue,
} from './realtime-context'
import type {
  MarketListItemDto,
  PagedResponse,
  ScannerEventDto,
  SignalRConnectionState,
} from '@/types/scanner'

const HUB_EVENT_NAMES = [
  'TrendUpdated',
  'TrendEstablished',
  'TrendAccelerated',
  'TrendMatured',
  'TrendInvalidated',
  'MarketTrendUpdated',
  'MarketDiscovered',
  'MarketInitialized',
  'MarketInitializationStarted',
  'MarketInitializationFailed',
  'MarketMonitoringStarted',
  'MarketMonitoringStopped',
  'ScannerStatusChanged',
  'ProviderConnectionChanged',
  'WebSocketReconnected',
  'MarketDataDelayed',
  'ScannerError',
] as const

export function ScannerRealtimeProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const connectionRef = useRef<HubConnection | null>(null)
  const mountedRef = useRef(true)

  const [connectionState, setConnectionState] = useState<SignalRConnectionState>('connecting')
  const [lastError, setLastError] = useState<string | null>(null)
  const [lastEventAt, setLastEventAt] = useState<string | null>(null)
  const [reconnectCount, setReconnectCount] = useState(0)
  const [recentEvents, setRecentEvents] = useState<ScannerEventDto[]>([])

  const reconcileNow = useCallback(async () => {
    try {
      const [eventsRes] = await Promise.all([
        scannerApi.getEvents({ page: 1, pageSize: 100 }),
        queryClient.invalidateQueries({ queryKey: ['overview'] }),
        queryClient.invalidateQueries({ queryKey: ['markets'] }),
        queryClient.invalidateQueries({ queryKey: ['market'] }),
        queryClient.invalidateQueries({ queryKey: ['scanner'] }),
        queryClient.invalidateQueries({ queryKey: ['events'] }),
      ])

      if (mountedRef.current && eventsRes.items.length > 0) {
        setRecentEvents((prev) => mergeDeduplicatedEvents(eventsRes.items, prev))
      }
    } catch {
      // Query states will surface connectivity errors honestly.
    }
  }, [queryClient])

  const handleIncomingEvent = useCallback(
    (payload: unknown) => {
      if (!isValidScannerEvent(payload)) return

      setLastEventAt(payload.timestamp)
      setRecentEvents((prev) => mergeDeduplicatedEvents([payload], prev))

      if (payload.category === 'TrendDetection' && payload.symbol) {
        queryClient.setQueriesData<PagedResponse<MarketListItemDto>>(
          { queryKey: ['markets'] },
          (oldData) => applyTrendEventToMarketsPage(oldData, payload),
        )
        void queryClient.invalidateQueries({ queryKey: ['overview'] })
        void queryClient.invalidateQueries({ queryKey: ['market', payload.symbol] })
      } else if (
        payload.category === 'MarketDiscovery' ||
        payload.category === 'MarketInitialization'
      ) {
        void queryClient.invalidateQueries({ queryKey: ['overview'] })
        void queryClient.invalidateQueries({ queryKey: ['markets'] })
      } else if (payload.category === 'System') {
        void queryClient.invalidateQueries({ queryKey: ['scanner'] })
        void queryClient.invalidateQueries({ queryKey: ['overview'] })
      }
    },
    [queryClient],
  )

  useEffect(() => {
    mountedRef.current = true

    // Initial REST snapshot for recent activity events.
    void scannerApi
      .getEvents({ page: 1, pageSize: 100 })
      .then((res) => {
        if (mountedRef.current && res.items.length > 0) {
          setRecentEvents((prev) => mergeDeduplicatedEvents(res.items, prev))
        }
      })
      .catch(() => {
        // Handled by query views if backend is offline.
      })

    const connection = new HubConnectionBuilder()
      .withUrl(env.signalRHubUrl)
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(LogLevel.Warning)
      .build()

    connectionRef.current = connection

    for (const eventName of HUB_EVENT_NAMES) {
      connection.on(eventName, handleIncomingEvent)
    }

    connection.onreconnecting((err) => {
      if (!mountedRef.current) return
      setConnectionState('reconnecting')
      setLastError(err?.message ?? 'SignalR connection interrupted, reconnecting...')
    })

    connection.onreconnected(() => {
      if (!mountedRef.current) return
      setConnectionState('connected')
      setLastError(null)
      setReconnectCount((c) => c + 1)
      void reconcileNow()
    })

    connection.onclose((err) => {
      if (!mountedRef.current) return
      setConnectionState(err ? 'error' : 'disconnected')
      if (err?.message) setLastError(err.message)
    })

    void connection
      .start()
      .then(() => {
        if (!mountedRef.current) return
        setConnectionState('connected')
        setLastError(null)
      })
      .catch((err: unknown) => {
        if (!mountedRef.current) return
        setConnectionState('error')
        setLastError(err instanceof Error ? err.message : 'Failed to connect to SignalR hub')
      })

    return () => {
      mountedRef.current = false
      for (const eventName of HUB_EVENT_NAMES) {
        connection.off(eventName, handleIncomingEvent)
      }
      void connection.stop()
    }
  }, [handleIncomingEvent, reconcileNow])

  const subscribeToMarket = useCallback(async (symbol: string) => {
    const conn = connectionRef.current
    if (conn && conn.state === HubConnectionState.Connected) {
      try {
        await conn.invoke('SubscribeToMarket', symbol)
      } catch {
        // Non-fatal if hub reconnects.
      }
    }
  }, [])

  const unsubscribeFromMarket = useCallback(async (symbol: string) => {
    const conn = connectionRef.current
    if (conn && conn.state === HubConnectionState.Connected) {
      try {
        await conn.invoke('UnsubscribeFromMarket', symbol)
      } catch {
        // Non-fatal on unmount.
      }
    }
  }, [])

  const value = useMemo<ScannerRealtimeContextValue>(
    () => ({
      connectionState,
      lastError,
      lastEventAt,
      reconnectCount,
      recentEvents,
      reconcileNow,
      subscribeToMarket,
      unsubscribeFromMarket,
    }),
    [
      connectionState,
      lastError,
      lastEventAt,
      reconnectCount,
      recentEvents,
      reconcileNow,
      subscribeToMarket,
      unsubscribeFromMarket,
    ],
  )

  return <ScannerRealtimeContext.Provider value={value}>{children}</ScannerRealtimeContext.Provider>
}
