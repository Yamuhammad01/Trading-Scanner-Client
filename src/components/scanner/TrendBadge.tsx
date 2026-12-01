import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export function TrendBadge({ direction }: { direction: string | null | undefined }) {
  if (!direction) {
    return <Badge variant="neutral">—</Badge>
  }

  switch (direction) {
    case 'Bullish':
      return (
        <Badge variant="bullish" className="font-medium">
          <ArrowUpRight className="h-3 w-3" />
          Bullish
        </Badge>
      )
    case 'Bearish':
      return (
        <Badge variant="bearish" className="font-medium">
          <ArrowDownRight className="h-3 w-3" />
          Bearish
        </Badge>
      )
    default:
      return (
        <Badge variant="neutral" className="font-medium">
          <Minus className="h-3 w-3" />
          Neutral
        </Badge>
      )
  }
}
