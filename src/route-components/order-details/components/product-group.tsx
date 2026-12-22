import { useState, useMemo, useCallback, useContext, useRef, memo } from 'react'
import { type RowSelectionChangeProps } from 'simple-table-core'
import { type TableAPI } from '@simple-table/react'
import { type Id } from 'convex/_generated/dataModel'
import { Button } from '@/components/ui/button'
import { values, pick, omit, groupBy } from 'ramda'
import AppTable from '@/components/ui/app-table'
import { DialogContext } from '@/contexts/dialog'
import { useUpdateSelectedOrderItemsBrandingType, useCreateProductionTasks } from '../actions'
import { useCan } from '@/hooks/use-can'
import { type OrderItem } from '../types'
import { itemHeaders } from './item-cells'
import { BulkBrandingForm } from '../forms/bulk-branding-form'
import { Factory, Loader2 } from 'lucide-react'
import clsx from 'clsx'

const combineGroupItems = (items: any) => {
  const arrayOfItems = values(items);
  const combine = arrayOfItems.map((el) => {
    let firstItem = pick(['name'], el[0]) as OrderItem;
    return {
      ...firstItem,
      data: el,
    }
  })

  return combine;
}

export const ProductGroup = memo(({ items, productionOrderId, readOnly }: { items: OrderItem[]; productionOrderId: string; readOnly?: boolean }) => {
  const groupedItems = useMemo(() => groupBy(i => i.name, items), [items])
  const combineToTable = useMemo(() => combineGroupItems(groupedItems), [items])
  const tableRef = useRef<TableAPI>(null);
  const [tableKey, setTableKey] = useState(0)
  const nestedTableRef = useRef<TableAPI>(null);
  const { openDialog, closeDialog } = useContext(DialogContext)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const { mutateAsync: updateSelected } = useUpdateSelectedOrderItemsBrandingType()
  const { mutate: createTasks, isPending: isSending } = useCreateProductionTasks()
  const canLaunch = useCan()('/app/production-orders', 'launch')

  const handleSelectionChange = useCallback(({ selectedRows }: RowSelectionChangeProps) => {
    setSelectedIds(new Set(selectedRows))
  }, [])

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set())
    setTableKey(k => k + 1)
  }, [])

  const handleNestedSelect = useCallback(({ selectedRows, row }: RowSelectionChangeProps) => {
    const rowId = (row as OrderItem)._id
    const isSelected = [...selectedRows].some(id => id.includes(rowId))
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (isSelected) {
        next.add(rowId)
      } else {
        next.delete(rowId)
      }
      return next
    })
  }, [])

  // Selected items that can still be sent — already-sent ones are skipped.
  const sendableIds = useMemo(
    () => items.filter(i => selectedIds.has(i._id) && !i.inProduction).map(i => i._id as Id<'productionOrderItems'>),
    [items, selectedIds]
  )

  const handleSendSelected = useCallback(() => {
    createTasks(
      { productionOrderId: productionOrderId as Id<'productionOrders'>, itemIds: sendableIds },
      { onSuccess: clearSelection },
    )
  }, [productionOrderId, sendableIds, createTasks, clearSelection])

  const handleConfigureSelected = useCallback(() => {
    const firstId = [...selectedIds][0]
    const firstItem = items.find(i => i._id === firstId)
    const id = openDialog({
      title: `Налаштувати вибрані (${selectedIds.size})`,
      content: (
        <BulkBrandingForm
          defaultValues={{
            brandingType:        firstItem?.brandingType        ?? [],
            cuttingBrandingType: firstItem?.cuttingBrandingType ?? [],
            brandingComment:     firstItem?.brandingComment     ?? '',
            sewingComment:       firstItem?.sewingComment       ?? '',
          }}
          onSubmit={({ brandingType, cuttingBrandingType, brandingComment, sewingComment }) => {
            updateSelected({
              itemIds: [...selectedIds] as Id<'productionOrderItems'>[],
              brandingType:        brandingType.length        ? brandingType        : undefined,
              cuttingBrandingType: cuttingBrandingType.length ? cuttingBrandingType : undefined,
              brandingComment:     brandingComment  || undefined,
              sewingComment:       sewingComment    || undefined,
            })
            closeDialog(id)
            clearSelection()
          }}
        />
      ),
    })
  }, [selectedIds, items, updateSelected, openDialog, closeDialog, clearSelection])

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="flex min-h-0 flex-1 flex-col">
        {!readOnly && (
          <div className={
            clsx("flex items-center gap-2 mb-2 overflow-x-auto opacity-30 transition-opacity [scrollbar-width:none] [&>*]:shrink-0",
              selectedIds.size > 0 && 'opacity-100'
            )
          }>
            <Button
              size="sm"
              type="button"
              variant="ghost"
              onClick={handleConfigureSelected}
              className="h-7 bg-card text-xs shadow-xs"
            >
              {`Налаштувати вибрані (${selectedIds.size})`}
            </Button>
            {canLaunch && <Button
              key={`send-${isSending}`}
              size="sm"
              type="button"
              onClick={handleSendSelected}
              disabled={sendableIds.length === 0 || isSending}
              className="h-7 text-xs"
            >
              {isSending
                ? <Loader2 size={14} className="animate-spin" />
                : <Factory size={14} />}
              <span>{`На виробництво (${sendableIds.length})`}</span>
            </Button>}
          </div>
        )}
        <div className="min-h-0 flex-1">
        <AppTable
          height="100%"
          key={tableKey}
          ref={tableRef}
          hideHeader={true}
          expandAll={true}
          rows={combineToTable}
          rowGrouping={['data']}
          onRowSelectionChange={handleSelectionChange}
          getRowId={({ row }) => (row as OrderItem)._id}
          defaultHeaders={itemHeaders(nestedTableRef, handleNestedSelect, readOnly)}
        />
        </div>
      </div>
    </div>
  )
})
