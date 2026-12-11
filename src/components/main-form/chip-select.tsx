import { useFieldContext } from '@/components/main-form'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface FormChipSelectProps {
  options: { value: string; label: string }[]
  className?: string
}

export const FormChipSelect = ({ options, className }: FormChipSelectProps) => {
  const field = useFieldContext<string>()

  return (
    <div className={cn('flex flex-wrap gap-1.5', className)}>
      {options.map(option => {
        const active = field.state.value === option.value
        return (
          <Button
            key={option.value}
            type="button"
            variant={active ? 'default' : 'outline'}
            onClick={() => field.handleChange(option.value)}
            className={cn(
              'h-8 rounded-full px-3 text-[13px] shadow-none',
              active ? 'border border-primary' : 'text-fg-secondary',
            )}
          >
            {option.label}
          </Button>
        )
      })}
    </div>
  )
}

export default FormChipSelect
