import { type FunctionReturnType } from 'convex/server'
import { api } from 'convex/_generated/api'
import { formatDate } from '../utils'

type Logs = NonNullable<FunctionReturnType<typeof api.queries.sewing.getOrderCuttingAndSewingProgress>>['cutting']['logs']

export const CuttingLogs = ({ logs }: { logs: Logs }) => {
  if (logs.length === 0) return <p className="py-2 text-center text-xs text-muted-foreground">Немає записів</p>

  return (
    <div className="flex flex-col divide-y divide-divider">
      {logs.map((log, i) => (
        <div key={i} className="flex items-center gap-2 py-1.5 text-xs">
          <span className="shrink-0 text-muted-foreground tabular-nums">{formatDate(log.timestamp, 'dd.MM HH:mm')}</span>
          <span className="flex-1 truncate font-medium">{log.specName}</span>
          <span className="shrink-0 text-muted-foreground">{log.color}</span>
          <span className="shrink-0 text-muted-foreground">{log.size}</span>
          <span className="shrink-0 font-semibold tabular-nums">{log.quantity} шт</span>
        </div>
      ))}
    </div>
  )
}
