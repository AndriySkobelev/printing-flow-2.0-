import { ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type Props = {
  direction: 'up' | 'down'
  isVisible: boolean
  onClick: () => void
}

export const ScrollHintButton = ({ direction, isVisible, onClick }: Props) => {
  const Icon = direction === 'up' ? ChevronUp : ChevronDown

  return (
    <Button
      type="button"
      variant="ghost"
      aria-label={direction === 'up' ? 'Вище' : 'Нижче'}
      onClick={onClick}
      className={cn('h-7 w-14 rounded-none p-0 text-muted-foreground transition-opacity', !isVisible && 'pointer-events-none opacity-0')}
    >
      <Icon className="size-4" />
    </Button>
  )
}
