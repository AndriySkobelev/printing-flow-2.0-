import { type ReactNode, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { cn } from '@/lib/utils'

type ExpandableSectionProps = {
  title: ReactNode
  // Sits right after the title, outside the toggle, so a click on it does not fold.
  action?: ReactNode
  children: ReactNode
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
  triggerClassName?: string
  contentClassName?: string
}

const ExpandableSection = ({
  title,
  action,
  children,
  defaultOpen = false,
  open,
  onOpenChange,
  className,
  triggerClassName,
  contentClassName,
}: ExpandableSectionProps) => {
  const [innerOpen, setInnerOpen] = useState(defaultOpen)
  const isOpen = open ?? innerOpen

  const trigger = (
    <CollapsibleTrigger
      className={cn(
        'flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground',
        triggerClassName,
      )}
    >
      <ChevronDown
        size={12}
        className={cn('shrink-0 transition-transform duration-200', !isOpen && '-rotate-90')}
      />
      {title}
    </CollapsibleTrigger>
  )

  const handleOpenChange = (next: boolean) => {
    setInnerOpen(next)
    onOpenChange?.(next)
  }

  return (
    <Collapsible open={isOpen} onOpenChange={handleOpenChange} className={cn('flex flex-col gap-2', className)}>
      {action
        ? <div className="flex items-center justify-between gap-2">{trigger}{action}</div>
        : trigger}
      <CollapsibleContent className={cn('flex flex-col gap-2', contentClassName)}>{children}</CollapsibleContent>
    </Collapsible>
  )
}

export { ExpandableSection }
