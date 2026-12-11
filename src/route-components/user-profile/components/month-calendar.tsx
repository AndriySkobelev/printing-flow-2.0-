import { useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { type Doc } from 'convex/_generated/dataModel'
import { Button } from '@/components/ui/button'
import { WORK_CALENDAR_TYPES, WORK_CALENDAR_TYPE_MAP } from '@/constants/work-calendar'
import { cn } from '@/lib/utils'
import {
  entryOn, fmtDayNumber, fmtMonth, isWeekend, monthEnd, monthGrid, monthStart, shiftMonth,
  type DayRange,
} from '../helpers'

const WEEKDAYS = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'нд']

type Props = {
  month: number
  onMonthChange: (month: number) => void
  entries: Doc<'workCalendar'>[]
  selection: DayRange | null
  onSelect: (range: DayRange) => void
  today: number
}

export const MonthCalendar = ({ month, onMonthChange, entries, selection, onSelect, today }: Props) => {
  const anchor = useRef<number | null>(null)
  const first  = monthStart(month)
  const last   = monthEnd(month)

  // Click picks a day, dragging across days picks a period (mouse or touch).
  const dayAt = (x: number, y: number) => {
    const el = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-day]')
    return el ? Number(el.dataset.day) : null
  }
  const extendTo = (day: number | null) => {
    if (anchor.current == null || day == null) return
    onSelect({ from: Math.min(anchor.current, day), to: Math.max(anchor.current, day) })
  }

  return (
    <div className="flex flex-col">
      <div className="mb-3.5 flex items-center justify-between">
        <span className="text-section-title">{fmtMonth(month)}</span>
        <div className="flex gap-1 text-muted-foreground">
          <Button variant="ghost" size="icon" className="size-7" onClick={() => onMonthChange(shiftMonth(month, -1))}>
            <ChevronLeft />
          </Button>
          <Button variant="ghost" size="icon" className="size-7" onClick={() => onMonthChange(shiftMonth(month, 1))}>
            <ChevronRight />
          </Button>
        </div>
      </div>

      <div className="mb-1 grid grid-cols-7 gap-1 text-center text-[11px] text-fg-subtle">
        {WEEKDAYS.map(d => <span key={d}>{d}</span>)}
      </div>

      <div
        className="grid touch-none grid-cols-7 gap-1 select-none"
        onPointerDown={(e) => {
          const day = dayAt(e.clientX, e.clientY)
          if (day == null || day < first || day > last) return
          anchor.current = day
          extendTo(day)
        }}
        onPointerMove={(e) => {
          if (anchor.current == null) return
          const day = dayAt(e.clientX, e.clientY)
          if (day != null && day >= first && day <= last) extendTo(day)
        }}
        onPointerUp={() => { anchor.current = null }}
        onPointerLeave={() => { anchor.current = null }}
      >
        {monthGrid(month).map(day => {
          const outside  = day < first || day > last
          const selected = !outside && !!selection && day >= selection.from && day <= selection.to
          const isToday  = day === today
          const entry    = outside ? undefined : entryOn(entries, day)

          return (
            <Button
              key={day}
              type="button"
              variant="ghost"
              data-day={day}
              disabled={outside}
              onClick={(e) => { if (e.detail === 0) onSelect({ from: day, to: day }) }}
              className={cn(
                'h-11 flex-col gap-[3px] rounded-md p-0 text-[13.5px] font-normal tabular-nums',
                isWeekend(day) ? 'text-fg-subtle' : 'text-foreground',
                outside && 'text-fg-subtle/50 disabled:opacity-100',
                isToday && 'font-semibold ring-[1.5px] ring-primary ring-inset',
                selected && 'bg-primary font-semibold text-primary-foreground ring-0 hover:bg-primary hover:text-primary-foreground',
              )}
            >
              <span>{fmtDayNumber(day)}</span>
              <span className={cn(
                'size-1 rounded-full',
                entry && !selected ? WORK_CALENDAR_TYPE_MAP[entry.type].dotClass : 'bg-transparent',
              )} />
            </Button>
          )
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
        {WORK_CALENDAR_TYPES.map(t => (
          <span key={t.value} className="flex items-center gap-1.5">
            <span className={cn('size-1.5 rounded-full', t.dotClass)} />
            {t.label}
          </span>
        ))}
      </div>
    </div>
  )
}
