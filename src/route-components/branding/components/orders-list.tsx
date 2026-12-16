import { useState } from 'react'
import { cn } from '@/lib/utils'
import { getTaskTotals } from '../utils'
import { getTaskPriority } from '../priority-rules'
import { type BrandingTask } from '../types'
import { OrderRow } from './order-row'
import { OrdersToolbar, type OrdersView } from './orders-toolbar'

type Props = {
  tasks: BrandingTask[]
  selectedId: string | null
  onSelect: (id: string) => void
}

export const OrdersList = ({ tasks, selectedId, onSelect }: Props) => {
  const [search, setSearch] = useState('')
  const [view, setView] = useState<OrdersView>('list')

  const q = search.trim().toLowerCase()
  const filtered = tasks
    .filter(t =>
      !q ||
      t.keycrmOrderId.toLowerCase().includes(q) ||
      (t.identifierName ?? '').toLowerCase().includes(q) ||
      (t.keycrmManager ?? '').toLowerCase().includes(q)
    )
    .sort((a, b) => Number(getTaskTotals(a).isDone) - Number(getTaskTotals(b).isDone))

  return (
    <div className="flex h-full flex-col overflow-hidden md:rounded-xl md:border md:border-border md:bg-card">
      <div className="flex flex-col gap-3 px-1 pt-1 pb-3 md:p-3">
        <h1 className="text-page-title md:hidden">Брендування</h1>
        <OrdersToolbar search={search} view={view} onSearch={setSearch} onViewChange={setView} />
      </div>

      <div className="flex-1 overflow-y-auto rounded-xl border border-border bg-card p-1 md:rounded-none md:border-0 md:bg-transparent md:px-2 md:pt-0">
        {filtered.length === 0 && (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {search ? 'Нічого не знайдено' : 'Немає задач'}
          </p>
        )}

        <div className={cn(view === 'grid' ? 'grid grid-cols-2 gap-1' : 'flex flex-col gap-0.5')}>
          {filtered.map(task => (
            <OrderRow
              key={task._id}
              task={task}
              priority={getTaskPriority(task)}
              isSelected={selectedId === task._id}
              compact={view === 'grid'}
              onSelect={onSelect}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
