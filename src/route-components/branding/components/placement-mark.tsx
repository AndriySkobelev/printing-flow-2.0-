import { cn } from '@/lib/utils'

export const PlacementMark = ({ isFilled, className }: { isFilled: boolean; className?: string }) => (
  <span
    className={cn(
      'flex h-5 w-full items-center justify-center bg-black/60 text-[10px] font-medium tracking-tight whitespace-nowrap text-white',
      className,
    )}
  >
    {isFilled ? 'Розміри' : 'Без розмірів'}
  </span>
)
