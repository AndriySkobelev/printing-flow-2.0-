import { Search, LayoutList, LayoutGrid } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export type OrdersView = 'list' | 'grid'

type Props = {
  search: string
  view: OrdersView
  onSearch: (v: string) => void
  onViewChange: (v: OrdersView) => void
}

export const OrdersToolbar = ({ search, view, onSearch, onViewChange }: Props) => (
  <div className="flex items-center gap-1.5">
    <div className="relative flex-1">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-subtle" />
      <Input
        value={search}
        onChange={e => onSearch(e.target.value)}
        placeholder="Номер або ідентифікатор"
        className="h-10 border-0 bg-chip-strong pl-9 shadow-none md:h-9 md:bg-chip"
      />
    </div>
    <Button
      size="icon"
      variant={view === 'list' ? 'secondary' : 'ghost'}
      className="size-9 shrink-0"
      onClick={() => onViewChange('list')}
    >
      <LayoutList className="size-4" />
    </Button>
    <Button
      size="icon"
      variant={view === 'grid' ? 'secondary' : 'ghost'}
      className="size-9 shrink-0"
      onClick={() => onViewChange('grid')}
    >
      <LayoutGrid className="size-4" />
    </Button>
  </div>
)
