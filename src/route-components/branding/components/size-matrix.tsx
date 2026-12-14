import { type ProductGroup, type ProgressItem } from '../types'
import { ColorLabel } from './color-label'
import { SizeCell } from './size-cell'

type Props = {
  group: ProductGroup
  onOpen: (item: ProgressItem) => void
}

export const SizeMatrix = ({ group, onOpen }: Props) => (
  <div className="overflow-x-auto rounded-lg border border-border">
    <div className="min-w-fit">
      <div className="flex items-center border-b border-track bg-surface-page px-4 py-2">
        <span className="text-label w-[260px] shrink-0">Колір</span>
        {group.sizes.map(size => (
          <span key={size} className="w-[84px] shrink-0 text-center text-xs font-semibold text-fg-secondary">{size}</span>
        ))}
        <span className="text-label ml-auto pl-4">Разом</span>
      </div>

      {group.colors.map(row => (
        <div key={row.color} className="flex items-center border-b border-divider px-4 py-2 last:border-b-0">
          <div className="w-[260px] shrink-0 pr-3">
            <ColorLabel row={row} />
          </div>
          {group.sizes.map(size => (
            <div key={size} className="flex w-[84px] shrink-0 flex-col items-center gap-1.5">
              {row.cells[size]?.map(item => <SizeCell key={item._id} item={item} onOpen={onOpen} />)}
            </div>
          ))}
          <span className="ml-auto pl-4 text-[13px] tabular-nums">
            <b className="font-medium">{row.done}</b>
            <span className="text-fg-subtle"> / {row.total}</span>
          </span>
        </div>
      ))}
    </div>
  </div>
)
