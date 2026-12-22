import { useState, useContext, useEffect } from 'react'
import { UTCDate } from '@date-fns/utc'
import { ProgressBar } from '@/components/progress-bar'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { api } from 'convex/_generated/api'
import { type FunctionReturnType } from 'convex/server'
import { type Id } from 'convex/_generated/dataModel'
import { Search, Plus, PackagePlus, Minus, Undo2, SplitSquareHorizontal, UserPlus, Sparkles, CalendarDays } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { format } from 'date-fns'
import { uk } from 'date-fns/locale'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { ExpandableSection } from '@/components/ui/expandable-section'
import { SegmentedControl } from '@/components/segmented-control'
import { ActionsMenu } from '@/components/actions-menu'
import { MyPopover } from '@/components/my-popover'
import { FilterMenu } from '@/components/filter-menu'
import { Calendar } from '@/components/ui/calendar'
import { Checkbox } from '@/components/ui/check-box'
import { DialogContext } from '@/contexts/dialog'
import { BRANDING_TYPES, BRANDING_LABELS } from '@/route-components/order-details/types'
import { SpecChangesPopover } from '@/components/spec-details'
import { SewerAvatar } from '@/components/sewer-avatar'
import { usePlannerStore } from '../store'
import { taskDurationMinutes, fmtDur, endDateColor } from '../helpers'
import { useUpdateSewingSubTaskAssignee, useSplitSewingSubTask, useUpdateSewingTaskStatus, useToggleSewingSubTaskExtraWork, useMergeSewingSubTaskIntoParent, useSetSewingSubTaskDay, useBulkAssignSewingSubTasks, useBulkSetSewingSubTaskDay, useBulkSetSewingSubTaskExtraWork } from '../queries'
import { OrderInfoPanel } from './order-info-panel'
import { useIsMobile } from '@/hooks/use-is-mobile'
import { useSetCuttingTasksPlanedEndDate } from '../actions'

// ─── Types ───────────────────────────────────────────────────────────────────

type SewingTaskRow = NonNullable<FunctionReturnType<typeof api.queries.sewing.getSewingTasksWithCuttingProgress>>[number]
type SubTaskRow    = SewingTaskRow['subTasks'][number]
type CuttingLog    = SewingTaskRow['cuttingProgress']['logs'][number]

// ─── Constants ───────────────────────────────────────────────────────────────

const STATUS_DOT: Record<string, string> = {
  new:         'bg-blue-400',
  in_progress: 'bg-amber-400',
  done:        'bg-green-500',
  paused:      'bg-gray-400',
  distributed: 'bg-violet-400',
}

const STATUS_LABEL: Record<string, string> = {
  new:         'Новий',
  in_progress: 'В роботі',
  done:        'Готово',
  paused:      'Пауза',
  distributed: 'Розподілено',
}

// The only statuses a planner can manually toggle between on a sewing task —
// in_progress/done/paused come from elsewhere in the task's lifecycle.
const TOGGLABLE_STATUSES = new Set(['new', 'distributed'])

// Statuses a sewingTask can actually hold (taskSewingStatus in the schema).
const STATUS_FILTER_OPTIONS = ['new', 'distributed', 'in_progress', 'done', 'paused'] as const

const formatDate = (ts?: number | null) =>
  ts ? new UTCDate(ts).toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit' }) : '—'

const formatTime = (ts: number) =>
  new UTCDate(ts).toLocaleString('uk-UA', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })


// ─── CuttingLogsPanel ────────────────────────────────────────────────────────

const CuttingLogsPanel = ({ logs }: { logs: CuttingLog[] }) => {
  if (logs.length === 0)
    return <p className="text-[11px] text-muted-foreground text-center py-2">Немає записів</p>

  return (
    <div className="flex flex-col divide-y divide-border/40">
      {logs.map((log, i) => (
        <div key={i} className="flex items-center gap-2 py-1 text-[11px]">
          <span className="text-muted-foreground tabular-nums shrink-0">{formatTime(log.timestamp)}</span>
          <span className="font-medium truncate flex-1">{log.specName}</span>
          <span className="text-muted-foreground shrink-0">{log.color}</span>
          <span className="text-muted-foreground shrink-0">{log.size}</span>
          <span className="font-semibold tabular-nums shrink-0">{log.quantity} шт</span>
        </div>
      ))}
    </div>
  )
}

// ─── SubTaskDayPicker ─────────────────────────────────────────────────────────

// The day a sub-task is sewn on — its startDate, stored as UTC midnight (the
// calendar works in local dates, so the y/m/d are carried over as-is).
const SubTaskDayPicker = ({ value, onChange, trigger }: {
  value:    number | null | undefined
  onChange: (ms: number | null) => void
  trigger?: React.ReactNode
}) => {
  const [open, setOpen] = useState(false)
  const utc      = value != null ? new UTCDate(value) : null
  const selected = utc ? new Date(utc.getFullYear(), utc.getMonth(), utc.getDate()) : undefined

  return (
    <MyPopover
      align="end"
      open={open}
      onOpenChange={setOpen}
      trigger={trigger ?? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(
            'h-6 shrink-0 gap-1 px-1.5 text-[12px] tabular-nums',
            utc ? 'border-primary/40 bg-primary/5 text-primary font-medium hover:bg-primary/10 hover:text-primary' : 'font-normal text-muted-foreground',
          )}
        >
          <CalendarDays className="size-3" />
          {utc ? format(utc, 'EEEEEE, dd.MM.yyyy', { locale: uk }) : 'Дата'}
        </Button>
      )}
      content={
        <div className="flex flex-col gap-1">
          <Calendar
            mode="single"
            selected={selected}
            defaultMonth={selected}
            weekStartsOn={1}
            onSelect={(d) => {
              onChange(d ? Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) : null)
              setOpen(false)
            }}
          />
          {(utc || trigger) && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 text-xs text-destructive hover:text-destructive"
              onClick={() => { onChange(null); setOpen(false) }}
            >
              Прибрати дату
            </Button>
          )}
        </div>
      }
    />
  )
}

// ─── SubTaskItem ─────────────────────────────────────────────────────────────

// Look of an on/off item in a sub-menu: "+" to add, highlighted with "−" once on.
// Both icons stay mounted (one hidden) — swapping them in an open menu breaks the DOM.
const toggleItemIcon = (isOn: boolean) => (
  <span className="flex shrink-0">
    <Plus  className={cn('size-2.5 text-foreground', isOn && 'hidden')} />
    <Minus className={cn('size-2.5 text-foreground', !isOn && 'hidden')} />
  </span>
)

// my-0.5 keeps neighbouring highlighted rows from merging into one block.
const toggleItemClass = (isOn: boolean) =>
  cn('my-0.5', isOn && 'bg-violet-50 text-violet-700 focus:bg-violet-100 focus:text-violet-800')

type TaskMeta = { orderNumber: string; specName: string; color: string; colorName?: string }

// Marks a sub-task cut beyond the order — extra pieces that came out of that order.
export const OverrunIcon = ({ orderNumber, size = 12 }: { orderNumber: string | number; size?: number }) => (
  <span className="shrink-0 text-orange-500" title={`Надлишок з розкрою · замовлення #${orderNumber}`}>
    <PackagePlus size={size} />
  </span>
)

type SewerUser = { _id: string; name: string; lastName: string; coefficient: number }

type ExtraWork = FunctionReturnType<typeof api.queries.extraWorks.getExtraWorks>[number]

type SubTaskProps = {
  sub:              SubTaskRow
  taskMeta:         TaskMeta
  sewerUsers:       SewerUser[]
  extraWorks:       ExtraWork[]
  canMerge:         boolean
  isSelected:       boolean
  onToggleSelect:   () => void
  splitId:          string | null
  splitQty:         string
  onSplit:          (id: string) => void
  onSplitQtyChange: (v: string) => void
  onSplitConfirm:   () => void
  onSplitCancel:    () => void
}

const SubTaskItem = ({
  sub, taskMeta, sewerUsers, extraWorks, canMerge, isSelected, onToggleSelect, splitId, splitQty,
  onSplit, onSplitQtyChange, onSplitConfirm, onSplitCancel,
}: SubTaskProps) => {
  const { mutate: updateAssignee }  = useUpdateSewingSubTaskAssignee()
  const { mutate: toggleExtraWork } = useToggleSewingSubTaskExtraWork()
  const { mutate: mergeIntoParent } = useMergeSewingSubTaskIntoParent()
  const { mutate: setDay }          = useSetSewingSubTaskDay()
  const { assign, unassign, setDuration } = usePlannerStore.getState()

  const subExtraWorks = sub.extraWorks ?? []
  const coefficient   = sewerUsers.find(u => u._id === sub.assignedTo)?.coefficient
  const durationMins  = taskDurationMinutes(sub.quantity, subExtraWorks, sub.sewingNorm, coefficient)

  // Keep an already-planned bar's length in step with the sub-task's time
  // (extra work added/removed) — driven by live data, so rapid toggles settle right.
  useEffect(() => {
    setDuration(sub._id, durationMins)
  }, [sub._id, durationMins, setDuration])

  const handleMerge = () =>
    mergeIntoParent({ sewingSubTaskId: sub._id as any }, { onSuccess: () => unassign(sub._id) })

  const handleToggleExtraWork = (work: ExtraWork) =>
    toggleExtraWork({ sewingSubTaskId: sub._id as any, extraWorkId: work._id })

  const handleAssign = (userId: string | undefined) => {
    updateAssignee({ sewingSubTaskId: sub._id as any, assignedTo: userId as any })
    if (userId) {
      assign({
        sewingSubTaskId: sub._id,
        sewerId:         userId,
        isScheduled:     false,
        startDate:       '',
        startMinute:     0,
        durationMinutes: durationMins,
        quantity:        sub.quantity,
        size:            sub.size ?? undefined,
        orderNumber:     taskMeta.orderNumber,
        specName:        taskMeta.specName,
        color:           taskMeta.color,
        status:          sub.status,
      })
    } else {
      unassign(sub._id)
    }
  }

  const isAssigned = sub.userName && sub.userName !== '—'
  const hasDay     = sub.startDate != null
  const splitQtyNum = parseInt(splitQty, 10)

  return (
    <div
      className={cn(
        'flex flex-col gap-1 border rounded-md px-2 py-1.5',
        // Planning state: fully planned (sewer + day) green, half-planned amber.
        isAssigned && hasDay
          ? 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-800 dark:bg-emerald-950/20'
          : isAssigned || hasDay
            ? 'border-amber-300 bg-amber-50/60 dark:border-amber-800 dark:bg-amber-950/20'
            : sub.isCustomSewing
              ? 'border-violet-300 dark:border-violet-800 bg-violet-50/50 dark:bg-violet-950/20'
              : 'border-border bg-muted/30',
        // Custom keeps a violet edge whatever the planning state.
        sub.isCustomSewing && 'border-l-4 border-l-violet-400',
      )}
    >
      <div className="flex flex-wrap items-center gap-2 text-[13px]">
        <Checkbox checked={isSelected} onCheckedChange={onToggleSelect} className="bg-background" />
        {sub.isOverrun && <OverrunIcon orderNumber={taskMeta.orderNumber} size={13} />}
        {sub.isCustomSewing && (
          <span className="shrink-0 text-violet-500" title={sub.customSewingComment || 'Індивідуальний пошив'}>
            <Sparkles size={13} />
          </span>
        )}
        {sub.hasCustomSpec && sub.productionOrderItemId && (
          <SpecChangesPopover itemId={sub.productionOrderItemId} productName={taskMeta.specName} color={taskMeta.colorName} />
        )}
        {sub.size && (
          <span className="shrink-0 text-[12px] font-semibold px-1.5 py-0.5 rounded bg-muted border border-border/60 leading-none">
            {sub.size}
          </span>
        )}
        {isAssigned && <SewerAvatar sewerId={sub.assignedTo} name={sub.userName} />}
        <span className="font-medium truncate flex-1 text-muted-foreground italic">
          {!isAssigned && 'Не призначено'}
        </span>
        {/* A second row on a phone, under the size and the sewer. */}
        <div className="flex items-center gap-2 max-md:order-last max-md:basis-full max-md:pl-6">
          <span className="text-muted-foreground tabular-nums shrink-0">[{sub.quantity} шт]</span>
          <span className="text-muted-foreground tabular-nums shrink-0">{fmtDur(durationMins)}</span>
          <SubTaskDayPicker
            value={sub.startDate}
            onChange={(day) => setDay({ sewingSubTaskId: sub._id as any, day })}
          />
          <span className="flex items-center gap-1 shrink-0 text-[12px] text-muted-foreground max-md:ml-auto">
            <span className={cn('size-2 rounded-full shrink-0', STATUS_DOT[sub.status])} />
            {STATUS_LABEL[sub.status] ?? sub.status}
          </span>
        </div>
        <ActionsMenu
          items={[
            {
              label:    'Виконавець',
              icon:     <UserPlus size={12} />,
              subItems: sewerUsers.length > 0
                ? sewerUsers.map((user) => {
                    const isCurrent = sub.assignedTo === user._id
                    return {
                      label:     `${user.name} ${user.lastName}`.trim() || '—',
                      icon:      toggleItemIcon(isCurrent),
                      className: toggleItemClass(isCurrent),
                      onClick:   () => handleAssign(isCurrent ? undefined : user._id),
                    }
                  })
                : [{ label: 'Немає виконавців', icon: null, disabled: true }],
            },
            {
              label:    'Додаткова робота',
              icon:     <Plus size={12} />,
              subItems: extraWorks.length > 0
                ? extraWorks.map((work) => {
                    const isAdded = subExtraWorks.some((w) => w.workId === work._id)
                    return {
                      label:     work.name,
                      icon:      toggleItemIcon(isAdded),
                      className: toggleItemClass(isAdded),
                      keepOpen:  true,
                      onClick: () => handleToggleExtraWork(work),
                    }
                  })
                : [{ label: 'Довідник порожній', icon: null, disabled: true }],
            },
            {
              label:    'Розділити',
              icon:     <SplitSquareHorizontal size={12} />,
              disabled: sub.quantity <= 1,
              onClick:  () => onSplit(sub._id),
            },
            ...(canMerge ? [{
              label:       'Повернути',
              icon:        <Undo2 size={12} />,
              destructive: true,
              onClick:     handleMerge,
            }] : []),
          ]}
        />
      </div>

      {subExtraWorks.length > 0 && (
        <div className="flex flex-wrap gap-1 pl-0.5">
          {subExtraWorks.map((work) => (
            <span
              key={work.workId}
              className="px-1.5 py-0.5 rounded-full text-[11px] font-medium leading-none bg-violet-100 text-violet-700"
              title={`${work.minutesPerUnit} хв/шт`}
            >
              {work.name}
            </span>
          ))}
        </div>
      )}

      {splitId === sub._id && (
        <div className="flex items-center gap-1 pl-3">
          <input
            type="number"
            min={1}
            max={sub.quantity - 1}
            value={splitQty}
            onChange={(e) => onSplitQtyChange(e.target.value)}
            placeholder="К-сть"
            className="w-16 h-6 rounded border border-border bg-background px-1.5 text-[11px] outline-none"
            autoFocus
          />
          <Button type="button" size="sm" className="h-6 px-2 text-[11px]" onClick={onSplitConfirm}>
            ОК
          </Button>
          <Button type="button" variant="outline" size="sm" className="h-6 px-2 text-[11px]" onClick={onSplitCancel}>
            ✕
          </Button>
          {splitQtyNum > 0 && splitQtyNum < sub.quantity && (
            <span className="ml-1 text-[11px] text-muted-foreground tabular-nums">
              {`відділяємо ${splitQtyNum} шт · ${fmtDur(taskDurationMinutes(splitQtyNum, subExtraWorks, sub.sewingNorm, coefficient))}, залишиться ${sub.quantity - splitQtyNum} шт · ${fmtDur(taskDurationMinutes(sub.quantity - splitQtyNum, subExtraWorks, sub.sewingNorm, coefficient))}`}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

// ─── SewingTaskSubTasks ───────────────────────────────────────────────────────

// Dialog content is captured when the dialog opens, so it reads the task from
// the (shared, cached) query itself to stay live while assigning/splitting.
const SewingTaskSubTasks = ({ taskId }: { taskId: string }) => {
  const { data: tasks      = [] } = useQuery(convexQuery(api.queries.sewing.getSewingTasksWithCuttingProgress, {}))
  const { data: sewerUsers = [] } = useQuery(convexQuery(api.queries.sewing.getSewerUsers, {}))
  const { data: extraWorks = [] } = useQuery(convexQuery(api.queries.extraWorks.getExtraWorks, {}))
  const [splitState, setSplitState] = useState<{ id: string | null; qty: string }>({ id: null, qty: '' })
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const { mutate: splitMutation } = useSplitSewingSubTask()
  const { mutate: bulkAssign }    = useBulkAssignSewingSubTasks()
  const { mutate: bulkSetDay }    = useBulkSetSewingSubTaskDay()
  const { mutate: bulkExtraWork } = useBulkSetSewingSubTaskExtraWork()
  const { unassign }              = usePlannerStore.getState()

  const task = tasks.find((t) => t._id === taskId)
  if (!task) return <p className="text-[11px] text-muted-foreground">Завдання не знайдено</p>

  const taskMeta: TaskMeta = {
    orderNumber: String(task.orderIndex ?? task.keycrmOrderId ?? ''),
    specName:    task.specName ?? '',
    color:       task.fabricColorHex ?? '#6b7280',
    colorName:   task.colorName ?? undefined,
  }

  // A part split off another sub-task (same rule as the merge mutation's fallback
  // for parts split before splitFromId was recorded) and not started yet.
  const canMerge = (sub: SubTaskRow) => {
    if (sub.status !== 'new' || (sub.completedQty ?? 0) > 0) return false
    if (sub.splitFromId) return true
    if (sub.isOverrun) return false
    return task.subTasks.some((s) => s._id !== sub._id && !s.isOverrun && s.productionOrderItemId === sub.productionOrderItemId && s._creationTime < sub._creationTime)
  }

  const handleSplitConfirm = () => {
    const sub = task.subTasks.find((s) => s._id === splitState.id)
    const qty = parseInt(splitState.qty, 10)
    if (!sub || !qty || qty <= 0 || qty >= sub.quantity) return
    splitMutation({ sewingSubTaskId: sub._id as any, splitQty: qty })
    unassign(sub._id)
    setSplitState({ id: null, qty: '' })
  }

  // Ids that still exist — split/merge can remove a selected sub-task.
  const selected      = task.subTasks.filter((s) => selectedIds.has(s._id)).map((s) => s._id as any)
  const allSelected   = task.subTasks.length > 0 && selected.length === task.subTasks.length
  const clearSelected = () => setSelectedIds(new Set())

  const toggleSelect = (id: string) =>
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const handleBulkAssign = (userId: string | undefined) =>
    bulkAssign({ sewingSubTaskIds: selected, assignedTo: userId as any }, { onSuccess: clearSelected })

  // A work counts as "on" when every selected sub-task has it — then it's removed from all.
  const selectedSubs  = task.subTasks.filter((s) => selectedIds.has(s._id))
  const hasWorkOnAll  = (workId: string) =>
    selectedSubs.length > 0 && selectedSubs.every((s) => (s.extraWorks ?? []).some((w) => w.workId === workId))

  const handleBulkExtraWork = (work: ExtraWork) =>
    bulkExtraWork({ sewingSubTaskIds: selected, extraWorkId: work._id, add: !hasWorkOnAll(work._id) })

  const handleBulkDay = (day: number | null) =>
    bulkSetDay({ sewingSubTaskIds: selected, day }, { onSuccess: clearSelected })

  const orderSubs   = task.subTasks.filter((s) => !s.isOverrun)
  const overrunSubs = task.subTasks.filter((s) => s.isOverrun)

  const renderSub = (sub: SubTaskRow) => (
    <SubTaskItem
      key={sub._id}
      sub={sub}
      taskMeta={taskMeta}
      sewerUsers={sewerUsers}
      extraWorks={extraWorks}
      canMerge={canMerge(sub)}
      isSelected={selectedIds.has(sub._id)}
      onToggleSelect={() => toggleSelect(sub._id)}
      splitId={splitState.id}
      splitQty={splitState.qty}
      onSplit={(id) => setSplitState({ id, qty: '' })}
      onSplitQtyChange={(qty) => setSplitState((s) => ({ ...s, qty }))}
      onSplitConfirm={handleSplitConfirm}
      onSplitCancel={() => setSplitState({ id: null, qty: '' })}
    />
  )

  return (
    <div className="flex flex-col gap-2">
      <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wide">Вироби</p>

      {task.subTasks.length > 0 && (
        <div
          className={cn(
            'flex flex-wrap items-center gap-2 px-2 py-1.5 rounded-md bg-primary/5 border border-primary/20 transition-opacity',
            selected.length === 0 && 'opacity-60',
          )}
        >
          <label className="flex items-center gap-2 text-[12px] cursor-pointer select-none">
            <Checkbox
              checked={allSelected ? true : selected.length > 0 ? 'indeterminate' : false}
              onCheckedChange={() => setSelectedIds(allSelected ? new Set() : new Set(task.subTasks.map((s) => s._id)))}
              className="bg-background"
            />
            Вибрати все
          </label>
          <div className="ml-auto flex items-center gap-1.5">
            <ActionsMenu
              align="end"
              trigger={
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={selected.length === 0}
                  className="h-6 gap-1 px-2 text-[11px] border-primary/30 text-primary hover:bg-primary/10"
                >
                  <UserPlus size={11} />
                  {`Швачка (${selected.length})`}
                </Button>
              }
              items={[
                ...(sewerUsers.length > 0
                  ? sewerUsers.map((user) => ({
                      label:   `${user.name} ${user.lastName}`.trim() || '—',
                      icon:    <UserPlus size={12} />,
                      onClick: () => handleBulkAssign(user._id),
                    }))
                  : [{ label: 'Немає виконавців', icon: null, disabled: true }]),
                {
                  label:       'Зняти швачку',
                  icon:        <Undo2 size={12} />,
                  destructive: true,
                  onClick:     () => handleBulkAssign(undefined),
                },
              ]}
            />
            <SubTaskDayPicker
              value={null}
              onChange={handleBulkDay}
              trigger={
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={selected.length === 0}
                  className="h-6 gap-1 px-2 text-[11px] border-primary/30 text-primary hover:bg-primary/10"
                >
                  <CalendarDays size={11} />
                  {`Дата (${selected.length})`}
                </Button>
              }
            />
            <ActionsMenu
              align="end"
              trigger={
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={selected.length === 0}
                  className="h-6 gap-1 px-2 text-[11px] border-primary/30 text-primary hover:bg-primary/10"
                >
                  <Plus size={11} />
                  {`Робота (${selected.length})`}
                </Button>
              }
              items={extraWorks.length > 0
                ? extraWorks.map((work) => {
                    const isOn = hasWorkOnAll(work._id)
                    return {
                      label:     work.name,
                      icon:      toggleItemIcon(isOn),
                      className: toggleItemClass(isOn),
                      keepOpen:  true,
                      onClick:   () => handleBulkExtraWork(work),
                    }
                  })
                : [{ label: 'Довідник порожній', icon: null, disabled: true }]}
            />
          </div>
        </div>
      )}

      {task.subTasks.length === 0 && (
        <p className="text-[11px] text-muted-foreground">Немає виконавців</p>
      )}

      {orderSubs.map(renderSub)}

      {overrunSubs.length > 0 && (
        <div className="flex flex-col gap-2 mt-2 pt-3 border-t border-dashed">
          <p className="flex items-center gap-1.5 text-[10px] font-semibold text-orange-600 uppercase tracking-wide">
            <PackagePlus size={12} />
            {`Надлишок з розкрою · ${overrunSubs.reduce((sum, s) => sum + s.quantity, 0)} шт`}
          </p>
          {overrunSubs.map(renderSub)}
        </div>
      )}
    </div>
  )
}

// ─── SewingTaskDialog ─────────────────────────────────────────────────────────

type SewingTaskDialogProps = { taskId: string; productionOrderId: string; itemIds: string[] }

// When the cut is handed over — the cutting task's planned end date, the same
// field as the "Видача крою" column of the cutting table and, like it, a UTC day:
// UTCDate months make the calendar hand back UTC-midnight days.
const CutIssueDate = ({ cuttingTaskIds, value }: { cuttingTaskIds: Id<'cuttingTasks'>[]; value: number | null }) => {
  const [open, setOpen] = useState(false)
  const { mutate: setDate } = useSetCuttingTasksPlanedEndDate()

  const save = (date?: Date) => {
    setDate({ cuttingTaskIds, planedEndDate: date ? new UTCDate(date).valueOf() : undefined })
    setOpen(false)
  }

  return (
    <MyPopover
      open={open}
      onOpenChange={setOpen}
      align="end"
      trigger={
        <Button type="button" variant="ghost" size="sm" className={cn('h-7 shrink-0 gap-1.5 px-2 text-xs', !value && 'text-muted-foreground')}>
          <CalendarDays size={14} />
          <span>{value ? `Видача крою ${format(new UTCDate(value), 'dd.MM')}` : 'Видача крою'}</span>
        </Button>
      }
      content={
        <div className="flex flex-col gap-1">
          <Calendar
            mode="single"
            selected={value ? new UTCDate(value) : undefined}
            defaultMonth={value ? new UTCDate(value) : new UTCDate()}
            onSelect={save}
          />
          {value && (
            <Button type="button" variant="ghost" size="sm" className="text-xs" onClick={() => save(undefined)}>
              Прибрати дату
            </Button>
          )}
        </div>
      }
    />
  )
}

// The cut handover date of the task, in the heading of the cutting progress on a
// desktop and of the folded order on a phone.
const CutIssue = ({ taskId }: { taskId: string }) => {
  const { data: tasks = [] } = useQuery(convexQuery(api.queries.sewing.getSewingTasksWithCuttingProgress, {}))
  const task = tasks.find((t) => t._id === taskId)
  if (!task || task.cuttingTaskIds.length === 0) return null
  return <CutIssueDate cuttingTaskIds={task.cuttingTaskIds} value={task.cutIssueDate} />
}

// Cutting progress of the task with its log entries, newest first.
const CuttingHistory = ({ taskId, withCutIssue = false }: { taskId: string; withCutIssue?: boolean }) => {
  const { data: tasks = [] } = useQuery(convexQuery(api.queries.sewing.getSewingTasksWithCuttingProgress, {}))
  const task = tasks.find((t) => t._id === taskId)
  if (!task) return null

  const { totalQty, completedQty, logs } = task.cuttingProgress
  return (
    <div className="mb-3 pb-3 border-b">
      <ExpandableSection
        title={`Розкрій · ${completedQty}/${totalQty} шт`}
        action={withCutIssue && <CutIssue taskId={taskId} />}
      >
        <ProgressBar done={completedQty} total={totalQty} size="md" hex={task.fabricColorHex ?? '#6b7280'} />
        <CuttingLogsPanel logs={logs} />
      </ExpandableSection>
    </div>
  )
}

const SewingTaskDialog = ({ taskId, productionOrderId, itemIds }: SewingTaskDialogProps) => {
  const isMobile = useIsMobile()

  // No room for the order beside the sub-tasks: it folds above them, and the
  // whole dialog scrolls as one.
  if (isMobile) {
    return (
      <div className="-mx-1 flex max-h-[75dvh] flex-col gap-3 overflow-y-auto px-1">
        <ExpandableSection title="Замовлення" action={<CutIssue taskId={taskId} />}>
          <OrderInfoPanel productionOrderId={productionOrderId} itemIds={itemIds} />
        </ExpandableSection>
        <CuttingHistory taskId={taskId} />
        <SewingTaskSubTasks taskId={taskId} />
      </div>
    )
  }

  return (
    <div className="flex gap-4 max-h-[75vh]">
      {/* Radix wraps content in a display:table div that grows to fit wide rows
          (images, the sewers' week) and clips them — keep it at the column width. */}
      <ScrollArea className="w-88 shrink-0 border-r pr-1 [&_[data-slot=scroll-area-viewport]>div]:block!">
        <OrderInfoPanel productionOrderId={productionOrderId} itemIds={itemIds} />
      </ScrollArea>
      <ScrollArea className="flex-1 min-w-0">
        <CuttingHistory taskId={taskId} withCutIssue />
        <SewingTaskSubTasks taskId={taskId} />
      </ScrollArea>
    </div>
  )
}

// Dialog of a sewing task's order — opened from the orders list and from kanban cards.
export const sewingTaskDialog = ({ taskId, productionOrderId, itemIds, orderNumber, specName, isCustom }: SewingTaskDialogProps & {
  orderNumber: string | number
  specName?:   string | null
  isCustom:    boolean
}) => ({
  title: (
    <span className="flex items-start gap-1.5">
      {isCustom && <Sparkles size={16} className="mt-0.5 text-violet-500 shrink-0" />}
      {`#${orderNumber} · ${specName ?? ''}`}
    </span>
  ),
  className: 'sm:w-240 sm:max-w-240',
  noAutoFocus: true,
  hideCloseButton: true,
  content:   <SewingTaskDialog taskId={taskId} productionOrderId={productionOrderId} itemIds={itemIds} />,
})

// The order dialog for a task row of getSewingTasksWithCuttingProgress.
const taskDialog = (task: SewingTaskRow) => sewingTaskDialog({
  taskId:            task._id,
  productionOrderId: task.productionOrderId,
  itemIds:           task.subTasks.flatMap((s) => (s.productionOrderItemId ? [s.productionOrderItemId] : [])),
  orderNumber:       task.orderIndex ?? task.keycrmOrderId,
  specName:          task.specName,
  isCustom:          task.subTasks.some((s) => s.isCustomSewing || s.isCustomCut),
})

// ─── OverrunCard ──────────────────────────────────────────────────────────────

// An over-cut sub-task in the "Надлишок" tab; opens the order it came out of.
const OverrunCard = ({ task, sub }: { task: SewingTaskRow; sub: SubTaskRow }) => {
  const { openDialog } = useContext(DialogContext)
  const accent      = task.fabricColorHex ?? '#6b7280'
  const orderNumber = task.orderIndex ?? task.keycrmOrderId
  const isAssigned  = sub.userName && sub.userName !== '—'

  return (
    <div
      className="flex overflow-hidden rounded-md bg-card shadow-sm hover:bg-muted/40 cursor-pointer transition-colors"
      onClick={() => openDialog(taskDialog(task))}
    >
      <div className="w-0.75 shrink-0" style={{ backgroundColor: accent }} />
      <div className="flex flex-col gap-1 px-2.5 py-2 min-w-0 flex-1">
        <div className="flex items-center gap-2 min-w-0">
          <OverrunIcon orderNumber={orderNumber} size={14} />
          <span className="text-[12px] font-bold shrink-0">#{orderNumber}</span>
          <p className="text-[14px] font-medium leading-tight truncate">{task.specName}</p>
          <span className="text-[13px] font-semibold tabular-nums shrink-0 ml-auto">{sub.quantity} шт</span>
        </div>
        <div className="flex items-center gap-1.5 text-[12px]">
          {task.colorName && (
            <span
              className="shrink-0 font-semibold px-1.5 py-0.5 rounded-full leading-none"
              style={{ backgroundColor: accent, color: task.labelColorHex ?? '#ffffff' }}
            >
              {task.colorName}
            </span>
          )}
          {sub.size && (
            <span className="shrink-0 font-semibold px-1.5 py-0.5 rounded bg-muted border border-border/60 leading-none">
              {sub.size}
            </span>
          )}
          <span className={cn('truncate', isAssigned ? 'text-foreground' : 'text-muted-foreground italic')}>
            {isAssigned ? sub.userName : 'Не призначено'}
          </span>
          {sub.startDate != null && (
            <span className="text-muted-foreground tabular-nums shrink-0">{format(new UTCDate(sub.startDate), 'dd.MM')}</span>
          )}
          <span className="flex items-center gap-1 shrink-0 ml-auto text-muted-foreground">
            <span className={cn('size-1.5 rounded-full', STATUS_DOT[sub.status])} />
            {STATUS_LABEL[sub.status] ?? sub.status}
          </span>
        </div>
      </div>
    </div>
  )
}

// ─── SewingTaskCard ───────────────────────────────────────────────────────────

type CardProps = {
  task:       SewingTaskRow
  isSelected: boolean
  onSelect:   (id: string) => void
}

const SewingTaskCard = ({ task, isSelected, onSelect }: CardProps) => {
  const { mutate: updateTaskStatus } = useUpdateSewingTaskStatus()
  const { openDialog }               = useContext(DialogContext)

  const accent = task.fabricColorHex ?? '#6b7280'

  const customSubTasks  = task.subTasks.filter((s) => s.isCustomSewing)
  const hasCustomSewing = customSubTasks.length > 0
  const isCustom        = hasCustomSewing || task.subTasks.some((s) => s.isCustomCut)
  const brandingTypes   = BRANDING_TYPES.filter((t) => task.brandingTypes.includes(t))

  const handleOpenSubTasks = () => openDialog(taskDialog(task))

  const canToggleStatus = TOGGLABLE_STATUSES.has(task.status)
  const handleToggleStatus = () => {
    if (!canToggleStatus) return
    updateTaskStatus({
      sewingTaskId: task._id as any,
      status: task.status === 'new' ? 'distributed' : 'new',
    })
  }

  return (
    <div
      className={cn(
        'rounded-md bg-card shadow-sm transition-colors overflow-hidden',
        isCustom && 'border-r-2 border-violet-400',
      )}
    >
      {/* Header — always visible */}
      <div
        className={cn(
          'flex overflow-hidden cursor-pointer',
          isSelected ? 'bg-primary/5' : 'bg-card hover:bg-muted/40',
        )}
        onClick={() => { onSelect(task._id); handleOpenSubTasks() }}
      >
        <div className="w-0.75 shrink-0" style={{ backgroundColor: accent }} />

        <div className="flex flex-col gap-1 px-2.5 py-2 min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1">
            <div className="flex items-center gap-2 min-w-0">
              {hasCustomSewing && (
                <span
                  className="shrink-0 text-violet-500"
                  title={customSubTasks.map((s) => s.customSewingComment).filter(Boolean).join('; ') || 'Індивідуальний пошив'}
                >
                  <Sparkles size={14} />
                </span>
              )}
              <span className="text-[12px] font-bold shrink-0">#{task.orderIndex}</span>
              <p className="text-[14px] font-medium leading-tight truncate">{task.specName}</p>
            </div>
            <span className={cn('text-[13px] shrink-0 tabular-nums', endDateColor(task.endDate))}>{formatDate(task.endDate)}</span>
          </div>

          <div className="flex items-center gap-1.5">
            {task.colorName && (
              <span
                className="shrink-0 text-[12px] font-semibold px-1.5 py-0.5 rounded-full leading-none"
                style={{ backgroundColor: accent, color: task.labelColorHex ?? '#ffffff' }}
              >
                {task.colorName}
              </span>
            )}
            {canToggleStatus ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                key={task.status}
                className="h-auto p-0 gap-1 text-[12px] text-muted-foreground hover:bg-transparent hover:text-foreground"
                title="Змінити статус"
                onClick={(e) => { e.stopPropagation(); handleToggleStatus() }}
              >
                <span className={cn('size-1.5 rounded-full shrink-0', STATUS_DOT[task.status])} />
                {STATUS_LABEL[task.status]}
              </Button>
            ) : (
              <>
                <span className={cn('size-1.5 rounded-full shrink-0', STATUS_DOT[task.status])} />
                <span className="text-[12px] text-muted-foreground">{STATUS_LABEL[task.status]}</span>
              </>
            )}
            <span className="text-[12px] text-muted-foreground ml-auto">{task.totalQuantity} шт</span>
          </div>


          {brandingTypes.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-0.5">
              {brandingTypes.map((type) => (
                <span key={type} className="px-1.5 py-0.5 rounded-full text-[12px] font-medium leading-none bg-primary/10 text-primary">
                  {BRANDING_LABELS[type]}
                </span>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  )
}

// ─── OrdersList ───────────────────────────────────────────────────────────────

type Props = {
  selectedId: string | null
  onSelect:   (id: string) => void
}

export const OrdersList = ({ selectedId, onSelect }: Props) => {
  const [day, setDay]               = useState<number | null>(null)
  // No day → the full list; a day → only tasks with something planned on it (server-side).
  const { data: tasks      = [] } = useQuery({
    ...convexQuery(api.queries.sewing.getSewingTasksWithCuttingProgress, day != null ? { day } : {}),
    placeholderData: keepPreviousData,
  })
  const [search, setSearch]         = useState('')
  const [statusFilter, setStatusFilter] = useState<string[]>(['new'])

  const [tab, setTab]               = useState<'orders' | 'overrun'>('orders')
  // Over-cut pieces not put on a day yet, across all orders (ignores the day filter).
  const { data: allTasks = [] }   = useQuery(convexQuery(api.queries.sewing.getSewingTasksWithCuttingProgress, {}))

  const matchesSearch = (t: SewingTaskRow) =>
    !search.trim() || t.keycrmOrderId.includes(search) || String(t.orderIndex ?? '').includes(search) || !!t.specName?.toLowerCase().includes(search.toLowerCase())

  const filtered = tasks
    .filter(matchesSearch)
    .filter((t) => statusFilter.length === 0 || statusFilter.includes(t.status))

  const overrun = allTasks.flatMap((task) =>
    task.subTasks.filter((sub) => sub.isOverrun && sub.status !== 'done' && sub.startDate == null).map((sub) => ({ task, sub })))
  const overrunQty      = overrun.reduce((sum, { sub }) => sum + sub.quantity, 0)
  const overrunFiltered = overrun.filter(({ task }) => matchesSearch(task))

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="px-2 pt-2 shrink-0 flex items-center">
        <SegmentedControl
          value={tab}
          onValueChange={setTab}
          isStretched
          className="w-full"
          options={[
            { value: 'orders', label: 'Замовлення' },
            {
              value: 'overrun',
              label: <><PackagePlus size={12} className="text-orange-500" />{`Надлишок (${overrunQty})`}</>,
            },
          ]}
        />
      </div>

      <div className="px-2 py-3 shrink-0 flex flex-col gap-2">
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Пошук..."
            className="h-[34px] bg-card pl-9 text-sm md:text-sm"
          />
        </div>

        {/* Filters */}
        {tab === 'orders' && <div className="flex items-center gap-1.5">
          <FilterMenu
            label="Статус"
            options={STATUS_FILTER_OPTIONS.map((status) => ({
              value:  status,
              search: STATUS_LABEL[status],
              label:  (
                <span className="flex items-center gap-1.5 text-xs">
                  <span className={cn('size-1.5 rounded-full shrink-0', STATUS_DOT[status])} />
                  {STATUS_LABEL[status]}
                </span>
              ),
            }))}
            selected={statusFilter}
            onChange={setStatusFilter}
            triggerClassName="h-7 border-transparent bg-card shadow-xs"
          />
          <SubTaskDayPicker
            value={day}
            onChange={setDay}
            trigger={
              <Button
                type="button"
                variant="ghost"
                size="sm"
                title="Фільтр за днем пошиву"
                className={cn(
                  'h-7 shrink-0 gap-1 px-2 text-[11px] tabular-nums shadow-xs',
                  day != null ? 'bg-primary/10 text-primary font-medium hover:bg-primary/15 hover:text-primary' : 'bg-card text-muted-foreground',
                )}
              >
                <CalendarDays className="size-3" />
                {day != null && format(new UTCDate(day), 'dd.MM')}
              </Button>
            }
          />
          {(statusFilter.length > 0 || day != null) && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => { setStatusFilter([]); setDay(null) }}
              className="ml-auto h-6 text-[11px] px-1.5 text-muted-foreground hover:text-foreground font-normal"
            >
              Скинути
            </Button>
          )}
        </div>}
      </div>
      <div className="mx-2 h-px shrink-0 bg-border" />
      <ScrollArea className="max-h-200">
        {tab === 'orders' ? (
          <div className="flex-1 overflow-y-auto flex flex-col gap-1.5 p-2">
            {filtered.length === 0 && (
              <p className="text-xs text-muted-foreground text-center mt-4">Немає завдань</p>
            )}
            {filtered.map((task) => (
              <SewingTaskCard
                key={task._id}
                task={task}
                isSelected={selectedId === task._id}
                onSelect={onSelect}
              />
            ))}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto flex flex-col gap-1.5 p-2">
            {overrunFiltered.length === 0 && (
              <p className="text-xs text-muted-foreground text-center mt-4">Немає надлишку</p>
            )}
            {overrunFiltered.map(({ task, sub }) => (
              <OverrunCard key={sub._id} task={task} sub={sub} />
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  )
}
