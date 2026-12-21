import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { PlacementMark } from './placement-mark'

type Props = {
  images: string[]
  placedUrls: Set<string>
  selectedUrl: string | null
  onPick: (url: string) => void
}

export const PlacementImagePicker = ({ images, placedUrls, selectedUrl, onPick }: Props) => (
  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
    {images.map(url => {
      const isFilled = placedUrls.has(url)
      return (
        <Button
          key={url}
          type="button"
          variant="ghost"
          onClick={() => onPick(url)}
          className={cn(
            'relative aspect-square h-auto overflow-hidden rounded-lg border border-border bg-chip p-0',
            url === selectedUrl && 'ring-2 ring-primary',
          )}
        >
          <img src={url} alt="" decoding="async" className="h-full w-full object-cover" />
          {!isFilled && <PlacementMark isFilled={false} className="absolute inset-x-0 bottom-0" />}
        </Button>
      )
    })}
  </div>
)
