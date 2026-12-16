import { useMemo, useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useBrandingGroupsStore } from '../store'
import { findByIdentifier, getTaskTotals, withProgress } from '../utils'
import { type BrandingTask } from '../types'
import { DetailHeader } from './detail-header'
import { OrderProgress } from './order-progress'
import { ImagesSection } from './images-section'
import { AddImageTile } from './add-image-tile'
import { ImageGroupsSection } from './image-groups-section'
import { ProductsList } from './products-list'
import { LogsTable } from './logs-table'
import { TabLabel } from './tab-label'
import { IdentifierOrders } from './identifier-orders'
import { PlacementButton } from './placement-button'
import { PlacementInfoPopover } from './placement-info-popover'
import { usePlacementDialog } from '../use-placement-dialog'

type Props = {
  task: BrandingTask
  tasks: BrandingTask[]
  onBack: () => void
}

export const OrderDetail = ({ task, tasks, onBack }: Props) => {
  const advanced = useBrandingGroupsStore(s => s.advancedByOrder[task._id] ?? false)
  const [identifierQuery, setIdentifierQuery] = useState(task.identifierName ?? '')
  const { done, total } = getTaskTotals(task)
  const items = useMemo(() => withProgress(task.orderItems, task.logs), [task.orderItems, task.logs])
  const found = useMemo(() => findByIdentifier(tasks, identifierQuery, task._id), [tasks, identifierQuery, task._id])
  const files = task.attachedFiles ?? []
  const openPlacement = usePlacementDialog(task._id)

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-surface-page md:rounded-xl md:border md:border-border md:bg-card">
      <DetailHeader task={task} onBack={onBack} />

      <div className="flex flex-col gap-4 border-b border-divider px-4 pt-3 pb-4 md:flex-row md:items-start md:gap-7 md:px-5">
        <div className="flex min-w-0 gap-2">
          <AddImageTile productionOrderId={task.productionOrderId} onPlacement={() => openPlacement()} />
          {!advanced && (
            <ImagesSection
              files={files}
              className="min-w-0 px-0"
              thumbClassName="size-[70px]"
              renderOverlay={url => (
                <PlacementButton
                  isFilled={task.imagePlacements.some(p => p.imageUrl === url)}
                  onClick={() => openPlacement(url)}
                  className="absolute top-0 right-0"
                />
              )}
              renderLightboxExtra={url => {
                const placement = task.imagePlacements.find(p => p.imageUrl === url)
                return placement && <PlacementInfoPopover placement={placement} />
              }}
            />
          )}
        </div>
        <OrderProgress productionOrderId={task.productionOrderId} done={done} total={total} />
      </div>

      <Tabs defaultValue="products" className="flex-1 gap-0">
        <div className="px-4 pt-3 md:px-5">
          <TabsList className="h-10 w-full bg-chip-strong md:w-fit">
            <TabsTrigger value="products" className="px-2 md:px-4"><TabLabel label="Товари" count={total} /></TabsTrigger>
            <TabsTrigger value="history" className="px-2 md:px-4"><TabLabel label="Історія" count={task.logs.length} /></TabsTrigger>
            <TabsTrigger value="identifier" className="px-2 md:px-4">
              <TabLabel
                label={<><span className="md:hidden">Ідентифікатор</span><span className="hidden md:inline">За ідентифікатором</span></>}
                count={found.length}
              />
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="products" className="px-4 pt-3 pb-6 md:px-5 md:pt-4">
          {advanced
            ? <ImageGroupsSection task={task} files={files} orderItems={items} />
            : <ProductsList key={task._id} task={task} items={items} />}
        </TabsContent>

        <TabsContent value="history" className="px-4 pt-3 pb-6 md:px-5 md:pt-4">
          <LogsTable logs={task.logs} orderItems={task.orderItems} />
        </TabsContent>

        <TabsContent value="identifier" className="px-4 pt-3 pb-6 md:px-5 md:pt-4">
          <IdentifierOrders
            current={task}
            found={found}
            query={identifierQuery}
            onQueryChange={setIdentifierQuery}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
