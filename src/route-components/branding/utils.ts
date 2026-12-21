import { format } from 'date-fns'
import { UTCDate } from '@date-fns/utc'
import { type BrandingLog, type BrandingTask, type ColorRow, type OrderItem, type OrderProduct, type ProductGroup, type ProgressItem } from './types'

export const formatDate = (ts?: number | null, pattern = 'dd.MM.yy') =>
  ts ? format(new UTCDate(ts), pattern) : '—'

export const isCustomItem = (item: Pick<OrderItem, 'isCustomCut' | 'isCustomSewing'>) =>
  !!item.isCustomCut || !!item.isCustomSewing

const sumLogs = (logs: BrandingLog[], match: (log: BrandingLog) => boolean) =>
  logs.reduce((s, l) => (match(l) ? s + l.quantity : s), 0)

export const getTaskTotals = (task: BrandingTask) => {
  const total = task.orderItems.reduce((s, i) => s + (i.quantity ?? 0), 0)
  const done = sumLogs(task.logs, l => l.type === 'completed')
  return { total, done, isDone: total > 0 && done >= total }
}

export const withProgress = (items: OrderItem[], logs: BrandingLog[]): ProgressItem[] =>
  items.map(item => ({
    ...item,
    completedQty: sumLogs(logs, l => l.productionOrderItemId === item._id && l.type === 'completed'),
    defectQty: sumLogs(logs, l => l.productionOrderItemId === item._id && l.type !== 'completed'),
  }))

const SIZE_ORDER = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '2XL', '3XL', 'XXXL', '4XL', '5XL', 'OS']

export const compareSizes = (a: string, b: string) => {
  const ia = SIZE_ORDER.indexOf(a.toUpperCase())
  const ib = SIZE_ORDER.indexOf(b.toUpperCase())
  if (ia !== -1 && ib !== -1) return ia - ib
  if (ia !== -1) return -1
  if (ib !== -1) return 1
  return a.localeCompare(b, 'uk', { numeric: true })
}

const unique = (values: (string | null | undefined)[]) =>
  [...new Set(values.filter((v): v is string => !!v))]

// Standard and custom positions of the same product are separate groups, the
// custom one right after its standard one.
export const buildProductGroups = (items: ProgressItem[]): ProductGroup[] => {
  const names = unique(items.map(i => i.name))
  const groups: ProductGroup[] = []

  for (const name of names) {
    for (const custom of [false, true]) {
      const groupItems = items.filter(i => i.name === name && isCustomItem(i) === custom)
      if (groupItems.length === 0) continue

      const colors: ColorRow[] = unique(groupItems.map(i => i.color)).map(color => {
        const colorItems = groupItems.filter(i => i.color === color)
        const cells: Record<string, ProgressItem[]> = {}
        for (const item of colorItems) (cells[item.size] ??= []).push(item)
        return {
          color,
          shipmentTypes: unique(colorItems.map(i => i.shipmentType)),
          processingTypes: unique(colorItems.map(i => i.materialProcessingType)),
          cells,
          done: colorItems.reduce((s, i) => s + i.completedQty, 0),
          total: colorItems.reduce((s, i) => s + i.quantity, 0),
        }
      })

      groups.push({
        key: `${name}:${custom ? 'custom' : 'std'}`,
        name,
        custom,
        sizes: unique(groupItems.map(i => i.size)).sort(compareSizes),
        colors,
        done: colors.reduce((s, c) => s + c.done, 0),
        total: colors.reduce((s, c) => s + c.total, 0),
        defect: groupItems.reduce((s, i) => s + i.defectQty, 0),
      })
    }
  }

  return groups
}

export const findByIdentifier = (tasks: BrandingTask[], query: string, currentId: string) => {
  const q = query.trim().toLowerCase()
  if (!q) return []
  return tasks
    .filter(t => (t.identifierName ?? '').toLowerCase().includes(q))
    .sort((a, b) => Number(b._id === currentId) - Number(a._id === currentId) || (b.endDate ?? 0) - (a.endDate ?? 0))
}

export const getOrderProducts = (items: OrderItem[]): OrderProduct[] =>
  unique(items.map(i => i.name)).map(name => ({
    name,
    sizes: unique(items.filter(i => i.name === name).map(i => i.size)).sort(compareSizes),
  }))
