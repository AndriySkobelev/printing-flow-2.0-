import { useRef, useState } from 'react'
import { type ImagePlacement } from '../types'
import { compareSizes } from '../utils'
import { ScrollHintButton } from './scroll-hint-button'

const VISIBLE_ROWS = 3
const ROW_HEIGHT = 40

// Shows three sizes at a time; scrolling snaps to whole rows.
export const PlacementTable = ({ placement }: { placement: ImagePlacement }) => {
  const sizes = [...new Set(placement.elements.flatMap(e => e.sizes.map(s => s.size)))].sort(compareSizes)
  const columns = { gridTemplateColumns: `3.5rem repeat(${placement.elements.length}, 5rem)` }
  const isScrollable = sizes.length > VISIBLE_ROWS

  const listRef = useRef<HTMLDivElement>(null)
  const [canScroll, setCanScroll] = useState({ up: false, down: isScrollable })

  const handleScroll = () => {
    const el = listRef.current
    if (!el) return
    // A pixel of slack: scrollTop is fractional on high-density screens.
    const up = el.scrollTop > 1
    const down = el.scrollTop + el.clientHeight < el.scrollHeight - 1
    setCanScroll(prev => (prev.up === up && prev.down === down ? prev : { up, down }))
  }

  const scrollRows = (rows: number) => listRef.current?.scrollBy({ top: rows * ROW_HEIGHT, behavior: 'smooth' })

  return (
    <div className="flex flex-col">
      <div className="flex h-8 items-center justify-between gap-4 px-3">
        <span className="truncate text-sm font-semibold text-foreground">{placement.productName}</span>
        <span className="shrink-0 text-xs text-muted-foreground">см</span>
      </div>
      <div className="overflow-x-auto">
        <div className="w-max min-w-full">
          <div style={columns} className="grid h-7 text-center text-xs font-medium text-muted-foreground">
            <ScrollHintButton direction="up" isVisible={canScroll.up} onClick={() => scrollRows(-1)} />
            {placement.elements.map(element => (
              <span key={element.name} className="truncate border-b border-border px-1 leading-7">{element.name}</span>
            ))}
          </div>
          <div
            ref={listRef}
            onScroll={handleScroll}
            style={{ maxHeight: VISIBLE_ROWS * ROW_HEIGHT }}
            className="snap-y snap-mandatory overflow-y-auto overscroll-contain [scrollbar-width:none]"
          >
            {sizes.map(size => (
              <div
                key={size}
                style={{ ...columns, height: ROW_HEIGHT }}
                className="group grid snap-start text-center text-base text-foreground tabular-nums"
              >
                <span className="flex items-center justify-center text-sm font-semibold">{size}</span>
                {placement.elements.map(element => (
                  <span key={element.name} className="flex items-center justify-center border-b border-divider group-last:border-b-0">
                    {element.sizes.find(s => s.size === size)?.cm ?? '—'}
                  </span>
                ))}
              </div>
            ))}
          </div>
          {isScrollable && <ScrollHintButton direction="down" isVisible={canScroll.down} onClick={() => scrollRows(1)} />}
        </div>
      </div>
    </div>
  )
}
