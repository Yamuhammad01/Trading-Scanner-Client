import { useEffect, useState } from 'react'
import { Clock } from 'lucide-react'
import { cn, evaluateFreshness, formatRelativeTime, formatUtcCandleTime } from '@/lib/utils'

interface DataFreshnessIndicatorProps {
  timestamp: string | null | undefined
  mode?: 'realtime' | 'candle'
  label?: string
  showAbsolute?: boolean
  className?: string
}

export function DataFreshnessIndicator({
  timestamp,
  mode = 'realtime',
  label,
  showAbsolute = false,
  className,
}: DataFreshnessIndicatorProps) {
  const [nowMs, setNowMs] = useState(() => Date.now())

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 30_000)
    return () => window.clearInterval(id)
  }, [])

  const level = evaluateFreshness(timestamp, mode, nowMs)
  const relative = formatRelativeTime(timestamp, nowMs)

  return (
    <div
      className={cn('inline-flex items-center gap-1.5 text-xs', className)}
      title={timestamp ? `UTC: ${formatUtcCandleTime(timestamp)}` : 'No timestamp recorded'}
    >
      <span
        className={cn(
          'h-1.5 w-1.5 shrink-0 rounded-full',
          level === 'fresh' && 'bg-emerald-400',
          level === 'aging' && 'bg-amber-400',
          level === 'stale' && 'bg-rose-400',
          level === 'unknown' && 'bg-zinc-600',
        )}
      />
      <Clock className="h-3 w-3 shrink-0 text-zinc-500" />
      {label ? <span className="text-zinc-500">{label}:</span> : null}
      <span
        className={cn(
          'tabular-nums',
          level === 'stale'
            ? 'text-rose-400 font-medium'
            : level === 'aging'
              ? 'text-amber-300'
              : 'text-zinc-300',
        )}
      >
        {showAbsolute && timestamp ? formatUtcCandleTime(timestamp) : relative}
      </span>
      {level === 'stale' ? (
        <span className="rounded bg-rose-500/10 px-1 py-0.5 text-[10px] font-medium uppercase tracking-wider text-rose-400">
          Stale
        </span>
      ) : null}
    </div>
  )
}
