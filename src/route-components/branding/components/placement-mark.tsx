import { cn } from '@/lib/utils'

export const PlacementMark = ({ isFilled, className }: { isFilled: boolean; className?: string }) => (
  <span
    className={cn(
      'block size-2.5 rounded-full ring-2 ring-card',
      isFilled ? 'bg-status-done-dot' : 'bg-status-progress-dot',
      className,
    )}
  />
)
