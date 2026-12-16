import { ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatDate } from '../utils'
import { type BrandingTask } from '../types'
import { IdentifierPopover } from './identifier-popover'
import { StatusPill } from './status-pill'
import { ModeToggle } from './mode-toggle'
import { OrderTags } from './order-tags'

type Props = {
  task: BrandingTask
  onBack: () => void
}

export const DetailHeader = ({ task, onBack }: Props) => (
  <div className="flex flex-col gap-2 px-4 pt-3 md:px-5 md:pt-4">
    <div className="flex items-center justify-between gap-2 md:hidden">
      <Button variant="ghost" size="sm" onClick={onBack} className="-ml-4 text-primary">
        <ChevronLeft className="size-5" />
        Замовлення
      </Button>
      <ModeToggle brandingTaskId={task._id} />
    </div>

    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <div className="flex min-w-0 items-center gap-1">
        <span className="shrink-0 text-xl font-semibold tracking-tight tabular-nums">№ {task.keycrmOrderId}</span>
        {task.identifierName && (
          <span className="ml-2 truncate text-xl tracking-tight text-muted-foreground">{task.identifierName}</span>
        )}
        <IdentifierPopover brandingTaskId={task._id} identifierName={task.identifierName} />
      </div>
      <StatusPill status={task.status} />
      <span className="text-[13px] text-muted-foreground">
        <b className="font-medium text-foreground tabular-nums">{formatDate(task.endDate)}</b>
        {task.keycrmManager && <> · {task.keycrmManager}</>}
      </span>
      <div className="ml-auto max-md:hidden">
        <ModeToggle brandingTaskId={task._id} />
      </div>
    </div>

    <OrderTags tags={task.tags ?? []} />
  </div>
)
