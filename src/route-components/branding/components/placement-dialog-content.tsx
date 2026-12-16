import { useMemo, useState } from 'react'
import { type Id } from 'convex/_generated/dataModel'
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

  if (!imageUrl || picking)
    return (
      <PlacementImagePicker
        images={images}
        placedUrls={placedUrls}
        selectedUrl={imageUrl}
        onPick={url => { setSelectedUrl(url); setPicking(false) }}
      />
    )

  return (
    <ImagePlacementForm
      key={imageUrl}
      imageUrl={imageUrl}
      products={products}
      placement={task.imagePlacements.find(p => p.imageUrl === imageUrl)}
      isPending={isPending}
      onImageClick={images.length > 1 ? () => setPicking(true) : undefined}
      actionSubmit={values => save({ productionOrderId: task.productionOrderId as Id<'productionOrders'>, imageUrl, ...values })}
    />
  )
}
