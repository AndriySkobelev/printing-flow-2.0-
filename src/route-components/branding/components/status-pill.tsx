import { cn } from '@/lib/utils'

const STATUSES: Record<string, { label: string; className: string }> = {
  new:         { label: 'Нове',     className: 'bg-status-new text-status-new-fg' },
  in_progress: { label: 'В роботі', className: 'bg-status-progress text-status-progress-fg' },
  done:        { label: 'Готово',   className: 'bg-status-done text-status-done-fg' },
  paused:      { label: 'Пауза',    className: 'bg-status-cancelled text-status-cancelled-fg' },
  waiting:     { label: 'Очікує',   className: 'bg-status-cancelled text-status-cancelled-fg' },
}

export const StatusPill = ({ status }: { status?: string | null }) => {
  const cfg = status ? STATUSES[status] : undefined
  if (!cfg) return null

  return (
    <span className={cn('shrink-0 rounded-full px-2.5 py-0.5 text-[11.5px] font-medium', cfg.className)}>
      {cfg.label}
    </span>
  )
}
