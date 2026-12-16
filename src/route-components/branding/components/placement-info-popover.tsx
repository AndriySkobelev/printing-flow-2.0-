import { Ruler } from 'lucide-react'
import { MyPopover } from '@/components/my-popover'
import { Button } from '@/components/ui/button'
import { type ImagePlacement } from '../types'
import { PlacementSummary } from './placement-summary'

// Lives in the image viewer's toolbar, which sits above everything (z-index 1001).
export const PlacementInfoPopover = ({ placement }: { placement: ImagePlacement }) => (
  <MyPopover
    align="center"
    className="z-[1100] max-w-[calc(100vw-2rem)]"
    trigger={
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Розташування принтів"
        className="rounded-full text-white hover:bg-white/20 hover:text-white"
      >
        <Ruler className="size-4" />
      </Button>
    }
    content={<div className="p-1"><PlacementSummary placement={placement} /></div>}
  />
)
