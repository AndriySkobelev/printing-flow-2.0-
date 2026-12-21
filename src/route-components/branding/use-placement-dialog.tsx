import { useContext } from 'react'
import { DialogContext } from '@/contexts/dialog'
import { DrawerContext } from '@/contexts/drawer'
import { useIsMobile } from '@/hooks/use-is-mobile'
import { PlacementDialogContent } from './components/placement-dialog-content'

// Without an image the dialog starts by picking one, unless the order has a single photo.
// On a phone it opens as a bottom sheet, like the log dialog.
export const usePlacementDialog = (brandingTaskId: string) => {
  const isMobile = useIsMobile()
  const { openDialog, closeDialog } = useContext(DialogContext)
  const { openDrawer, closeDrawer } = useContext(DrawerContext)

  return (imageUrl?: string) => {
    const content = (onDone: () => void) => (
      <PlacementDialogContent brandingTaskId={brandingTaskId} initialUrl={imageUrl} onDone={onDone} />
    )

    if (isMobile) {
      openDrawer({
        title: 'Розташування принтів',
        content: <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-6">{content(closeDrawer)}</div>,
        outerClose: true,
        hideCloseButton: true,
        // Constant height: after the keyboard closes vaul restores the height it
        // first saw, which would squeeze a form that has grown since.
        className: 'h-[92dvh]',
      })
      return
    }

    const id = openDialog({
      title: 'Розташування принтів',
      hideCloseButton: true,
      className: 'max-w-[calc(100%-2rem)] sm:max-w-lg max-h-[90dvh] overflow-y-auto',
      content: content(() => closeDialog(id)),
    })
  }
}
