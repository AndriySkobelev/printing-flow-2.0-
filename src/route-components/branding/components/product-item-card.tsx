import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ProgressBar } from '@/components/progress-bar'
import { useBrandingGroupsStore } from '../store'
import { useLogDialog } from '../use-log-dialog'
import { type BrandingTask, type ProgressItem } from '../types'
import { CustomBadge } from './custom-badge'
import { CommentBadge } from './comment-badge'
import { SourceLabel } from './source-label'

type Props = {
  item: ProgressItem
  task: BrandingTask
  imageUrl: string
  assignmentId: string
}

export const ProductItemCard = ({ item, task, imageUrl, assignmentId }: Props) => {
  const brandingTaskId = task._id
  const openLogDialog = useLogDialog(task)
  const addAssignmentLocalComplete = useBrandingGroupsStore(s => s.addAssignmentLocalComplete)
  const localCompleteQty = useBrandingGroupsStore(s =>
    s.assignmentsByOrder[brandingTaskId]?.[imageUrl]?.find(a => a.id === assignmentId)?.localCompleteQty
  )

  // Real completedQty is shared across all splits of this product — until the
  // split has its own confirmed logs (localCompleteQty), cap what this split
  // shows so unrelated splits' progress doesn't leak into its display.
  const completedQty = localCompleteQty !== undefined
    ? Math.min(item.completedQty, localCompleteQty)
    : item.completedQty
  const isDone = completedQty >= item.quantity

  const handleOpen = () =>
    openLogDialog({
      item,
      completedQty,
      maxQuantity: item.quantity - (localCompleteQty ?? item.completedQty),
      onLogged: values => {
        if (values.type === 'completed') addAssignmentLocalComplete(brandingTaskId, imageUrl, assignmentId, values.quantity)
      },
    })

  return (
    <div className="flex w-56 flex-col gap-2 rounded-lg border border-border bg-card px-3 py-2.5">
      <div className="flex items-start gap-1.5">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-[13px] font-medium">{item.name}</span>
          <span className="text-xs text-muted-foreground">{item.color} · {item.size}</span>
          <div className="flex flex-wrap items-center gap-2">
            {item.shipmentType && <SourceLabel shipmentType={item.shipmentType} />}
            {item.materialProcessingType && (
              <span className="rounded bg-chip px-1.5 text-[11px] text-fg-secondary">{item.materialProcessingType}</span>
            )}
          </div>
        </div>
        <CustomBadge
          isCustomCut={item.isCustomCut}
          isCustomSewing={item.isCustomSewing}
          customCutComment={item.customCutComment}
          customSewingComment={item.customSewingComment}
        />
        <CommentBadge comment={item.brandingComment} />
        <Button size="icon" variant="outline" className="size-7 shrink-0" onClick={handleOpen}>
          <Plus className="size-3.5" />
        </Button>
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
        <span><b className="font-semibold text-foreground">{completedQty}</b> / {item.quantity} шт</span>
        {item.defectQty > 0 && <span className="text-destructive">Брак: {item.defectQty}</span>}
      </div>
      <ProgressBar
        done={completedQty}
        total={item.quantity}
        color={isDone ? 'bg-status-done-dot' : 'bg-primary'}
        className="h-1 bg-track"
      />
    </div>
  )
}
