import { useContext } from 'react'
import { type Id } from 'convex/_generated/dataModel'
import { DialogContext } from '@/contexts/dialog'
import { DrawerContext } from '@/contexts/drawer'
import { useIsMobile } from '@/hooks/use-is-mobile'
import { BrandingLogForm, type BrandingLogFormValues } from './forms/branding-log-form'
import { LogDialogHeader } from './components/log-dialog-header'
import { useCreateBrandingLog } from './actions'
import { type BrandingTask, type ProgressItem } from './types'

type OpenOptions = {
  item: ProgressItem
  // A split in the advanced view shows less than the product's real progress.
  completedQty?: number
  maxQuantity?: number
  onLogged?: (values: BrandingLogFormValues) => void
}

// On a phone the same header and form open as a bottom sheet instead of a dialog.
export const useLogDialog = (task: BrandingTask) => {
  const isMobile = useIsMobile()
  const { openDialog, closeDialog } = useContext(DialogContext)
  const { openDrawer, closeDrawer } = useContext(DrawerContext)
  const close = () => (isMobile ? closeDrawer() : closeDialog())
  const { mutate: createLog } = useCreateBrandingLog(close)

  return ({ item, completedQty = item.completedQty, maxQuantity = item.quantity - item.completedQty, onLogged }: OpenOptions) => {
    const handleSubmit = (values: BrandingLogFormValues) => {
      createLog({
        brandingTaskId: task._id as Id<'brandingTasks'>,
        productionOrderItemId: item._id as Id<'productionOrderItems'>,
        type: values.type,
        quantity: values.quantity,
        comment: values.comment,
      })
      onLogged?.(values)
    }

    const header = <LogDialogHeader task={task} item={item} completedQty={completedQty} />
    const form = (
      <BrandingLogForm
        maxQuantity={maxQuantity}
        completedQty={completedQty}
        total={item.quantity}
        actionSubmit={handleSubmit}
        onCancel={close}
      />
    )

    if (isMobile) {
      openDrawer({
        title: <span className="sr-only">{item.name}</span>,
        description: header,
        content: <div className="overflow-y-auto px-4 pb-6">{form}</div>,
        outerClose: true,
        hideCloseButton: true,
        className: 'max-h-[92dvh]',
      })
      return
    }

    openDialog({
      title: <span className="sr-only">{item.name}</span>,
      description: header,
      content: form,
      outerClose: true,
      hideCloseButton: true,
    })
  }
}
