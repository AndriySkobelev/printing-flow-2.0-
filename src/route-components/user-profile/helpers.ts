import { addMonths, endOfMonth, format, startOfMonth } from 'date-fns'
import { uk } from 'date-fns/locale'
import { UTCDate } from '@date-fns/utc'
import { type Doc } from 'convex/_generated/dataModel'
import { type WorkCalendarType } from '@/constants/work-calendar'

// All days here are UTC midnight ms, like the stored entries.
export const DAY_MS = 24 * 60 * 60 * 1000

export type DayRange = { from: number; to: number }

export const dayStart = (ms: number) => Math.floor(ms / DAY_MS) * DAY_MS

// The local calendar day, as UTC midnight.
export const localDayMs = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())

export const monthStart = (ms: number) => startOfMonth(new UTCDate(ms)).getTime()
export const monthEnd   = (ms: number) => dayStart(endOfMonth(new UTCDate(ms)).getTime())
export const shiftMonth = (ms: number, by: number) => addMonths(new UTCDate(ms), by).getTime()

export const isWeekend = (ms: number) => {
  const weekday = new UTCDate(ms).getDay()
  return weekday === 0 || weekday === 6
}

// Whole weeks, Monday first, covering the month.
export const monthGrid = (month: number) => {
  const first  = monthStart(month)
  const last   = monthEnd(month)
  const before = (new UTCDate(first).getDay() + 6) % 7
  const after  = 6 - ((new UTCDate(last).getDay() + 6) % 7)
  const days: number[] = []
  for (let d = first - before * DAY_MS; d <= last + after * DAY_MS; d += DAY_MS) days.push(d)
  return days
}

const fmt = (ms: number, pattern: string) => format(new UTCDate(ms), pattern, { locale: uk })
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export const fmtMonth = (ms: number) => capitalize(fmt(ms, 'LLLL yyyy'))
export const fmtDayNumber = (ms: number) => fmt(ms, 'd')

export const fmtRange = ({ from, to }: DayRange) => {
  if (from === to) return fmt(from, 'd MMMM, EEEE')
  if (fmt(from, 'M') === fmt(to, 'M')) return `${fmt(from, 'd')} – ${fmt(to, 'd MMMM')}`
  return `${fmt(from, 'd MMM')} – ${fmt(to, 'd MMM')}`
}

export const fmtPeriod = (from: number, to: number) =>
  from === to ? fmt(from, 'd MMM') : `${fmt(from, 'd MMM')} – ${fmt(to, 'd MMM')}`

export const entryOn = (entries: Doc<'workCalendar'>[], day: number) =>
  entries.filter(e => e.from <= day && e.to >= day).at(-1)

// Per-day counts inside `from`–`to`: worked days (Mon–Fri or a marked workday,
// not absent) and days of each entry type.
export const summarizeMonth = (entries: Doc<'workCalendar'>[], from: number, to: number) => {
  const byType: Partial<Record<WorkCalendarType, number>> = {}
  let worked = 0
  for (let day = from; day <= to; day += DAY_MS) {
    const onDay  = entries.filter(e => e.from <= day && e.to >= day)
    const absent = onDay.some(e => e.type !== 'workday')
    const extra  = onDay.some(e => e.type === 'workday')
    for (const e of onDay) byType[e.type] = (byType[e.type] ?? 0) + 1
    if (!absent && (!isWeekend(day) || extra)) worked++
  }
  return { worked, byType }
}
