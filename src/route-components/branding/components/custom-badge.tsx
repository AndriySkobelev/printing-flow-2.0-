import { Sparkles } from 'lucide-react'
import { MyPopover } from '@/components/my-popover'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type Props = {
  isCustomCut?: boolean
  isCustomSewing?: boolean
  customCutComment?: string
  customSewingComment?: string
  className?: string
}

const CustomPart = ({ label, comment }: { label: string; comment?: string }) => (
  <div className="flex flex-col gap-0.5">
    <span className="text-label">{label}</span>
    <span className="text-xs font-medium text-foreground">Індивідуальний</span>
    {comment && <p className="text-xs text-status-sent-fg">{comment}</p>}
  </div>
)

export const CustomBadge = ({ isCustomCut, isCustomSewing, customCutComment, customSewingComment, className }: Props) => {
  if (!isCustomCut && !isCustomSewing) return null

  return (
    <MyPopover
      align="start"
      trigger={
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={cn('size-6 shrink-0 text-status-sent-dot hover:bg-status-sent hover:text-status-sent-fg', className)}
        >
          <Sparkles className="size-3.5" />
        </Button>
      }
      content={
        <div className="flex flex-col gap-2 p-3 w-56">
          {isCustomCut && <CustomPart label="Крій" comment={customCutComment} />}
          {isCustomSewing && <CustomPart label="Пошив" comment={customSewingComment} />}
        </div>
      }
    />
  )
}
