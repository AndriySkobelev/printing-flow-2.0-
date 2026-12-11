import { Trash2 } from 'lucide-react'
import { type Doc } from 'convex/_generated/dataModel'
import { Button } from '@/components/ui/button'
import { WORK_CALENDAR_TYPE_MAP } from '@/constants/work-calendar'
import { cn } from '@/lib/utils'
import { fmtPeriod } from '../helpers'
import { useDeleteWorkCalendarEntry } from '../actions'

type Props = {
  entries: Doc<'workCalendar'>[]
  canManage: boolean
}

export const WorkCalendarList = ({ entries, canManage }: Props) => {
  const { mutate: remove, isPending } = useDeleteWorkCalendarEntry()

  if (!entries.length) return <span className="text-[13px] text-fg-subtle">Записів за цей місяць немає</span>

  return (
    <div className="flex flex-col divide-y divide-divider">
      {entries.map(entry => {
        const type = WORK_CALENDAR_TYPE_MAP[entry.type]
        return (
          <div key={entry._id} className="flex items-center gap-3 py-2.5">
            <span className={cn('size-1.5 shrink-0 rounded-full', type.dotClass)} />
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-baseline gap-2 text-[13px]">
                <span className="font-medium tabular-nums">{fmtPeriod(entry.from, entry.to)}</span>
                <span className="text-fg-secondary">{type.label}</span>
              </div>
              {entry.note && <span className="truncate text-xs text-muted-foreground">{entry.note}</span>}
            </div>
            {canManage && (
              <Button
                variant="ghost"
                size="icon-sm"
                className="size-7 shrink-0 text-fg-subtle hover:bg-transparent hover:text-destructive"
                disabled={isPending}
                onClick={() => remove({ id: entry._id })}
              >
                <Trash2 size={14} />
              </Button>
            )}
          </div>
        )
      })}
    </div>
  )
}
