import { useState } from 'react'
import { Check, Gauge } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { MyPopover } from '@/components/my-popover'
import { cn } from '@/lib/utils'
import { type Sewer } from '../types'
import { SewerAvatar } from './sewer-avatar'

type Props = {
  sewers:        Sewer[]
  value:         Sewer
  onChange:      (id: string) => void
  onCoefficient: () => void
  getLoad:       (id: string) => string
}

// The phone's stand-in for the row of sewers, which has no room there.
export const SewerPicker = ({ sewers, value, onChange, onCoefficient, getLoad }: Props) => {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <MyPopover
      align="center"
      open={isOpen}
      onOpenChange={setIsOpen}
      className="w-64 gap-0 p-1"
      trigger={
        <Button type="button" variant="outline" className="h-11 gap-2 rounded-lg bg-card pr-3 pl-1.5">
          <SewerAvatar sewer={value} className="size-8 text-sm" />
          <span className="text-sm font-semibold">{value.name.split(' ')[0]}</span>
          <span className="flex items-center gap-1 text-xs font-normal text-muted-foreground tabular-nums">
            {getLoad(value.id)} ·
            <Gauge className="size-3.5" />
            {`×${value.coefficient}`}
          </span>
        </Button>
      }
      content={
        <>
          {sewers.map(s => (
            <Button
              key={s.id}
              type="button"
              variant="ghost"
              onClick={() => {
                setIsOpen(false)
                // Same as the desktop row: the selected sewer opens the coefficient.
                if (s.id === value.id) onCoefficient()
                else onChange(s.id)
              }}
              className="h-auto w-full justify-start gap-2 px-2 py-2 font-normal"
            >
              <SewerAvatar sewer={s} className="size-6 text-xs" />
              <span className="flex min-w-0 flex-col items-start leading-tight">
                <span className="truncate text-sm font-medium">{s.name}</span>
                <span className="text-xs text-muted-foreground tabular-nums">{`${getLoad(s.id)} · ×${s.coefficient}`}</span>
              </span>
              <Check className={cn('ml-auto size-4', s.id !== value.id && 'invisible')} />
            </Button>
          ))}
        </>
      }
    />
  )
}
