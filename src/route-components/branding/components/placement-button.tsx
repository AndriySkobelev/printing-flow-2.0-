import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { PlacementMark } from './placement-mark'

type Props = {
  isFilled: boolean
  onClick: () => void
  className?: string
}

// On a phone it is too small to hit, so there it only marks the state and
// taps go through to the thumbnail; placements open from the "+" menu.
export const PlacementButton = ({ isFilled, onClick, className }: Props) => (
  <Button
    type="button"
    variant="ghost"
    aria-label="Розташування принтів"
    onClick={onClick}
    className={cn('size-6 rounded-full p-0 hover:bg-transparent max-md:pointer-events-none', className)}
  >
    <PlacementMark isFilled={isFilled} />
  </Button>
)
