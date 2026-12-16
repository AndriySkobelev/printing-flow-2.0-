import { Plus, CalendarClock } from 'lucide-react'
import { type Id } from 'convex/_generated/dataModel'
import { Button } from '@/components/ui/button'
import { ProgressBar } from '@/components/progress-bar'
import { CustomBadge } from '@/route-components/branding/components/custom-badge'
import { SpecChangesPopover } from '@/components/spec-details'
import { SewerAvatar } from '@/components/sewer-avatar'
import { useLogDialog } from '../use-log-dialog'
import { STATUS_CONFIG, formatDateTime } from '../helpers'
import { type PackagingSubTask, type PackagingTask } from '../types'

type Props = {
  task:          PackagingTask
  subTask:       PackagingSubTask
  completedQty:  number
  defectQty:     number
}

export const PackSubTaskRow = ({ task, subTask, completedQty, defectQty }: Props) => {
  const openLogDialog = useLogDialog(task)

  const restQuantity = subTask.quantity - completedQty
  const pct = subTask.quantity > 0 ? Math.min(100, Math.round((completedQty / subTask.quantity) * 100)) : 0
  const statusCfg = STATUS_CONFIG[subTask.status]

  const handleAddLog = () => openLogDialog({ subTask, completedQty, defectQty })

  return (
    <div className="flex flex-col gap-1.5 px-3 py-2 rounded-md border bg-background">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <p className="text-xs font-medium truncate">{subTask.itemName ?? '—'}</p>
            <CustomBadge
              isCustomCut={subTask.isCustomCut}
              isCustomSewing={subTask.isCustomSewing}
              customCutComment={subTask.customCutComment}
              customSewingComment={subTask.customSewingComment}
            />
            {subTask.hasCustomSpec && subTask.productionOrderItemId && (
              <SpecChangesPopover
                itemId={subTask.productionOrderItemId as Id<'productionOrderItems'>}
                productName={subTask.itemName ?? undefined}
                color={subTask.color ?? undefined}
              />
            )}
          </div>
          <p className="text-[11px] text-muted-foreground">{subTask.color} · {subTask.size}</p>
        </div>
        <div className='flex items-center gap-2'>
          <div className="flex flex-col gap-1 text-[11px] items-end text-muted-foreground">
            <div className="flex items-center gap-2 flex-wrap">
              {statusCfg && (
                <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full shrink-0 ${statusCfg.className}`}>
                  {statusCfg.label}
                </span>
              )}
              {subTask.assignedTo && (
                <SewerAvatar
                  sewerId={subTask.assignedTo._id}
                  name={[subTask.assignedTo.name, subTask.assignedTo.lastName].filter(Boolean).join(' ') || '—'}
                />
              )}
            </div>
            {subTask.endDate && (
              <span className="flex items-center gap-1">
                <CalendarClock size={11} />
                {formatDateTime(subTask.endDate)}
              </span>
            )}
          </div>
          <Button
            size="icon"
            variant="outline"
            className="size-7 shrink-0"
            onClick={handleAddLog}
            disabled={restQuantity <= 0 || !subTask.productionOrderItemId}
          >
            <Plus className="size-3.5" />
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span>Виконано: <b className="text-foreground">{completedQty}</b> / {subTask.quantity} шт</span>
        {defectQty > 0 && <span className="text-red-500">Брак: {defectQty}</span>}
        <span>{pct}%</span>
      </div>

      <ProgressBar done={completedQty} total={subTask.quantity} />
    </div>
  )
}
