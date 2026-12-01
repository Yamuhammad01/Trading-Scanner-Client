import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatRelativeTime, formatTimestamp } from '@/lib/utils'
import { useScannerRealtime } from '@/realtime/realtime-context'

export function RecentActivityPanel() {
  const { recentEvents } = useScannerRealtime()
  const topEvents = recentEvents.slice(0, 8)

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-row items-center justify-between py-3">
        <CardTitle>Recent Market & Scanner Activity</CardTitle>
        <Link
          to="/dashboard/activity"
          className="inline-flex items-center gap-1 text-xs font-medium text-zinc-400 hover:text-zinc-100"
        >
          View all
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </CardHeader>
      <CardContent className="flex-1 p-0">
        {topEvents.length === 0 ? (
          <div className="px-4 py-10 text-center text-xs text-zinc-500">
            No scanner events captured in this session yet. Real-time trend updates and system
            events will appear here as closed candles are evaluated.
          </div>
        ) : (
          <ul className="divide-y divide-zinc-800/70">
            {topEvents.map((evt) => (
              <li
                key={evt.id}
                className="flex items-start justify-between gap-3 px-4 py-2.5 text-xs hover:bg-zinc-900/40"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant={
                        evt.severity === 'Warning'
                          ? 'amber'
                          : evt.severity === 'Error'
                            ? 'bearish'
                            : 'default'
                      }
                    >
                      {evt.eventType}
                    </Badge>
                    {evt.symbol ? (
                      <Link
                        to={`/dashboard/markets/${encodeURIComponent(evt.symbol)}`}
                        className="font-mono font-medium text-zinc-100 hover:text-emerald-400"
                      >
                        {evt.symbol}
                      </Link>
                    ) : null}
                  </div>
                  <p className="truncate text-zinc-400">{evt.description}</p>
                </div>
                <span
                  className="shrink-0 font-mono text-[11px] text-zinc-500 tabular-nums"
                  title={formatTimestamp(evt.timestamp)}
                >
                  {formatRelativeTime(evt.timestamp)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
