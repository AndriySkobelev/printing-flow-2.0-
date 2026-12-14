import { Sparkles } from 'lucide-react'
import { ProgressBar } from '@/components/progress-bar'
import { type ProductGroup } from '../types'

const colorsWord = (n: number) => (n === 1 ? 'колір' : n < 5 ? 'кольори' : 'кольорів')

export const ProductSectionTitle = ({ group }: { group: ProductGroup }) => {
  const isDone = group.total > 0 && group.done >= group.total

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <div className="flex min-w-0 items-center gap-2">
        {group.custom && <Sparkles className="size-3.5 shrink-0 text-status-sent-dot" />}
        <span className="truncate text-[15px] font-semibold md:text-sm">{group.name}</span>
        <span className="hidden shrink-0 text-[12.5px] text-fg-subtle sm:inline">
          {group.colors.length} {colorsWord(group.colors.length)} · {group.sizes.join(' · ')}
        </span>
        {group.defect > 0 && <span className="shrink-0 text-xs text-destructive">брак {group.defect}</span>}
        <span className="ml-auto shrink-0 text-[13px] tabular-nums">
          <b className="font-semibold">{group.done}</b>
          <span className="text-fg-subtle"> / {group.total}</span>
        </span>
      </div>
      <ProgressBar
        done={group.done}
        total={group.total}
        color={isDone ? 'bg-status-done-dot' : 'bg-primary'}
        className="h-[3px] bg-track"
      />
    </div>
  )
}
