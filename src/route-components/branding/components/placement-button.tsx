import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { PlacementMark } from './placement-mark'

type Props = {
  isFilled: boolean
  onClick: () => void
}

// Only a missing placement is marked; with a mouse, hovering a filled photo
// brings the strip back as the way to edit it. On a phone the strip is too
// small to hit, so taps go through to the thumbnail and placements open from
// the "+" menu. The parent must be `group/thumb relative`.
export const PlacementButton = ({ isFilled, onClick }: Props) => (
  <Button
    type="button"
    variant="ghost"
    aria-label="Розташування принтів"
    onClick={onClick}
    className={cn(
      'absolute inset-x-px bottom-px h-5 overflow-hidden rounded-none rounded-b-[7px] p-0 max-md:pointer-events-none',
      isFilled && 'opacity-0 transition-opacity focus-visible:opacity-100 md:group-hover/thumb:opacity-100',
    )}
  >
    <PlacementMark isFilled={isFilled} />
  </Button>
)
