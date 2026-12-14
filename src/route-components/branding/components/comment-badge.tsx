import { MessageSquareText } from 'lucide-react'
import { MyPopover } from '@/components/my-popover'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type Props = {
  comment?: string | null
  className?: string
}

export const CommentBadge = ({ comment, className }: Props) => {
  if (!comment) return null

  return (
    <MyPopover
      align="start"
      trigger={
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={cn('size-6 shrink-0 text-status-new-fg hover:bg-status-new', className)}
        >
          <MessageSquareText className="size-3.5" />
        </Button>
      }
      content={
        <div className="flex flex-col gap-0.5 p-3 w-56">
          <span className="text-label">Брендування</span>
          <p className="text-xs text-foreground">{comment}</p>
        </div>
      }
    />
  )
}
