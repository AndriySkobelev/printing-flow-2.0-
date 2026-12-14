import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { type Id } from 'convex/_generated/dataModel'
import { Button } from '@/components/ui/button'
import { MyPopover } from '@/components/my-popover'
import { IdentifierForm } from '../forms/identifier-form'
import { useUpdateBrandingTask } from '../actions'

type Props = {
  brandingTaskId: string
  identifierName?: string | null
}

export const IdentifierPopover = ({ brandingTaskId, identifierName }: Props) => {
  const [open, setOpen] = useState(false)
  const { mutate: updateTask } = useUpdateBrandingTask(() => setOpen(false))

  return (
    <MyPopover
      align="start"
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button variant="ghost" size="icon" className="size-7 shrink-0 text-fg-subtle hover:text-foreground">
          <Pencil className="size-3.5" />
        </Button>
      }
      content={
        <IdentifierForm
          identifierName={identifierName}
          actionSubmit={value => updateTask({ brandingTaskId: brandingTaskId as Id<'brandingTasks'>, identifierName: value })}
        />
      }
    />
  )
}
