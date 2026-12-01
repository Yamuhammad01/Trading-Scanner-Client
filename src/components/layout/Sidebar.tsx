import {
  Activity,
  BarChart3,
  Cpu,
  LayoutDashboard,
  Settings,
  TrendingUp,
  X,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/markets', label: 'Market Scanner', icon: BarChart3, end: false },
  { to: '/dashboard/activity', label: 'Activity Feed', icon: Activity, end: false },
  { to: '/dashboard/system', label: 'System Health', icon: Cpu, end: false },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings, end: false },
] as const

interface SidebarProps {
  mobileOpen: boolean
  onClose: () => void
  provider?: string
  timeframe?: string
}

export function Sidebar({ mobileOpen, onClose, provider, timeframe }: SidebarProps) {
  return (
    <>
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      ) : null}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-60 flex-col border-r border-zinc-800/80 bg-[#0b0e14] transition-transform duration-200 lg:static lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-14 items-center justify-between border-b border-zinc-800/80 px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md border border-emerald-500/30 bg-emerald-500/10 text-emerald-400">
              <TrendingUp className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight text-zinc-100">
                TradingScanner
              </div>
              <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                Rolling Slope Monitor
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium transition-colors',
                    isActive
                      ? 'bg-zinc-800/90 text-zinc-100 border border-zinc-700/70'
                      : 'text-zinc-400 hover:bg-zinc-800/40 hover:text-zinc-200 border border-transparent',
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-zinc-800/80 p-3 text-xs">
          <div className="rounded-md border border-zinc-800/80 bg-[#0f131a] p-2.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Provider</span>
              <span className="font-mono text-zinc-200">{provider ?? '—'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Timeframe</span>
              <span className="font-mono text-zinc-200">{timeframe ?? '4H'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Scope</span>
              <span className="text-zinc-300">USDT Perp</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
