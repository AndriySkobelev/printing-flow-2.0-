import { type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type SegmentedOption<T extends string> = {
  value:  T
  label:  ReactNode
  title?: string
}

type Props<T extends string> = {
  value:            T
  options:          SegmentedOption<T>[]
  onValueChange:    (value: T) => void
  // A click on the option that is already selected; without it nothing happens.
  onSelectedClick?: () => void
  // Options share the full width instead of sizing to their content.
  isStretched?:     boolean
  className?:       string
}

export const SegmentedControl = <T extends string>({
  value, options, onValueChange, onSelectedClick, isStretched = false, className,
}: Props<T>) => (
  <div role="radiogroup" className={cn('flex h-11 items-center gap-1 rounded-lg bg-muted p-1', className)}>
    {options.map(option => {
      const isSelected = option.value === value
      return (
        <Button
          key={option.value}
          type="button"
          variant="ghost"
          role="radio"
          aria-checked={isSelected}
          title={option.title}
          onClick={() => (isSelected ? onSelectedClick?.() : onValueChange(option.value))}
          className={cn(
            'h-full gap-2 px-2.5 py-0 text-xs font-medium',
            isStretched && 'flex-1',
            isSelected
              ? 'bg-background text-foreground shadow-sm hover:bg-background'
              : 'text-fg-secondary hover:bg-chip-strong hover:text-foreground',
          )}
        >
          {option.label}
        </Button>
      )
    })}
  </div>
)
