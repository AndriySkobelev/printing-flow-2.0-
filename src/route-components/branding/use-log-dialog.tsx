import { type Id } from 'convex/_generated/dataModel'
import { useLogDialog as useProductionLogDialog, type LogFormValues } from '@/route-components/production-log'
import { SourceLabel } from './components/source-label'
import { useCreateBrandingLog } from './actions'
import { type BrandingTask, type ProgressItem } from './types'

const BRANDING_LOG_TYPES = ['completed', 'defect_fabric', 'defect_print'] as const

export type BrandingLogFormValues = LogFormValues<typeof BRANDING_LOG_TYPES[number]>

type OpenOptions = {
  item: ProgressItem
  // A split in the advanced view shows less than the product's real progress.
  completedQty?: number
  maxQuantity?: number
  onLogged?: (values: BrandingLogFormValues) => void
}

export const useLogDialog = (task: BrandingTask) => {
  const { open, close } = useProductionLogDialog()
  const { mutate: createLog } = useCreateBrandingLog(close)

  return ({ item, completedQty = item.completedQty, maxQuantity = item.quantity - item.completedQty, onLogged }: OpenOptions) =>
    open({
      types: BRANDING_LOG_TYPES,
      maxQuantity,
      item: {
        orderNumber: task.keycrmOrderId,
        identifier: task.identifierName,
        name: item.name,
        color: item.color,
        size: item.size,
        quantity: item.quantity,
        completedQty,
        defectQty: item.defectQty,
        isCustomCut: item.isCustomCut,
        isCustomSewing: item.isCustomSewing,
        customCutComment: item.customCutComment,
        customSewingComment: item.customSewingComment,
        comment: item.brandingComment,
      },
      meta: item.shipmentType ? <SourceLabel shipmentType={item.shipmentType} /> : undefined,
      onSubmit: values => {
        createLog({
          brandingTaskId: task._id as Id<'brandingTasks'>,
          productionOrderItemId: item._id as Id<'productionOrderItems'>,
          type: values.type,
          quantity: values.quantity,
          comment: values.comment,
        })
        onLogged?.(values)
      },
    })
}
