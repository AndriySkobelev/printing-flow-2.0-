import { useMemo } from 'react'
import { type HeaderObject } from 'simple-table-core'
import AppTable from '@/components/ui/app-table'
import { formatDate } from '../utils'
import { type BrandingLog, type OrderItem } from '../types'

const LOG_TYPE_CONFIG: Record<string, { label: string; className: string }> = {
  completed:     { label: 'Виконано',      className: 'text-status-done-fg bg-status-done' },
  defect_fabric: { label: 'Брак тканини',  className: 'text-status-progress-fg bg-status-progress' },
  defect_print:  { label: 'Брак друку',    className: 'text-destructive bg-destructive/10' },
}

type LogRow = BrandingLog & { productName: string; productSize: string }

const HEADERS: HeaderObject[] = [
  {
    accessor: 'timestamp',
    label: 'Час',
    width: 110,
    type: 'number',
    isSortable: true,
    cellRenderer: ({ row }) => (
      <span className="text-xs text-muted-foreground tabular-nums">{formatDate((row as LogRow).timestamp, 'dd.MM HH:mm')}</span>
    ),
  },
  {
    accessor: 'productName',
    label: 'Товар',
    width: 160,
    type: 'string',
    isSortable: true,
    cellRenderer: ({ row }) => {
      const r = row as LogRow
      return (
        <span className="flex items-baseline gap-1.5">
          <span className="text-sm font-medium truncate">{r.productName}</span>
          <span className="text-xs text-muted-foreground shrink-0">{r.productSize}</span>
        </span>
      )
    },
  },
  {
    accessor: 'type',
    label: 'Тип',
    width: 130,
    type: 'string',
    isSortable: true,
    cellRenderer: ({ row }) => {
      const cfg = LOG_TYPE_CONFIG[(row as LogRow).type] ?? { label: (row as LogRow).type, className: 'text-muted-foreground bg-chip' }
      return (
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${cfg.className}`}>{cfg.label}</span>
      )
    },
  },
  {
    accessor: 'quantity',
    label: 'Кількість',
    width: 90,
    type: 'number',
    isSortable: true,
    align: 'center',
    cellRenderer: ({ row }) => (
      <span className="text-sm font-medium tabular-nums">{(row as LogRow).quantity} шт</span>
    ),
  },
  {
    accessor: 'comment',
    label: 'Коментар',
    width: 180,
    type: 'string',
    cellRenderer: ({ row }) => (
      <span className="text-xs text-muted-foreground">{(row as LogRow).comment ?? '—'}</span>
    ),
  },
]

type Props = {
  logs: BrandingLog[]
  orderItems: OrderItem[]
}

export const LogsTable = ({ logs, orderItems }: Props) => {
  const itemMap = useMemo(
    () => Object.fromEntries(orderItems.map(i => [i._id, i])),
    [orderItems]
  )

  const rows: LogRow[] = useMemo(
    () =>
      [...logs]
        .sort((a, b) => b.timestamp - a.timestamp)
        .map(log => {
          const item = itemMap[log.productionOrderItemId]
          return {
            ...log,
            productName: item?.name ?? '—',
            productSize: item ? `${item.color} · ${item.size}` : '',
          }
        }),
    [logs, itemMap]
  )

  return (
    <AppTable
      rows={rows}
      defaultHeaders={HEADERS}
      height={300}
      getRowId={({ row }) => (row as LogRow)._id}
    />
  )
}
