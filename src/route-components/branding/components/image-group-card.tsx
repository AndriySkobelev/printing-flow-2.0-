import { useMemo, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { MyPopover } from '@/components/my-popover'
import { AssignProductForm } from '../forms/assign-product-form'
import { useBrandingGroupsStore, type ImageGroupAssignment } from '../store'
import { type BrandingTask, type ProgressItem } from '../types'
import { useLightbox, LightboxGroup } from './images-section'
import { ProductItemCard } from './product-item-card'
import { PlacementButton } from './placement-button'
import { PlacementSummary } from './placement-summary'
import { PlacementInfoPanel } from './placement-info-panel'
import { usePlacementDialog } from '../use-placement-dialog'

// Stable fallback references — a fresh `[]`/`{}` on every selector call would
// make zustand think the state changed on every render, causing an infinite
// update loop (see "getSnapshot should be cached" / "Maximum update depth").
const EMPTY_ASSIGNMENTS: ImageGroupAssignment[] = []
export const EMPTY_ORDER_ASSIGNMENTS: Record<string, ImageGroupAssignment[]> = {}

type Props = {
  task: BrandingTask
  imageUrl: string
  imageIndex: number
  images: string[]
  orderItems: ProgressItem[]
}

export const ImageGroupCard = ({ task, imageUrl, imageIndex, images, orderItems }: Props) => {
  const orderId = task._id
  const lightbox = useLightbox()
  const [assignOpen, setAssignOpen] = useState(false)
  const assignments = useBrandingGroupsStore(s => s.assignmentsByOrder[orderId]?.[imageUrl] ?? EMPTY_ASSIGNMENTS)
  const allAssignments = useBrandingGroupsStore(s => s.assignmentsByOrder[orderId] ?? EMPTY_ORDER_ASSIGNMENTS)
  const addAssignment = useBrandingGroupsStore(s => s.addAssignment)
  const removeAssignment = useBrandingGroupsStore(s => s.removeAssignment)
  const openPlacement = usePlacementDialog(task._id)
  const placement = task.imagePlacements.find(p => p.imageUrl === imageUrl)

  const availableProducts = useMemo(() => {
    const assigned: Record<string, number> = {}
    for (const list of Object.values(allAssignments))
      for (const a of list) assigned[a.productItemId] = (assigned[a.productItemId] ?? 0) + a.quantity

    return orderItems
      .map(item => ({ ...item, remaining: item.quantity - (assigned[item._id] ?? 0) }))
      .filter(item => item.remaining > 0)
  }, [orderItems, allAssignments])

  return (
    <div className="flex flex-col gap-3 border-b border-divider py-3 last:border-b-0 sm:flex-row">
      <div className="flex shrink-0 flex-col gap-2 sm:w-40">
        <div className="group/thumb relative size-24">
          <Button
            type="button"
            variant="ghost"
            onClick={() => lightbox.open(imageIndex)}
            className="relative size-24 overflow-hidden rounded-lg border bg-muted p-0"
          >
            <img src={imageUrl} alt="" decoding="async" className="h-full w-full object-cover" />
          </Button>
          <PlacementButton
            isFilled={!!placement}
            onClick={() => openPlacement(imageUrl)}
          />
        </div>
        {placement && <PlacementSummary placement={placement} />}
      </div>
      <LightboxGroup
        images={images}
        lightbox={lightbox}
        toolbarExtra={(current, isViewerOpen) => {
          const shown = task.imagePlacements.find(p => p.imageUrl === images[current])
          return shown && <PlacementInfoPanel placement={shown} isViewerOpen={isViewerOpen} />
        }}
      />

      <div className="flex min-w-0 flex-1 flex-wrap items-start gap-2">
        {assignments.map(a => {
          const item = orderItems.find(i => i._id === a.productItemId)
          if (!item) return null
          return (
            <div key={a.id} className="relative">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeAssignment(orderId, imageUrl, a.id)}
                className="absolute -right-2 -top-2 z-10 size-5 rounded-full bg-destructive text-white hover:bg-destructive/90 hover:text-white"
              >
                <X className="size-3" />
              </Button>
              <ProductItemCard
                item={{ ...item, quantity: a.quantity }}
                task={task}
                imageUrl={imageUrl}
                assignmentId={a.id}
              />
            </div>
          )
        })}

        <MyPopover
          align="start"
          open={assignOpen}
          onOpenChange={setAssignOpen}
          trigger={
            <Button variant="outline" size="icon" className="size-9 shrink-0 shadow-none">
              <Plus className="size-4" />
            </Button>
          }
          content={
            <AssignProductForm
              products={availableProducts}
              actionSubmit={(productId, quantity) => {
                addAssignment(orderId, imageUrl, productId, quantity)
                setAssignOpen(false)
              }}
            />
          }
        />
      </div>
    </div>
  )
}
