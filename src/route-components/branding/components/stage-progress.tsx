import { Button } from '@/components/ui/button'
import { ProgressBar } from '@/components/progress-bar'
import { cn } from '@/lib/utils'

type Props = {
  label: string
  done: number
  total: number
  dotClassName: string
  active: boolean
  onClick: () => void
}

export const StageProgress = ({ label, done, total, dotClassName, active, onClick }: Props) => (
  <Button
    type="button"
    variant="ghost"
    onClick={onClick}
    className={cn('h-auto flex-col items-stretch gap-2 rounded-lg px-2 py-1.5 font-normal', active && 'bg-chip')}
  >
    <span className="flex items-center justify-between gap-2 text-[12.5px]">
      <span className="flex items-center gap-1.5 text-fg-secondary">
        <span className={cn('size-[7px] rounded-full', dotClassName)} />
        {label}
      </span>
      <span className="font-medium tabular-nums">{done}/{total}</span>
    </span>
    <ProgressBar done={done} total={total} color={dotClassName} className="h-1 bg-track" />
  </Button>
)
