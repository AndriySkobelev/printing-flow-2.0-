import { type ProductGroup, type ProgressItem } from '../types'
import { ColorLabel } from './color-label'
import { SizeCell } from './size-cell'

type Props = {
  group: ProductGroup
  onOpen: (item: ProgressItem) => void
}

export const SizeTiles = ({ group, onOpen }: Props) => (
  <div className="flex flex-col">
    {group.colors.map(row => (
      <div key={row.color} className="flex flex-col gap-2.5 border-t border-divider px-3.5 py-3">
        <div className="flex items-start justify-between gap-3">
          <ColorLabel row={row} />
          <span className="shrink-0 text-[13px] tabular-nums">
            <b className="font-medium">{row.done}</b>
            <span className="text-fg-subtle"> / {row.total}</span>
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {group.sizes.flatMap(size => row.cells[size] ?? []).map(item => (
            <SizeCell key={item._id} item={item} showSize onOpen={onOpen} />
          ))}
        </div>
      </div>
    ))}
  </div>
)
