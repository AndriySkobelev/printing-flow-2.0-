import { differenceInCalendarDays } from 'date-fns'
import { UTCDate } from '@date-fns/utc'
import { getTaskTotals } from './utils'
import { type BrandingTask, type Priority } from './types'

export type PriorityContext = {
  task: BrandingTask
  daysLeft: number | null
  isDone: boolean
}

type PriorityRule = {
  name: string
  priority: Priority
  when: (ctx: PriorityContext) => boolean
}

// The highest priority among matching rules wins; no match means low.
export const PRIORITY_RULES: PriorityRule[] = [
  {
    name: 'Дедлайн минув або завтра',
    priority: 'high',
    when: ({ daysLeft, isDone }) => !isDone && daysLeft !== null && daysLeft <= 1,
  },
  {
    name: 'До дедлайну 2–3 дні',
    priority: 'medium',
    when: ({ daysLeft, isDone }) => !isDone && daysLeft !== null && daysLeft <= 3,
  },
]

const RANK: Record<Priority, number> = { low: 0, medium: 1, high: 2 }

export const getTaskPriority = (task: BrandingTask, now = new UTCDate()): Priority => {
  const ctx: PriorityContext = {
    task,
    daysLeft: task.endDate ? differenceInCalendarDays(new UTCDate(task.endDate), now) : null,
    isDone: getTaskTotals(task).isDone,
  }

  return PRIORITY_RULES
    .filter(rule => rule.when(ctx))
    .reduce<Priority>((best, rule) => (RANK[rule.priority] > RANK[best] ? rule.priority : best), 'low')
}
