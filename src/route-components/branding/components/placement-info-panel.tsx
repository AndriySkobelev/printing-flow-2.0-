import { useState } from 'react'
import { createPortal } from 'react-dom'
import { Ruler } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useIsMobile } from '@/hooks/use-is-mobile'
import { cn } from '@/lib/utils'
import { type ImagePlacement } from '../types'
import { useViewerImageWidth } from '../use-viewer-image-width'
import { PlacementTable } from './placement-table'

type Props = {
  placement: ImagePlacement
  isViewerOpen: boolean
}

// On a phone the panel is docked to the screen edge, on a desktop it stands next
// to the photo; a popover can do neither, it follows its trigger. The image
// viewer sits at z-index 1001. The panel stays mounted while closed so that it
// animates both in and out.
export const PlacementInfoPanel = ({ placement, isViewerOpen }: Props) => {
  const [isOpen, setIsOpen] = useState(false)
  const isMobile = useIsMobile()
  const isShown = isOpen && isViewerOpen
  const imageWidth = useViewerImageWidth(isShown && !isMobile, placement.imageUrl)

  const panel = isMobile
    ? (
      <div
        // The viewer cancels every touchmove that reaches window, which would
        // block scrolling the sizes with a finger.
        onTouchMove={e => e.stopPropagation()}
        className={cn(
          'fixed right-0 bottom-28 z-[1100] max-w-[85vw] overflow-hidden rounded-l-xl border border-r-0 border-border bg-card transition-all duration-200 ease-out',
          !isShown && 'invisible translate-x-full',
        )}
      >
        <PlacementTable key={placement._id} placement={placement} />
      </div>
    )
    : (
      // Starts at the photo's right edge. When there is no room left of the
      // viewer's "next" arrow, the panel overflows to the left, over the photo.
      <div
        style={{ left: `min(calc(50% + ${imageWidth / 2}px + 1rem), calc(100% - 4rem))` }}
        className="pointer-events-none fixed inset-y-0 right-16 z-[1100] flex items-center justify-end"
      >
        <div
          onTouchMove={e => e.stopPropagation()}
          className={cn(
            'mr-auto max-h-[90dvh] max-w-[85vw] shrink-0 overflow-y-auto rounded-xl border border-border bg-card transition-[opacity,translate,visibility] duration-200 ease-out',
            isShown ? 'pointer-events-auto' : 'invisible translate-x-4 opacity-0',
          )}
        >
          <PlacementTable key={placement._id} placement={placement} showAll />
        </div>
      </div>
    )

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
      {createPortal(panel, document.body)}
    </>
  )
}
