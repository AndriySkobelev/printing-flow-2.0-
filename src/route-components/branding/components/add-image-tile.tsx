import { useState } from 'react'
import { ImagePlus, Loader2, Plus, Ruler } from 'lucide-react'
import { type Id } from 'convex/_generated/dataModel'
import { FileInput } from '@/components/file-input'
import { MyPopover } from '@/components/my-popover'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useUploadOrderImage } from '../actions'

const TILE_CLASS = 'flex-none rounded-lg border border-dashed border-border bg-chip p-0 text-muted-foreground hover:bg-chip-strong'
const MENU_TILE_CLASS = cn(TILE_CLASS, 'size-[55px] shadow-[1px_1px_10px_-4px]')
// The drop itself is the popover's own animation: Radix holds it until the
// popover is positioned, while a child's animation would start before that.
const MENU_CLASS = 'bg-transparent p-0 shadow-none ring-0 duration-200 ease-out data-open:zoom-in-100 data-[side=bottom]:slide-in-from-top-4'

type Props = {
  productionOrderId: Id<'productionOrders'>
  onPlacement: () => void
}

export const AddImageTile = ({ productionOrderId, onPlacement }: Props) => {
  const upload = useUploadOrderImage(productionOrderId)
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <FileInput onUpload={upload} accept="image/*" multiple>
      {({ isUploading, open }) => (
        <MyPopover
          align="center"
          open={menuOpen}
          onOpenChange={setMenuOpen}
          className={MENU_CLASS}
          trigger={
            <Button
              type="button"
              variant="ghost"
              disabled={isUploading}
              aria-label="Додати"
              className={cn(TILE_CLASS, 'size-[70px]')}
            >
              {isUploading ? <Loader2 className="size-5 animate-spin" /> : <Plus className="size-5" />}
            </Button>
          }
          content={
            <div className="flex flex-col gap-2">
              <Button
                type="button"
                variant="ghost"
                aria-label="Фото"
                onClick={() => { setMenuOpen(false); open() }}
                className={MENU_TILE_CLASS}
              >
                <ImagePlus className="size-5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                aria-label="Розміри"
                onClick={() => { setMenuOpen(false); onPlacement() }}
                className={cn(MENU_TILE_CLASS, 'animate-in fade-in-0 slide-in-from-top-2 delay-75 duration-200 ease-out fill-mode-both')}
              >
                <Ruler className="size-5" />
              </Button>
            </div>
          }
        />
      )}
    </FileInput>
  )
}
