import { useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { type ImagePlacement } from '../types'
import { compareSizes } from '../utils'
import { ScrollHintButton } from './scroll-hint-button'

const VISIBLE_ROWS = 3
const ROW_HEIGHT = 44
const LARGE_ROW_HEIGHT = 52

type Props = {
  placement: ImagePlacement
  showAll?: boolean
}

// Shows three sizes at a time unless showAll; scrolling snaps to whole rows.
export const PlacementTable = ({ placement, showAll = false }: Props) => {
  const sizes = [...new Set(placement.elements.flatMap(e => e.sizes.map(s => s.size)))].sort(compareSizes)
  const rowHeight = showAll ? LARGE_ROW_HEIGHT : ROW_HEIGHT
  const columns = {
    gridTemplateColumns: showAll
      ? `5rem repeat(${placement.elements.length}, minmax(6rem, 1fr))`
      : `3.5rem repeat(${placement.elements.length}, minmax(4.5rem, 1fr))`,
  }
  const isScrollable = !showAll && sizes.length > VISIBLE_ROWS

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

  const scrollRows = (rows: number) => listRef.current?.scrollBy({ top: rows * rowHeight, behavior: 'smooth' })

  return (
    <div className={cn('flex flex-col', showAll ? 'p-4' : 'p-2')}>
      <div className={cn('flex items-center justify-between gap-4 px-2', showAll ? 'pb-4' : 'pb-2')}>
        <div className="flex min-w-0 flex-col">
          <span className="text-xs text-muted-foreground">Розмірна сітка</span>
          <span className={cn('truncate font-semibold text-foreground', showAll ? 'text-lg' : 'text-sm')}>{placement.productName}</span>
        </div>
        <span className="shrink-0 rounded-full bg-status-new px-3 py-1 text-xs font-semibold text-foreground">см</span>
      </div>
      <div className="overflow-x-auto">
        <div className="w-max min-w-full">
          <div style={columns} className="grid min-h-7 items-center pb-1 text-center text-xs font-medium text-muted-foreground">
            <ScrollHintButton direction="up" isVisible={canScroll.up} onClick={() => scrollRows(-1)} />
            {placement.elements.map(element => (
              <span key={element.name} className="truncate px-1">{element.name}</span>
            ))}
          </div>
          <div
            ref={listRef}
            onScroll={handleScroll}
            style={showAll ? undefined : { maxHeight: VISIBLE_ROWS * rowHeight }}
            className={showAll ? undefined : 'snap-y snap-mandatory overflow-y-auto overscroll-contain [scrollbar-width:none]'}
          >
            {sizes.map(size => (
              <div
                key={size}
                style={{ ...columns, height: rowHeight }}
                className={cn(
                  'grid snap-start items-center rounded-lg text-center font-semibold text-foreground tabular-nums odd:bg-surface-input',
                  showAll ? 'text-lg' : 'text-base',
                )}
              >
                <span
                  className={cn(
                    'mx-auto flex min-w-10 items-center justify-center rounded-md bg-primary px-2 text-primary-foreground',
                    showAll ? 'h-8 min-w-12 text-sm' : 'h-7 text-xs',
                  )}
                >
                  {size}
                </span>
                {placement.elements.map(element => (
                  <span key={element.name}>
                    {element.sizes.find(s => s.size === size)?.cm ?? <span className="font-normal text-fg-subtle">—</span>}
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
