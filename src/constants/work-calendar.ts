import { type Doc } from 'convex/_generated/dataModel'

export type WorkCalendarType = Doc<'workCalendar'>['type']

// Order is the order of the type chips.
export const WORK_CALENDAR_TYPES: {
  value: WorkCalendarType
  label: string
  statLabel: string
  dotClass: string
}[] = [
  { value: 'workday',  label: 'Робочий',         statLabel: 'Робочі вихідні',  dotClass: 'bg-status-done-dot' },
  { value: 'day_off',  label: 'Вихідний',        statLabel: 'Вихідних',        dotClass: 'bg-fg-subtle' },
  { value: 'vacation', label: 'Відпустка',       statLabel: 'Відпустка',       dotClass: 'bg-status-new-dot' },
  { value: 'sick',     label: 'Лікарняний',      statLabel: 'Лікарняний',      dotClass: 'bg-destructive' },
  { value: 'unpaid',   label: 'За свій рахунок', statLabel: 'За свій рахунок', dotClass: 'bg-status-sent-dot' },
]

export const WORK_CALENDAR_TYPE_MAP = Object.fromEntries(WORK_CALENDAR_TYPES.map(t => [t.value, t])) as
  Record<WorkCalendarType, (typeof WORK_CALENDAR_TYPES)[number]>
