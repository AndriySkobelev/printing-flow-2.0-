import { v } from 'convex/values'
import { query, mutation, internalMutation, type QueryCtx } from '../_generated/server'
import { type Doc, type Id } from '../_generated/dataModel'
import { getAuthUserId } from '@convex-dev/auth/server'
import { can, getUserPages } from '../lib/roles'
import { workCalendarTypeValidator } from '../schema'
import { withRole } from './roles'

const DAY_MS = 24 * 60 * 60 * 1000
const utcDayStart = (ms: number) => Math.floor(ms / DAY_MS) * DAY_MS
const PLANNER_ROLES = ['super_admin', 'admin', 'manager']

const isWeekday = (day: number) => {
  const weekday = new Date(day).getUTCDay()
  return weekday !== 0 && weekday !== 6
}

const isAbsence = (entry: Doc<'workCalendar'>) => entry.type !== 'workday'

const getMe = async (ctx: QueryCtx) => {
  const userId = await getAuthUserId(ctx)
  const me     = userId ? await ctx.db.get(userId) : null
  if (!me) throw new Error('Not authenticated')
  return withRole(ctx, me)
}

export const requirePlanner = async (ctx: QueryCtx) => {
  const me = await getMe(ctx)
  if (!PLANNER_ROLES.includes(me.role ?? '')) throw new Error('Forbidden')
  return me._id
}

// The user's own calendar, or someone else's for planners and user managers.
const requireCalendarAccess = async (ctx: QueryCtx, userId: Id<'users'>, action: 'view' | 'edit') => {
  const me = await getMe(ctx)
  const allowed = me._id === userId
    || PLANNER_ROLES.includes(me.role ?? '')
    || (action === 'view' ? getUserPages(me).includes('/app/users') : can(me, '/app/users', 'edit'))
  if (!allowed) throw new Error('Недостатньо прав для цієї дії')
  return me._id
}

const overlapping = async (ctx: QueryCtx, from: number, to: number, userId?: Id<'users'>) => {
  const start = utcDayStart(from)
  const rows  = userId
    ? await ctx.db.query('workCalendar').withIndex('by_userId_to', q => q.eq('userId', userId).gte('to', start)).collect()
    : await ctx.db.query('workCalendar').withIndex('by_to', q => q.gte('to', start)).collect()
  return rows.filter(r => r.from <= to).sort((a, b) => a.from - b.from)
}

// Days (UTC midnight) of the user from `fromMs` on, a year ahead at most:
// absences, and weekend days they work.
export const getWorkCalendarDays = async (ctx: QueryCtx, userId: Id<'users'>, fromMs: number) => {
  const start    = utcDayStart(fromMs)
  const end      = start + 366 * DAY_MS
  const daysOff  = new Set<number>()
  const workdays = new Set<number>()
  for (const r of await overlapping(ctx, start, end, userId)) {
    const target = isAbsence(r) ? daysOff : workdays
    for (let d = Math.max(r.from, start); d <= Math.min(r.to, end); d += DAY_MS) target.add(d)
  }
  return { daysOff, workdays }
}

// Entries overlapping `from`–`to`, of every user (planners only) or of one.
export const getWorkCalendar = query({
  args: {
    from:   v.number(),
    to:     v.number(),
    userId: v.optional(v.id('users')),
  },
  handler: async (ctx, { from, to, userId }) => {
    if (userId) await requireCalendarAccess(ctx, userId, 'view')
    else await requirePlanner(ctx)
    return overlapping(ctx, from, to, userId)
  },
})

export const createWorkCalendarEntry = mutation({
  args: {
    userId: v.id('users'),
    type:   workCalendarTypeValidator,
    from:   v.number(),
    to:     v.number(),
    note:   v.optional(v.string()),
  },
  handler: async (ctx, { userId, type, from, to, note }) => {
    const createdBy = await requireCalendarAccess(ctx, userId, 'edit')
    const start = utcDayStart(Math.min(from, to))
    const end   = utcDayStart(Math.max(from, to))
    return ctx.db.insert('workCalendar', { userId, type, from: start, to: end, createdBy, ...(note?.trim() && { note: note.trim() }) })
  },
})

// Gives every day in `from`–`to` the type: entries overlapping the range are
// trimmed to what lies outside it. A workday over Mon–Fri only is the default,
// so it just clears the range.
export const setWorkCalendarDays = mutation({
  args: {
    userId: v.id('users'),
    type:   workCalendarTypeValidator,
    from:   v.number(),
    to:     v.number(),
    note:   v.optional(v.string()),
  },
  handler: async (ctx, { userId, type, from, to, note }) => {
    const createdBy = await requireCalendarAccess(ctx, userId, 'edit')
    const start = utcDayStart(Math.min(from, to))
    const end   = utcDayStart(Math.max(from, to))

    for (const { _id, _creationTime, ...entry } of await overlapping(ctx, start, end, userId)) {
      await ctx.db.delete(_id)
      if (entry.from < start) await ctx.db.insert('workCalendar', { ...entry, to: start - DAY_MS })
      if (entry.to > end)     await ctx.db.insert('workCalendar', { ...entry, from: end + DAY_MS })
    }

    let hasWeekend = false
    for (let d = start; d <= end && !hasWeekend; d += DAY_MS) hasWeekend = !isWeekday(d)
    if (type === 'workday' && !hasWeekend) return

    await ctx.db.insert('workCalendar', { userId, type, from: start, to: end, createdBy, ...(note?.trim() && { note: note.trim() }) })
  },
})

export const deleteWorkCalendarEntry = mutation({
  args: { id: v.id('workCalendar') },
  handler: async (ctx, { id }) => {
    const entry = await ctx.db.get(id)
    if (!entry) return
    await requireCalendarAccess(ctx, entry.userId, 'edit')
    await ctx.db.delete(id)
  },
})

// Each day (UTC midnight) in `from`–`to` with how many of the users work it:
// Mon–Fri or a marked workday, minus those absent.
export const workingCountByDay = async (ctx: QueryCtx, userIds: Id<'users'>[], from: number, to: number) => {
  const start   = utcDayStart(from)
  const end     = utcDayStart(to)
  const ids     = new Set<string>(userIds)
  const entries = (await overlapping(ctx, start, end)).filter(p => ids.has(p.userId))
  const days: { day: number; working: number }[] = []
  for (let day = start; day <= end; day += DAY_MS) {
    const onDay   = entries.filter(p => p.from <= day && p.to >= day)
    const absent  = new Set(onDay.filter(isAbsence).map(p => p.userId))
    const extra   = new Set(onDay.filter(p => !isAbsence(p)).map(p => p.userId))
    const working = isWeekday(day)
      ? ids.size - absent.size
      : [...extra].filter(id => !absent.has(id)).length
    days.push({ day, working })
  }
  return days
}

// One-off: `npx convex run queries/workCalendar:migrateSewerDaysOff` (add --prod for production).
export const migrateSewerDaysOff = internalMutation({
  handler: async (ctx) => {
    const rows = await ctx.db.query('sewerDaysOff').collect()
    for (const { _id, _creationTime, ...row } of rows) {
      await ctx.db.insert('workCalendar', { ...row, type: 'day_off' })
      await ctx.db.delete(_id)
    }
    return rows.length
  },
})
