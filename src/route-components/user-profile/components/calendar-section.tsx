import { useMemo, useState } from 'react'
import { startOfToday } from 'date-fns'
import { SettingsSection } from '@/components/settings/settings-section'
import { WORK_CALENDAR_TYPES, type WorkCalendarType } from '@/constants/work-calendar'
import { MonthCalendar } from './month-calendar'
import { MonthStat } from './month-stat'
import { WorkCalendarList } from './work-calendar-list'
import { WorkDayForm, type WorkDayFormType } from '../forms/work-day-form'
import { entryOn, fmtRange, isWeekend, localDayMs, monthEnd, monthStart, summarizeMonth, type DayRange } from '../helpers'
import { useSetWorkCalendarDays } from '../actions'
import { useGetWorkCalendar } from '../queries'
import { type SectionProps } from '../types'

export const CalendarSection = ({ user, isSelf, canEdit }: SectionProps) => {
  const canManage = isSelf || canEdit
  const today = localDayMs(startOfToday())
  const [month, setMonth] = useState(() => monthStart(today))
  const [selection, setSelection] = useState<DayRange | null>({ from: today, to: today })

  const from = monthStart(month)
  const to   = monthEnd(month)
  const { data: entries = [] } = useGetWorkCalendar(user._id, from, to)
  const { mutate: setDays, isPending } = useSetWorkCalendarDays()

  const summary = useMemo(() => summarizeMonth(entries, from, to), [entries, from, to])

  const selected = selection && entryOn(entries, selection.from)
  const covers   = !!selected && !!selection && selected.to >= selection.to
  const defaultType: WorkCalendarType = covers
    ? selected.type
    : selection && selection.from === selection.to && isWeekend(selection.from) ? 'day_off' : 'workday'

  const handleSave = (values: WorkDayFormType) => {
    if (!selection) return
    setDays({ userId: user._id, ...selection, ...values })
  }

  return (
    <SettingsSection>
      <div className="flex flex-col lg:flex-row">
        <div className="shrink-0 px-4 py-5 md:px-6 lg:w-100">
          <MonthCalendar
            month={month}
            onMonthChange={setMonth}
            entries={entries}
            selection={selection}
            onSelect={setSelection}
            today={today}
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-5 border-t border-divider px-4 py-5 md:px-6 lg:border-t-0 lg:border-l">
          <div className="flex flex-wrap gap-x-7 gap-y-3">
            <MonthStat label="Робочих днів" value={summary.worked} />
            {WORK_CALENDAR_TYPES.filter(t => summary.byType[t.value]).map(t => (
              <MonthStat key={t.value} label={t.statLabel} value={summary.byType[t.value]!} />
            ))}
          </div>

          {selection && (
            <>
              <div className="h-px bg-divider" />
              <WorkDayForm
                key={`${selection.from}-${selection.to}-${selected?._id ?? ''}`}
                title={fmtRange(selection)}
                defaultValues={{ type: defaultType, note: covers ? selected.note ?? '' : '' }}
                readOnly={!canManage}
                isPending={isPending}
                onSubmit={handleSave}
                onCancel={() => setSelection(null)}
              />
            </>
          )}

          <div className="h-px bg-divider" />
          <WorkCalendarList entries={entries} canManage={canManage} />
        </div>
      </div>
    </SettingsSection>
  )
}
