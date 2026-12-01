import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useDashboardOverview } from '@/hooks/useScannerQueries'
import { Sidebar } from './Sidebar'
import { TopNavigation } from './TopNavigation'

export function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { data: overview } = useDashboardOverview()

  return (
    <div className="flex min-h-screen bg-[#090b0f] text-zinc-100">
      <Sidebar
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        provider={overview?.activeExchangeProvider}
        timeframe={overview?.currentTimeframe}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNavigation onOpenMobileMenu={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 lg:p-6">
          <div className="mx-auto max-w-[1440px] space-y-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
