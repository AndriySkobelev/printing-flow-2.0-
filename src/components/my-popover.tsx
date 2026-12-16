import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

type MyPopoverProps = {
  withArrow?: boolean
  trigger: React.ReactNode
  content: React.ReactNode
  align?: "start" | "center" | "end"
  open?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}

export function MyPopover({
  align = 'end',
  trigger,
  content,
  withArrow = false,
  open,
  onOpenChange,
  className,
}: MyPopoverProps) {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        {trigger}
      </PopoverTrigger>
      <PopoverContent align={align} className={cn("w-fit", className)} withArrow={withArrow}>
        {content}
      </PopoverContent>
    </Popover>
  )
}
