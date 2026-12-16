import { Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ProgressBar } from '@/components/progress-bar'
import { cn } from '@/lib/utils'
import { formatDate, getTaskTotals, isCustomItem } from '../utils'
import { type BrandingTask, type Priority } from '../types'
import { PriorityIndicator } from './priority-indicator'

type Props = {
  task: BrandingTask
  priority: Priority
  isSelected: boolean
  compact?: boolean
  onSelect: (id: string) => void
}

export const OrderRow = ({ task, priority, isSelected, compact = false, onSelect }: Props) => {
  const { done, total, isDone } = getTaskTotals(task)
  const hasCustom = task.orderItems.some(isCustomItem)

  return (
    <Button
      variant="ghost"
      onClick={() => onSelect(task._id)}
      className={cn(
        'h-auto w-full flex-col items-stretch gap-2 rounded-lg px-3 py-2.5 text-left font-normal',
        isSelected ? 'bg-chip-strong hover:bg-chip-strong' : 'hover:bg-surface-input',
      )}
    >
      <span className="flex items-baseline justify-between gap-2">
        <span className="flex min-w-0 items-baseline gap-2">
          <PriorityIndicator priority={priority} />
          <span className={cn('shrink-0 text-[15px] md:text-[13.5px]', isSelected ? 'font-semibold text-primary' : 'font-medium')}>
            № {task.keycrmOrderId}
          </span>
          {!compact && task.identifierName && (
            <span className="truncate text-[15px] text-muted-foreground md:text-[12.5px]">{task.identifierName}</span>
          )}
        </span>
        <span className="flex shrink-0 items-center gap-1.5">
          {hasCustom && <Sparkles className="size-3.5 text-status-sent-dot" />}
          <span className="text-[13px] text-muted-foreground tabular-nums md:text-xs">
            {formatDate(task.endDate, compact ? 'dd.MM' : 'dd.MM.yy')}
          </span>
        </span>
      </span>

      <span className="flex items-center gap-2.5">
        <ProgressBar
          done={done}
          total={total}
          color={isDone ? 'bg-status-done-dot' : 'bg-primary'}
          className="h-1 flex-1 bg-track"
        />
        <span className="min-w-9 text-right text-[13px] text-muted-foreground tabular-nums md:text-xs">{done}/{total}</span>
      </span>

      {compact && task.identifierName && (
        <span className="truncate text-xs text-muted-foreground">{task.identifierName}</span>
      )}
    </Button>
  )
}
