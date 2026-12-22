import { cn } from '@/lib/utils'
import { type Sewer } from '../types'

export const SewerAvatar = ({ sewer, className }: { sewer: Sewer; className?: string }) => (
  <span
    className={cn('flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white', className)}
    style={{ background: sewer.color }}
  >
    {sewer.name[0]}
  </span>
)
