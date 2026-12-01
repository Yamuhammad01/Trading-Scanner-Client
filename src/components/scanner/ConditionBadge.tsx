import { Badge } from '@/components/ui/badge'
import { formatConditionLabel } from '@/lib/utils'

export function ConditionBadge({ condition }: { condition: string | null | undefined }) {
  if (!condition) {
    return <Badge variant="neutral">—</Badge>
  }

  const label = formatConditionLabel(condition)

  switch (condition) {
    case 'Accelerating':
      return <Badge variant="sky">{label}</Badge>
    case 'Mature':
      return <Badge variant="bullish">{label}</Badge>
    case 'Established':
      return <Badge variant="violet">{label}</Badge>
    case 'Developing':
      return <Badge variant="amber">{label}</Badge>
    case 'PotentialReversal':
      return <Badge variant="bearish">{label}</Badge>
    default:
      return <Badge variant="neutral">{label}</Badge>
  }
}
