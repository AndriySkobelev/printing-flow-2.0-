import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Ruler } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { type ImagePlacement } from '../types'
import { PlacementTable } from './placement-table'

type Props = {
  placement: ImagePlacement
  isViewerOpen: boolean
}

// Docked to the screen edge, which a popover can't do: it follows its trigger.
// The image viewer sits at z-index 1001. The panel stays mounted while closed
// so that it slides both in and out.
export const PlacementInfoPanel = ({ placement, isViewerOpen }: Props) => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Розташування принтів"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(open => !open)}
        className={cn('rounded-full text-white hover:bg-white/20 hover:text-white', isOpen && 'bg-white/20')}
      >
        <Ruler className="size-4" />
      </Button>
      {createPortal(
        <div
          // The viewer cancels every touchmove that reaches window, which would
          // block scrolling the sizes with a finger.
          onTouchMove={e => e.stopPropagation()}
          className={cn(
            'fixed right-0 bottom-28 z-[1100] max-w-[85vw] overflow-hidden rounded-l-xl border border-r-0 border-border bg-card transition-all duration-200 ease-out',
            !(isOpen && isViewerOpen) && 'invisible translate-x-full',
          )}
        >
          <PlacementTable key={placement._id} placement={placement} />
        </div>,
        document.body,
      )}
    </>
  )
}
