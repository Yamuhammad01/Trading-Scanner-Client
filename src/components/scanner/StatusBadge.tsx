import { Badge } from '@/components/ui/badge'

export function StatusBadge({ status }: { status: string | null | undefined }) {
  if (!status) return <Badge variant="neutral">—</Badge>

  switch (status) {
    case 'Monitoring':
    case 'Initialized':
    case 'Running':
    case 'Connected':
      return <Badge variant="bullish">{status}</Badge>
    case 'Initializing':
    case 'Discovered':
    case 'Reconnecting':
      return <Badge variant="amber">{status}</Badge>
    case 'Failed':
    case 'Error':
    case 'Disconnected':
      return <Badge variant="bearish">{status}</Badge>
    default:
      return <Badge variant="neutral">{status}</Badge>
  }
}
