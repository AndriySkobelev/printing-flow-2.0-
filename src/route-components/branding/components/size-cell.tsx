import { Button } from '@/components/ui/button'
import { ProgressBar } from '@/components/progress-bar'
import { cn } from '@/lib/utils'
import { isCustomItem } from '../utils'
import { type ProgressItem } from '../types'
import { CustomBadge } from './custom-badge'
import { CommentBadge } from './comment-badge'

type Props = {
  item: ProgressItem
  showSize?: boolean
  onOpen: (item: ProgressItem) => void
}

export const SizeCell = ({ item, showSize = false, onOpen }: Props) => {
  const isDone = item.completedQty >= item.quantity
  const custom = isCustomItem(item)

  return (
    <div className="relative">
      <Button
        type="button"
        variant="ghost"
        onClick={() => onOpen(item)}
        className={cn(
          'h-auto w-[70px] flex-col gap-1 rounded-lg px-0 py-2 font-normal md:w-[68px]',
          showSize && 'min-h-[58px] justify-center',
          custom ? 'bg-status-sent hover:bg-status-sent/70' : 'bg-surface-input hover:bg-chip-strong',
        )}
      >
        {showSize && <span className="text-[11.5px] font-semibold text-muted-foreground">{item.size}</span>}
        <span className="text-sm tabular-nums md:text-[13px]">
          <b className={cn('font-semibold', isDone ? 'text-status-done-fg' : 'text-foreground')}>{item.completedQty}</b>
          <span className="text-fg-subtle">/{item.quantity}</span>
        </span>
        <ProgressBar
          done={item.completedQty}
          total={item.quantity}
          color={isDone ? 'bg-status-done-dot' : 'bg-primary'}
          className="h-[3px] w-10 bg-track md:w-11"
        />
      </Button>

      <CustomBadge
        isCustomCut={item.isCustomCut}
        isCustomSewing={item.isCustomSewing}
        customCutComment={item.customCutComment}
        customSewingComment={item.customSewingComment}
        className="absolute -left-1 -top-1 size-5 [&_svg]:size-3"
      />
      <CommentBadge comment={item.brandingComment} className="absolute -right-1 -top-1 size-5 [&_svg]:size-3" />
      {item.defectQty > 0 && (
        <span className="pointer-events-none absolute -bottom-1 -right-1 rounded-full bg-destructive px-1 text-[10px] font-semibold leading-4 text-white tabular-nums">
          {item.defectQty}
        </span>
      )}
    </div>
  )
}
