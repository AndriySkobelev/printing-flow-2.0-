import { type Id } from 'convex/_generated/dataModel'
import { useLogDialog as useProductionLogDialog } from '@/route-components/production-log'
import { useCreatePackagingLog } from './actions'
import { type PackagingSubTask, type PackagingTask } from './types'

const PACKING_LOG_TYPES = ['completed', 'defect_fabric', 'defect_sewing', 'defect_print'] as const

type OpenOptions = {
  subTask: PackagingSubTask
  completedQty: number
  defectQty: number
}

export const useLogDialog = (task: PackagingTask) => {
  const { open, close } = useProductionLogDialog()
  const { mutate: createLog } = useCreatePackagingLog(close)

  return ({ subTask, completedQty, defectQty }: OpenOptions) => {
    const productionOrderItemId = subTask.productionOrderItemId
    if (!productionOrderItemId) return

    open({
      types: PACKING_LOG_TYPES,
      maxQuantity: subTask.quantity - completedQty,
      item: {
        orderNumber: task.keycrmOrderId,
        identifier: task.identifier,
        name: subTask.itemName ?? 'Товар',
        color: subTask.color,
        size: subTask.size,
        quantity: subTask.quantity,
        completedQty,
        defectQty,
        isCustomCut: subTask.isCustomCut,
        isCustomSewing: subTask.isCustomSewing,
        customCutComment: subTask.customCutComment,
        customSewingComment: subTask.customSewingComment,
      },
      onSubmit: values =>
        createLog({
          packagingTaskId: task._id as Id<'packagingTasks'>,
          productionOrderItemId: productionOrderItemId as Id<'productionOrderItems'>,
          type: values.type,
          quantity: values.quantity,
          comment: values.comment,
        }),
    })
  }
}
