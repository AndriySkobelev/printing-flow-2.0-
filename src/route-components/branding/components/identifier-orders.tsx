import { Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { type BrandingTask } from '../types'
import { IdentifierOrderCard } from './identifier-order-card'

type Props = {
  current: BrandingTask
  found: BrandingTask[]
  query: string
  onQueryChange: (query: string) => void
  onSelect: (id: string) => void
}

const ordersWord = (n: number) => {
  const m10 = n % 10, m100 = n % 100
  if (m10 === 1 && m100 !== 11) return 'замовлення'
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'замовлення'
  return 'замовлень'
}

export const IdentifierOrders = ({ current, found, query, onQueryChange, onSelect }: Props) => (
  <div className="flex flex-col gap-3">
    <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-4">
      <div className="relative md:w-[340px]">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-subtle" />
        <Input
          value={query}
          onChange={e => onQueryChange(e.target.value)}
          placeholder="Ідентифікатор"
          className="h-10 bg-card pr-9 pl-9 shadow-none md:h-9"
        />
        {query && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onQueryChange('')}
            className="absolute top-1/2 right-1 size-7 -translate-y-1/2 text-fg-subtle"
          >
            <X className="size-3.5" />
          </Button>
        )}
      </div>
      {query.trim() && (
        <span className="text-xs text-muted-foreground">
          Знайдено <b className="font-semibold text-foreground">{found.length}</b> {ordersWord(found.length)}
        </span>
      )}
    </div>

    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
      {found.map(task => (
        <IdentifierOrderCard key={task._id} task={task} current={current} onSelect={onSelect} />
      ))}
    </div>
  </div>
)
