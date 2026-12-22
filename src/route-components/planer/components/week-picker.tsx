import { useState } from 'react'
import { UTCDate } from '@date-fns/utc'
import { CalendarDays } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { MyPopover } from '@/components/my-popover'

type Props = {
  value:    UTCDate
  onChange: (date: UTCDate) => void
}

// The phone's stand-in for the week arrows: any picked day opens its week. The
// calendar works in local dates, so the y/m/d are carried over as-is.
export const WeekPicker = ({ value, onChange }: Props) => {
  const [isOpen, setIsOpen] = useState(false)
  const selected = new Date(value.getFullYear(), value.getMonth(), value.getDate())

  return (
    <MyPopover
      align="end"
      open={isOpen}
      onOpenChange={setIsOpen}
      trigger={
        <Button type="button" variant="outline" aria-label="Обрати тиждень" className="size-11 rounded-lg bg-card">
          <CalendarDays className="size-5" />
        </Button>
      }
      content={
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected}
          weekStartsOn={1}
          onSelect={d => {
            if (!d) return
            onChange(new UTCDate(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())))
            setIsOpen(false)
          }}
        />
      }
    />
  )
}
