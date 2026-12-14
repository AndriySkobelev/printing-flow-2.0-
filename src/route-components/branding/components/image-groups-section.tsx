import { useMemo } from 'react'
import { useBrandingGroupsStore } from '../store'
import { type BrandingTask, type ProgressItem } from '../types'
import { type AttachedFile, isImage, getUrl } from './images-section'
import { ImageGroupCard, EMPTY_ORDER_ASSIGNMENTS } from './image-group-card'

type Props = {
  task: BrandingTask
  files: AttachedFile[]
  orderItems: ProgressItem[]
}

export const ImageGroupsSection = ({ task, files, orderItems }: Props) => {
  const imageUrls = useMemo(() => files.filter(isImage).map(getUrl), [files])
  const allAssignments = useBrandingGroupsStore(s => s.assignmentsByOrder[task._id] ?? EMPTY_ORDER_ASSIGNMENTS)

  // A group is done once every split assigned to its image has reached its
  // quantity (same real-completed-capped-by-localComplete rule ProductItemCard
  // uses to decide what it displays). Groups with nothing assigned yet stay put.
  const sortedEntries = useMemo(() => {
    const isGroupDone = (url: string) => {
      const list = allAssignments[url] ?? []
      return list.length > 0 && list.every(a => {
        const item = orderItems.find(i => i._id === a.productItemId)
        return !!item && Math.min(item.completedQty, a.localCompleteQty) >= a.quantity
      })
    }
    return imageUrls
      .map((url, index) => ({ url, index }))
      .sort((a, b) => Number(isGroupDone(a.url)) - Number(isGroupDone(b.url)))
  }, [imageUrls, allAssignments, orderItems])

  if (imageUrls.length === 0)
    return <p className="py-6 text-center text-sm text-muted-foreground">Немає зображень для розподілу</p>

  return (
    <div className="flex flex-col">
      {sortedEntries.map(({ url, index }) => (
        <ImageGroupCard
          key={`${url}-${index}`}
          task={task}
          imageUrl={url}
          imageIndex={index}
          images={imageUrls}
          orderItems={orderItems}
        />
      ))}
    </div>
  )
}
