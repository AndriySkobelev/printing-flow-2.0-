import { Check, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

type Props = {
  url: string
  // undefined for the current order's own photos: they get no badge.
  inCurrent?: boolean
  onAdd: () => void
}

export const IdentifierPhoto = ({ url, inCurrent, onAdd }: Props) => (
  <div className="relative shrink-0">
    <img src={url} alt="" decoding="async" className="size-14 rounded-md border border-border bg-muted object-cover" />
    {inCurrent === true && (
      <span className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full bg-status-done-dot text-white ring-2 ring-card">
        <Check className="size-3" />
      </span>
    )}
    {inCurrent === false && (
      <Button
        type="button"
        size="icon"
        onClick={e => { e.stopPropagation(); onAdd() }}
        className="absolute -right-1 -bottom-1 size-5 rounded-full ring-2 ring-card"
      >
        <Plus className="size-3" />
      </Button>
    )}
  </div>
)
