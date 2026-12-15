import { useEffect, useState } from 'react'
import { preloadFormFields } from '@/components/main-form'
import { useBrandingTasks } from './queries'
import { OrdersList } from './components/orders-list'
import { OrderDetail } from './components/order-detail'
import { EmptyDetail } from './components/empty-detail'

export type { BrandingTask } from './types'

export const BrandingPage = () => {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const { data: tasks = [] } = useBrandingTasks()

  useEffect(() => {
    preloadFormFields(['FormInputNumber', 'TextAreaField', 'FormTextField', 'FormSelect'])
  }, [])

  const selectedTask = tasks.find(t => t._id === selectedId) ?? null

  return (
    <div className="relative h-full overflow-hidden md:flex md:gap-3 md:overflow-visible md:p-3">
      <div
        style={{ transform: selectedId ? 'translateX(-50%)' : 'translateX(0)' }}
        className="flex h-full w-[200%] transition-transform duration-300 ease-in-out md:contents"
      >
        <div className="h-full w-1/2 p-3 md:w-[300px] md:shrink-0 md:p-0">
          <OrdersList tasks={tasks} selectedId={selectedId} onSelect={setSelectedId} />
        </div>

        <div className="h-full w-1/2 md:min-w-0 md:flex-1">
          {selectedTask
            ? (
              <OrderDetail
                key={selectedTask._id}
                task={selectedTask}
                tasks={tasks}
                onBack={() => setSelectedId(null)}
                onSelect={setSelectedId}
              />
            )
            : <EmptyDetail />}
        </div>
      </div>
    </div>
  )
}
