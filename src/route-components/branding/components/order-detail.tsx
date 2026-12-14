import { useMemo } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useBrandingGroupsStore } from '../store'
import { getTaskTotals, withProgress } from '../utils'
import { type BrandingTask } from '../types'
import { DetailHeader } from './detail-header'
import { OrderProgress } from './order-progress'
import { ImagesSection } from './images-section'
import { ImageGroupsSection } from './image-groups-section'
import { ProductsList } from './products-list'
import { LogsTable } from './logs-table'
import { TabLabel } from './tab-label'

type Props = {
  task: BrandingTask
  onBack: () => void
}

export const OrderDetail = ({ task, onBack }: Props) => {
  const advanced = useBrandingGroupsStore(s => s.advancedByOrder[task._id] ?? false)
  const { done, total } = getTaskTotals(task)
  const items = useMemo(() => withProgress(task.orderItems, task.logs), [task.orderItems, task.logs])
  const files = task.attachedFiles ?? []

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-surface-page md:rounded-xl md:border md:border-border md:bg-card">
      <DetailHeader task={task} onBack={onBack} />

      <div className="flex flex-col gap-4 border-b border-divider px-4 pt-3 pb-4 md:flex-row md:items-start md:gap-7 md:px-5">
        {!advanced && <ImagesSection files={files} className="px-0" thumbClassName="size-[70px]" />}
        <OrderProgress productionOrderId={task.productionOrderId} done={done} total={total} />
      </div>

      <Tabs defaultValue="products" className="flex-1 gap-0">
        <div className="px-4 pt-3 md:px-5">
          <TabsList className="h-10 w-full bg-chip-strong md:w-fit">
            <TabsTrigger value="products" className="px-4"><TabLabel label="Товари" count={total} /></TabsTrigger>
            <TabsTrigger value="history" className="px-4"><TabLabel label="Історія" count={task.logs.length} /></TabsTrigger>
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
      </Tabs>
    </div>
  )
}
