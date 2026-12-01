import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { ActivityPage } from '@/features/activity/ActivityPage'
import { MarketDetailPage } from '@/features/market-detail/MarketDetailPage'
import { MarketsPage } from '@/features/markets/MarketsPage'
import { OverviewPage } from '@/features/overview/OverviewPage'
import { SettingsPage } from '@/features/settings/SettingsPage'
import { SystemPage } from '@/features/system/SystemPage'
import { ScannerRealtimeProvider } from '@/realtime/ScannerRealtimeProvider'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ScannerRealtimeProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<OverviewPage />} />
              <Route path="markets" element={<MarketsPage />} />
              <Route path="markets/:symbol" element={<MarketDetailPage />} />
              <Route path="activity" element={<ActivityPage />} />
              <Route path="system" element={<SystemPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </ScannerRealtimeProvider>
    </QueryClientProvider>
  )
}

export default App
