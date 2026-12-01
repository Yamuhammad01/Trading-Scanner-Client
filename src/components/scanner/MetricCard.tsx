import type { ReactNode } from 'react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface MetricCardProps {
  label: string
  value: string | number
  subValue?: string
  icon?: ReactNode
  tone?: 'default' | 'bullish' | 'bearish' | 'amber' | 'sky'
  className?: string
}

export function MetricCard({
  label,
  value,
  subValue,
  icon,
  tone = 'default',
  className,
}: MetricCardProps) {
  return (
    <Card className={cn('p-4', className)}>
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-zinc-400">{label}</span>
        {icon ? <span className="text-zinc-500">{icon}</span> : null}
      </div>
      <div
        className={cn(
          'mt-2 text-2xl font-semibold tracking-tight tabular-nums',
          tone === 'bullish' && 'text-emerald-400',
          tone === 'bearish' && 'text-rose-400',
          tone === 'amber' && 'text-amber-300',
          tone === 'sky' && 'text-sky-300',
          tone === 'default' && 'text-zinc-100',
        )}
      >
        {value}
      </div>
      {subValue ? <p className="mt-1 text-xs text-zinc-500 tabular-nums">{subValue}</p> : null}
    </Card>
  )
}
