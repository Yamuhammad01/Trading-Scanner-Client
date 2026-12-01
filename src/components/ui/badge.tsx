import type { HTMLAttributes } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium tracking-tight transition-colors',
  {
    variants: {
      variant: {
        default: 'border-zinc-700/80 bg-zinc-800/80 text-zinc-200',
        bullish: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
        bearish: 'border-rose-500/30 bg-rose-500/10 text-rose-400',
        neutral: 'border-zinc-700/80 bg-zinc-800/60 text-zinc-400',
        amber: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
        sky: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
        violet: 'border-violet-500/30 bg-violet-500/10 text-violet-300',
        outline: 'border-zinc-700 bg-transparent text-zinc-300',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}
