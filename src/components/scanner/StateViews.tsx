import type { ReactNode } from 'react'
import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/input'

export function EmptyState({
  title,
  description,
  icon,
  action,
}: {
  title: string
  description: string
  icon?: ReactNode
  action?: ReactNode
}) {
  return (
    <Card className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-800 bg-[#141923] text-zinc-400">
        {icon ?? <Inbox className="h-5 w-5" />}
      </div>
      <h3 className="mt-1 text-sm font-medium text-zinc-200">{title}</h3>
      <p className="max-w-md text-xs text-zinc-400">{description}</p>
      {action ? <div className="mt-2">{action}</div> : null}
    </Card>
  )
}

export function ErrorState({
  title = 'Unable to load scanner data',
  message,
  onRetry,
}: {
  title?: string
  message: string
  onRetry?: () => void
}) {
  return (
    <Card className="flex flex-col items-center justify-center gap-2 border-rose-500/30 bg-rose-950/10 px-6 py-10 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full border border-rose-500/30 bg-rose-500/10 text-rose-400">
        <AlertTriangle className="h-5 w-5" />
      </div>
      <h3 className="mt-1 text-sm font-medium text-zinc-100">{title}</h3>
      <p className="max-w-lg text-xs text-rose-300/90">{message}</p>
      {onRetry ? (
        <Button variant="secondary" size="sm" onClick={onRetry} className="mt-2">
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </Button>
      ) : null}
    </Card>
  )
}

export function LoadingState({ rows = 6 }: { rows?: number }) {
  return (
    <Card className="p-4 space-y-3">
      <Skeleton className="h-5 w-48" />
      <div className="space-y-2">
        {Array.from({ length: rows }).map((_, idx) => (
          <Skeleton key={idx} className="h-9 w-full" />
        ))}
      </div>
    </Card>
  )
}
