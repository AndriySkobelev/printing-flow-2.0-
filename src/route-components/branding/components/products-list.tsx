import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { buildProductGroups } from '../utils'
import { useLogDialog } from '../use-log-dialog'
import { type BrandingTask, type ProgressItem } from '../types'
import { ProductSection } from './product-section'

type Props = {
  task: BrandingTask
  items: ProgressItem[]
}

export const ProductsList = ({ task, items }: Props) => {
  const openLogDialog = useLogDialog(task)
  const groups = useMemo(() => buildProductGroups(items), [items])
  const [closed, setClosed] = useState<Record<string, boolean>>({})

  if (groups.length === 0) return <p className="py-6 text-center text-sm text-muted-foreground">Немає товарів</p>

  const allClosed = groups.every(g => closed[g.key])

  const toggleAll = () =>
    setClosed(allClosed ? {} : Object.fromEntries(groups.map(g => [g.key, true])))

  return (
    <div className="flex flex-col gap-2.5 md:gap-5">
      {groups.length > 1 && (
        <Button variant="ghost" size="sm" onClick={toggleAll} className="-my-1 self-end text-fg-secondary">
          {allClosed ? 'Розгорнути всі' : 'Згорнути всі'}
        </Button>
      )}
      {groups.map(group => (
        <ProductSection
          key={group.key}
          group={group}
          open={!closed[group.key]}
          onOpenChange={open => setClosed(prev => ({ ...prev, [group.key]: !open }))}
          onOpen={item => openLogDialog({ item })}
        />
      ))}
    </div>
  )
}
