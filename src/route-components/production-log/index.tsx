import { useContext } from 'react'
import { DialogContext } from '@/contexts/dialog'
import { DrawerContext } from '@/contexts/drawer'
import { useIsMobile } from '@/hooks/use-is-mobile'
import { LogDialogHeader } from './components/log-dialog-header'
import { LogForm } from './forms/log-form'
import { type LogDialogItem, type LogFormValues, type LogType } from './types'

export { LOG_TYPES, type LogDialogItem, type LogFormValues, type LogType } from './types'

type OpenOptions<T extends LogType> = {
  item: LogDialogItem
  types: readonly T[]
  maxQuantity: number
  meta?: React.ReactNode
  onSubmit: (values: LogFormValues<T>) => void
}

// The log dialog shared by production stages (branding, packing). On a phone
// the same header and form open as a bottom sheet instead of a dialog.
export const useLogDialog = () => {
  const isMobile = useIsMobile()
  const { openDialog, closeDialog } = useContext(DialogContext)
  const { openDrawer, closeDrawer } = useContext(DrawerContext)

  const close = () => (isMobile ? closeDrawer() : closeDialog())

  const open = <T extends LogType>({ item, types, maxQuantity, meta, onSubmit }: OpenOptions<T>) => {
    const title = <span className="sr-only">{item.name}</span>
    const header = <LogDialogHeader item={item} meta={meta} />
    const form = (
      <LogForm
        types={types}
        maxQuantity={maxQuantity}
        completedQty={item.completedQty}
        total={item.quantity}
        actionSubmit={onSubmit}
        onCancel={close}
      />
    )

    if (isMobile) {
      openDrawer({
        title,
        description: header,
        content: <div className="overflow-y-auto px-4 pb-6">{form}</div>,
        outerClose: true,
        hideCloseButton: true,
        className: 'max-h-[92dvh]',
      })
      return
    }

    openDialog({ title, description: header, content: form, outerClose: true, hideCloseButton: true })
  }

  return { open, close }
}
