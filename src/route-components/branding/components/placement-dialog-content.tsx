import { useMemo, useState } from 'react'
import { ChevronLeft } from 'lucide-react'
import { type Id } from 'convex/_generated/dataModel'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useSaveImagePlacement } from '../actions'
import { useBrandingTasks } from '../queries'
import { ImagePlacementForm } from '../forms/image-placement-form'
import { getOrderProducts } from '../utils'
import { type AttachedFile, getUrl, isImage } from './images-section'
import { PlacementImagePicker } from './placement-image-picker'

type Props = {
  brandingTaskId: string
  initialUrl?: string
  onDone: () => void
}

export const PlacementDialogContent = ({ brandingTaskId, initialUrl, onDone }: Props) => {
  const { data: tasks = [] } = useBrandingTasks()
  const task = tasks.find(t => t._id === brandingTaskId)
  const { mutate: save, isPending } = useSaveImagePlacement(onDone)

  const images = useMemo(
    () => [...new Set(((task?.attachedFiles ?? []) as AttachedFile[]).filter(isImage).map(getUrl))],
    [task?.attachedFiles],
  )
  const products = useMemo(() => getOrderProducts(task?.orderItems ?? []), [task?.orderItems])
  const placedUrls = useMemo(() => new Set(task?.imagePlacements.map(p => p.imageUrl)), [task?.imagePlacements])

  const [selectedUrl, setSelectedUrl] = useState<string | null>(initialUrl ?? null)
  const [picking, setPicking] = useState(false)
  const imageUrl = selectedUrl ?? (images.length === 1 ? images[0] : null)

  if (!task) return null
  if (images.length === 0) return <p className="py-6 text-center text-sm text-muted-foreground">Немає фото</p>

  const canChangeImage = images.length > 1
  const isPicking = !imageUrl || picking

  return (
    <>
      {isPicking && (
        <PlacementImagePicker
          images={images}
          placedUrls={placedUrls}
          selectedUrl={imageUrl}
          onPick={url => { setSelectedUrl(url); setPicking(false) }}
        />
      )}
      {imageUrl && (
        // Hidden rather than unmounted, so that returning to the same photo keeps what was typed.
        <div className={cn('flex flex-col gap-2', isPicking && 'hidden')}>
          {canChangeImage && (
            <Button type="button" variant="ghost" size="sm" onClick={() => setPicking(true)} className="-ml-2 self-start text-primary">
              <ChevronLeft className="size-5" />
              Назад
            </Button>
          )}
          <ImagePlacementForm
            key={imageUrl}
            imageUrl={imageUrl}
            products={products}
            placement={task.imagePlacements.find(p => p.imageUrl === imageUrl)}
            isPending={isPending}
            onImageClick={canChangeImage ? () => setPicking(true) : undefined}
            actionSubmit={values => save({ productionOrderId: task.productionOrderId as Id<'productionOrders'>, imageUrl, ...values })}
          />
        </div>
      )}
    </>
  )
}
