import { type ReactNode, useCallback, useContext, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { api } from 'convex/_generated/api'
import { type Id } from 'convex/_generated/dataModel'
import { useUpdateAllOrderItemsBrandingType, useAddProductionOrderItems } from './actions'
import { ArrowLeft, Truck, Plus, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useCan } from '@/hooks/use-can'
import { OrderImages } from './components/order-images'
import { DialogContext } from '@/contexts/dialog'
import { DrawerContext } from '@/contexts/drawer'
import { type OrderItem } from './types'
import { ProgressSection } from './components/progress-section'
import { AdditionalInfoSection } from './components/additional-info-section'
import { ProductGroup } from './components/product-group'
import { BulkBrandingForm } from './forms/bulk-branding-form'
import AddProductForm from './forms/add-product'
import { SubcontractorSection } from './components/subcontractor-section'
import { MaterialsSection } from './components/materials-section'
import { OrderLogs } from '@/components/order-logs'
// ─── Types ────────────────────────────────────────────────────────────────────

export type Props = {
  productionOrderId: string | null
  onBack?: () => void
  readOnly?: boolean
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatDate = (ts: number) =>
  new Date(ts).toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit', year: '2-digit' })

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  new:           { label: 'Нове',         className: 'bg-blue-100 text-blue-700' },
  on_production: { label: 'У виробництві', className: 'bg-cyan-100 text-cyan-700' },
  in_progress:   { label: 'В роботі',     className: 'bg-amber-100 text-amber-700' },
  dispatched:    { label: 'Відправлено',  className: 'bg-purple-100 text-purple-700' },
  done:          { label: 'Виконано',     className: 'bg-green-100 text-green-700' },
  cancelled:     { label: 'Скасовано',    className: 'bg-gray-100 text-gray-500' },
}

// ─── ProductsSection ──────────────────────────────────────────────────────────

const ProductsSection = ({ items, productionOrderId, readOnly, headingStart }: { items: OrderItem[]; productionOrderId: string; readOnly?: boolean; headingStart?: ReactNode }) => {
  const { mutate: updateAll } = useUpdateAllOrderItemsBrandingType()
  const { mutate: addItems }  = useAddProductionOrderItems()
  const { openDialog, closeDialog } = useContext(DialogContext)

  const handleConfigureAll = useCallback(() => {
    const id = openDialog({
      title:   'Налаштувати всі',
      content: (
        <BulkBrandingForm
          onSubmit={({ brandingType, cuttingBrandingType, brandingComment, sewingComment }) => {
            updateAll({
              productionOrderId:   productionOrderId as Id<'productionOrders'>,
              brandingType:        brandingType.length        ? brandingType        : undefined,
              cuttingBrandingType: cuttingBrandingType.length ? cuttingBrandingType : undefined,
              brandingComment:     brandingComment  || undefined,
              sewingComment:       sewingComment    || undefined,
            })
            closeDialog(id)
          }}
        />
      ),
    })
  }, [productionOrderId, updateAll, openDialog, closeDialog])

  const handleAddProduct = useCallback(() => {
    const id = openDialog({
      title:     'Додати товар',
      className: 'sm:w-250 sm:max-w-250',
      withForm:  true,
      formId:    'add-product-form',
      content: (
        <AddProductForm
          formId="add-product-form"
          onSubmit={({ products }) => {
            addItems(
              {
                productionOrderId: productionOrderId as Id<'productionOrders'>,
                items: products.map(p => ({
                  productId:    p.productId as Id<'products'>,
                  name:         p.name,
                  sku:          p.sku ?? '',
                  color:        p.color,
                  size:         p.size,
                  quantity:     Number(p.quantity),
                  shipmentType: p.shipmentType,
                })),
              },
              { onSuccess: () => closeDialog(id) },
            )
          }}
        />
      ),
    })
  }, [productionOrderId, openDialog, closeDialog])

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-3 pt-3 pr-1 pb-1">
      <div className="flex items-center justify-between gap-2 overflow-x-auto [scrollbar-width:none] [&_*]:shrink-0">
        <div className='flex items-center gap-2'>
          {headingStart}
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground whitespace-nowrap">
            Товари ({items.length})
          </p>
          {!readOnly && (
            <Button size="sm" variant="ghost" className="h-7 bg-card text-xs shadow-xs" onClick={handleAddProduct}>
              <Plus size={14} />
              Додати товари
            </Button>
          )}
        </div>
        {!readOnly && (
          <div className='flex items-center gap-2'>
            <Button size="sm" variant="ghost" className="h-7 bg-card text-xs shadow-xs" onClick={handleConfigureAll}>
              Налаштувати всі
            </Button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">Немає товарів</p>
      ) : (
        <ProductGroup items={items} productionOrderId={productionOrderId} readOnly={readOnly} />
      )}
    </section>
  )
}

// ─── OrderDetailsContent ──────────────────────────────────────────────────────

const OrderDetailsContent = ({ productionOrderId, onBack, readOnly }: { productionOrderId: string; onBack?: () => void; readOnly?: boolean }) => {
  const { openDrawer } = useContext(DrawerContext)
  const [isInfoOpen, setIsInfoOpen] = useState(true)
  const { data: order } = useQuery(
    convexQuery(api.queries.orders.getProductionOrderDetails, {
      productionOrderId: productionOrderId as Id<'productionOrders'>,
    })
  )
  const handleOpenLogs = useCallback(() => {
    openDrawer({
      direction: 'right',
      title: 'Журнал змін',
      outerClose: true,
      className: 'w-120',
      content: <OrderLogs productionOrderId={productionOrderId} />,
    })
  }, [productionOrderId, openDrawer])

  if (!order) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="size-5 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    )
  }

  const items = order.items as OrderItem[]

  const infoToggle = (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      title={isInfoOpen ? 'Сховати інформацію' : 'Показати інформацію'}
      className="hidden shrink-0 max-lg:inline-flex pointer-coarse:inline-flex"
      onClick={() => setIsInfoOpen(open => !open)}
    >
      {isInfoOpen ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}
    </Button>
  )

  return (
    <div className="flex h-full overflow-hidden">

      {/* ── Left: order info ──────────────────────────────────────────── */}
      <div
        className={cn(
          'w-[min(25.75rem,calc(100vw_-_5rem))] shrink-0 overflow-hidden transition-[width,opacity,visibility] duration-300 ease-out',
          !isInfoOpen && 'max-lg:invisible max-lg:w-0 max-lg:opacity-0 pointer-coarse:invisible pointer-coarse:w-0 pointer-coarse:opacity-0',
        )}
      >
      {/* Fixed width, so the card slides away instead of squeezing; the padding
          keeps its shadow inside the clipped box. */}
      <div className="h-full w-[min(25.75rem,calc(100vw_-_5rem))] pt-0.5 pr-3 pb-1 pl-0.5">
      <div className="flex h-full flex-col overflow-y-auto rounded-lg bg-card shadow-sm">

        <div className="flex items-start gap-2 px-3 py-3 shrink-0">
          {onBack && (
            <Button variant="ghost" size="icon" onClick={onBack} className="-ml-1 size-8">
              <ArrowLeft />
            </Button>
          )}
          <div className="flex flex-col gap-1 min-w-0 flex-1">
            <div className='flex gap-2 items-center min-w-0'>
              <p className="text-sm font-semibold">#{order.keycrmOrderId}</p>
              <a href={`https://liube-golube.keycrm.app/app/orders/view/${order.keycrmOrderId}`} target="_blank" className="text-xs text-blue-400 underline">
                KeyCRM
              </a>
            </div>
            {order.keycrmManager && (
              <span className="text-xs text-muted-foreground truncate">{order.keycrmManager}</span>
            )}
            <span className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
              <Truck size={11} />
              <b className="text-foreground">{formatDate(order.plannedShipDate)}</b>
            </span>
          </div>
          <div className="flex flex-col justify-between items-end gap-1.5 shrink-0 self-stretch">
            {STATUS_CONFIG[order.status] && (
              <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${STATUS_CONFIG[order.status].className}`}>
                {STATUS_CONFIG[order.status].label}
              </span>
            )}
            <Button size="sm" variant="outline" className="h-7 text-xs" onClick={handleOpenLogs}>
              Журнал змін
            </Button>
          </div>
        </div>

        <OrderImages
          productionOrderId={productionOrderId}
          keycrmOrderId={order.keycrmOrderId}
          files={(order.attachedFiles ?? []) as any[]}
          readOnly={readOnly}
        />
        <div>
          <AdditionalInfoSection
            productionOrderId={productionOrderId}
            info={order.additionalInfo}
            readOnly={readOnly}
          />
        </div>
        <div>
          <ProgressSection
            cutDone={order.cutDone}           cutTotal={order.cutTotal}
            sewDone={order.sewDone}           sewTotal={order.sewTotal}
            brandingDone={order.brandingDone} brandingTotal={order.brandingTotal}
            packingDone={order.packingDone}   packingTotal={order.packingTotal}
            inProduction={order?.inProduction}
          />
        </div>

        <div>
          <MaterialsSection productionOrderId={productionOrderId} materialsReserved={order.materialsReserved} />
        </div>

        <div>
          <SubcontractorSection productionOrderId={productionOrderId} readOnly={readOnly} />
        </div>
      </div>
      </div>
      </div>

      {/* ── Right: products ───────────────────────────────────────────── */}
      <div className="flex min-w-0 flex-1 flex-col">
        <ProductsSection
          items={items}
          productionOrderId={productionOrderId}
          readOnly={readOnly}
          headingStart={infoToggle}
        />
      </div>
    </div>
  )
}

// ─── OrderDetails ─────────────────────────────────────────────────────────────

export const OrderDetails = ({ productionOrderId, onBack, readOnly: forceReadOnly }: Props) => {
  const can      = useCan()
  const readOnly = forceReadOnly || !can('/app/production-orders', 'edit')
  if (!productionOrderId) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-sm text-muted-foreground">Оберіть замовлення</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <OrderDetailsContent productionOrderId={productionOrderId} onBack={onBack} readOnly={readOnly} />
    </div>
  )
}
