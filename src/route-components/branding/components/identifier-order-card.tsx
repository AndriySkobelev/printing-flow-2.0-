import { Check, Plus } from 'lucide-react'
import { type Id } from 'convex/_generated/dataModel'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { formatDate } from '../utils'
import { useAddFilesToOrder } from '../actions'
import { type BrandingTask } from '../types'
import { type AttachedFile, getUrl, isImage } from './images-section'
import { IdentifierPhoto } from './identifier-photo'

type Props = {
  task: BrandingTask
  current: BrandingTask
  onSelect: (id: string) => void
}

export const IdentifierOrderCard = ({ task, current, onSelect }: Props) => {
  const { mutate: addFiles, isPending } = useAddFilesToOrder()
  const isCurrent = task._id === current._id
  const images = ((task.attachedFiles ?? []) as AttachedFile[]).filter(isImage)
  const currentUrls = new Set(((current.attachedFiles ?? []) as AttachedFile[]).map(getUrl))
  const missing = images.filter(f => !currentUrls.has(getUrl(f)))

  const add = (files: AttachedFile[]) =>
    addFiles({ productionOrderId: current.productionOrderId as Id<'productionOrders'>, files })

  return (
    <div
      onClick={() => !isCurrent && onSelect(task._id)}
      className={cn(
        'flex flex-col gap-3 rounded-lg border border-border bg-card p-3',
        !isCurrent && 'cursor-pointer transition-colors hover:border-ring',
      )}
    >
      <div className="flex items-center justify-between gap-2 max-md:order-first md:order-2">
        <span className="flex items-center gap-2 text-sm font-medium tabular-nums">
          № {task.keycrmOrderId}
          {isCurrent && (
            <span className="rounded bg-primary px-1.5 py-px text-[11px] font-medium text-primary-foreground">Поточне</span>
          )}
        </span>
        <span className="text-xs text-muted-foreground tabular-nums">{formatDate(task.endDate)}</span>
      </div>

      <div className="flex gap-2 overflow-x-auto p-1 md:order-1">
        {images.length === 0 && <span className="py-4 text-xs text-fg-subtle">Немає фото</span>}
        {images.map((file, i) => {
          const url = getUrl(file)
          return (
            <IdentifierPhoto
              key={`${url}-${i}`}
              url={url}
              inCurrent={isCurrent ? undefined : currentUrls.has(url)}
              onAdd={() => add([file])}
            />
          )
        })}
      </div>

      {!isCurrent && missing.length > 0 && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isPending}
          onClick={e => { e.stopPropagation(); add(missing) }}
          className="order-3 w-full shadow-none"
        >
          <Plus className="size-3.5" />
          Додати {missing.length} фото в поточне
        </Button>
      )}
      {!isCurrent && images.length > 0 && missing.length === 0 && (
        <span className="order-3 flex items-center gap-1.5 text-xs text-status-done-fg">
          <Check className="size-3.5" />
          Усі фото вже в поточному
        </span>
      )}
    </div>
  )
}
