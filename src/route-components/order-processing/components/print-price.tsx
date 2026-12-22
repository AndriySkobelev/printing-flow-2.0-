import { useContext, useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { useStore } from '@tanstack/react-form'
import { Plus, Settings2, Trash2, X } from 'lucide-react'
import { api } from 'convex/_generated/api'
import { type Id } from 'convex/_generated/dataModel'
import {
  MAX_PRINTS_PER_ITEM,
  canEditServicePricing,
  isLargePrint,
  itemUnitPrice,
  printUnitPrice,
} from 'convex/lib/printPricing'
import {
  LABELS,
  LABEL_KINDS,
  labelRecommendedMinQuantity,
  labelUnitPrice,
  type LabelKind,
} from 'convex/lib/labelPricing'
import { useAppForm } from '@/components/main-form'
import { Button } from '@/components/ui/button'
import { DialogContext } from '@/contexts/dialog'
import { useAuth } from '@/hooks/auth-hooks'
import { cn } from '@/lib/utils'
import { useUpdateServicePricing } from '../actions'
import { ServicePricingForm, type ServicePricing } from './service-pricing-form'

type ServiceKind = 'print' | LabelKind

type ServiceLine = { kind: ServiceKind | null; widthCm: string; lengthCm: string; quantity: string }

const EMPTY_SERVICE: ServiceLine = { kind: null, widthCm: '', lengthCm: '', quantity: '' }

type ServicePrice =
  | { type: 'print'; price: number; large: boolean; minQty?: never; belowMin?: never }
  | { type: 'label'; price: number | null; minQty: number; belowMin: boolean; large?: never }

const SERVICE_OPTIONS = [
  { value: 'print', label: 'Друк' },
  ...LABEL_KINDS.map(kind => ({ value: kind, label: `Бірка: ${LABELS[kind].title}` })),
]

// An empty label size falls back to the label kind's default.
const optionalNumber = (value: string) => (value.trim() === '' ? undefined : toNumber(value))

const CARD = 'flex flex-col gap-3 rounded-xl bg-background p-3 shadow-[0px_0px_3px_#021b333d]'

const toNumber = (value?: number | string | null) => Number(value) || 0

const formatMoney = (value: number) =>
  `${value.toLocaleString('uk-UA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} грн`

const ServicePricingButton = ({ pricing }: { pricing: ServicePricing }) => {
  const { openDialog, closeDialog, setIsLoading } = useContext(DialogContext)
  const { mutate: save } = useUpdateServicePricing()

  const open = () => {
    const id = openDialog({
      title: 'Ціни послуг',
      className: 'sm:max-w-2xl',
      withForm: true,
      formId: 'service-pricing-form',
      content: (
        <ServicePricingForm
          formId="service-pricing-form"
          pricing={pricing}
          onSubmit={(next) => {
            setIsLoading(true)
            save(next, { onSuccess: () => closeDialog(id), onSettled: () => setIsLoading(false) })
          }}
        />
      ),
    })
  }

  return (
    <Button type="button" variant="ghost" size="icon" className="size-7 text-muted-foreground" onClick={open}>
      <Settings2 size={15} />
    </Button>
  )
}

const SummaryRow = ({ label, quantity, price }: { label: string; quantity: number; price: number }) => (
  <div className="grid grid-cols-[1fr_auto_auto_auto] items-baseline gap-x-3 text-sm tabular-nums">
    <span className="truncate">{label}</span>
    <span className="text-right text-muted-foreground">{quantity} ×</span>
    <span className="text-right">{formatMoney(price)}</span>
    <span className="min-w-28 text-right font-medium">{formatMoney(price * quantity)}</span>
  </div>
)

const PrintCalculation = ({ hidden, onTitleChange }: { hidden: boolean; onTitleChange: (title?: string) => void }) => {
  const { user } = useAuth()
  const { data: specs = [] } = useQuery(convexQuery(api.queries.specifications.getSpecifications, {}))
  const { data: pricing } = useQuery(convexQuery(api.queries.settings.getServicePricing, {}))
  const bases = pricing?.print

  const form = useAppForm({
    defaultValues: {
      specificationId: null as Id<'specifications'> | null,
      quantity: '',
      services: [{ ...EMPTY_SERVICE, kind: 'print' }] as ServiceLine[],
    },
  })
  const values = useStore(form.store, state => state.values)

  const spec = specs.find(s => s._id === values.specificationId)
  const quantity = toNumber(values.quantity)
  const salePrice = toNumber(spec?.salePrice)
  const itemPrice = itemUnitPrice(salePrice, quantity)

  const servicePrices = values.services.map((service): ServicePrice | null => {
    // An empty run follows the item quantity.
    const serviceQty = toNumber(service.quantity) || quantity
    if (service.kind === 'print') {
      const widthCm = toNumber(service.widthCm)
      const heightCm = toNumber(service.lengthCm)
      return bases && widthCm > 0 && heightCm > 0 && serviceQty > 0
        ? { type: 'print', price: printUnitPrice({ widthCm, heightCm, quantity: serviceQty }, bases), large: isLargePrint({ widthCm, heightCm }) }
        : null
    }
    if (!service.kind || !pricing) return null
    const size = { kind: service.kind, widthCm: optionalNumber(service.widthCm), lengthCm: optionalNumber(service.lengthCm) }
    const minQty = labelRecommendedMinQuantity(size, pricing.labels)
    return serviceQty > 0
      ? { type: 'label', price: labelUnitPrice({ ...size, quantity: serviceQty }, pricing.labels), minQty, belowMin: serviceQty < minQty }
      : { type: 'label', price: null, minQty, belowMin: false }
  })
  const sumOf = (type: ServicePrice['type']) =>
    servicePrices.reduce((sum, p) => sum + (p?.type === type ? p.price ?? 0 : 0), 0)
  const printPrice = sumOf('print')
  const labelPrice = sumOf('label')
  const printCount = values.services.filter(s => s.kind === 'print').length

  const unitTotal = itemPrice + printPrice + labelPrice

  const specOptions = specs.map(s => ({ value: s._id, label: s.name }))

  useEffect(() => onTitleChange(spec?.name), [spec?.name])

  return (
    <div className={cn('flex flex-col gap-3 p-1 lg:flex-row lg:items-start', hidden && 'hidden')}>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <section className={CARD}>
          <h2 className="text-sm font-semibold">Виріб</h2>
          <div className="flex items-end gap-1.5">
            <form.AppField
              name="specificationId"
              children={(f) => <f.FormSelect label="Виріб" className="flex-3 min-w-0" options={specOptions} />}
            />
            <form.AppField
              name="quantity"
              children={(f) => <f.FormTextNumberField type="number" label="Тираж" className="flex-1 min-w-20" />}
            />
          </div>
          {spec && !salePrice && (
            <p className="ml-2 text-xs text-red-600">У специфікації не вказана ціна продажу</p>
          )}
        </section>

        <section className={CARD}>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold">Послуги</h2>
            <div className="ml-auto">
              {pricing && canEditServicePricing(user?.role) && <ServicePricingButton pricing={pricing} />}
            </div>
          </div>
          <form.Field name="services" mode="array">
            {(field) => (
              <div className="flex flex-col gap-3">
                {values.services.map((service, i) => {
                  const label = service.kind && service.kind !== 'print' ? LABELS[service.kind] : null
                  const price = servicePrices[i]
                  return (
                    <div key={i} className="flex flex-col gap-1 max-md:border-b max-md:border-divider max-md:pb-3 max-md:last:border-b-0">
                      <div className="flex items-end gap-1.5 max-md:flex-wrap">
                        <span className="mb-2.5 w-3 shrink-0 text-xs text-muted-foreground max-md:hidden">{i + 1}</span>
                        <form.AppField
                          name={`services[${i}].kind`}
                          children={(f) => (
                            <f.FormSelect
                              label="Послуга"
                              className="flex-2 min-w-28 max-md:basis-full"
                              options={SERVICE_OPTIONS.map(o => ({
                                ...o,
                                isDisabled: o.value === 'print' && service.kind !== 'print' && printCount >= MAX_PRINTS_PER_ITEM,
                              }))}
                            />
                          )}
                        />
                        <form.AppField
                          name={`services[${i}].widthCm`}
                          children={(f) => (
                            <f.FormTextNumberField
                              type="number"
                              label="Шир., см"
                              placeholder={label?.defaultWidthCm != null ? String(label.defaultWidthCm) : undefined}
                              className="flex-[0.7] min-w-[34px]"
                            />
                          )}
                        />
                        <form.AppField
                          name={`services[${i}].lengthCm`}
                          children={(f) => (
                            <f.FormTextNumberField
                              type="number"
                              label={service.kind === 'print' ? 'Вис., см' : 'Довж., см'}
                              placeholder={label ? String(label.defaultLengthCm) : undefined}
                              className="flex-[0.7] min-w-[34px]"
                            />
                          )}
                        />
                        <form.AppField
                          name={`services[${i}].quantity`}
                          children={(f) => (
                            <f.FormTextNumberField
                              type="number"
                              label="Тираж"
                              placeholder={quantity ? String(quantity) : undefined}
                              className="flex-[0.7] min-w-[34px]"
                            />
                          )}
                        />
                        <div className="flex h-9.5 w-22 shrink-0 flex-col items-end justify-center tabular-nums">
                          <span className="text-sm font-medium">{price?.price != null ? formatMoney(price.price) : '—'}</span>
                          {price?.large && <span className="text-[10px] text-muted-foreground">великий</span>}
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-9.5 w-8 shrink-0 text-muted-foreground"
                          onClick={() => field.removeValue(i)}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </div>
                      {label && price && (
                        <p className="ml-5 text-[11px] text-muted-foreground">
                          {label.leadTime} · {label.note}
                          {price.belowMin && (
                            <span className="text-red-600"> · рекомендований мінімальний тираж {Math.round(price.minQty)} шт</span>
                          )}
                        </p>
                      )}
                    </div>
                  )
                })}
                <Button type="button" variant="secondary" className="self-start" onClick={() => field.pushValue(EMPTY_SERVICE)}>
                  <Plus size={14} /> Додати послугу
                </Button>
              </div>
            )}
          </form.Field>
        </section>
      </div>

      <section className={cn(CARD, 'min-w-0 lg:w-[30%] lg:shrink-0')}>
        <h2 className="text-sm font-semibold">Вартість</h2>
        <SummaryRow label={spec?.name ?? 'Виріб'} quantity={quantity} price={itemPrice} />
        <SummaryRow label="Нанесення принта" quantity={quantity} price={printPrice} />
        {labelPrice > 0 && <SummaryRow label="Бірки з пришиванням" quantity={quantity} price={labelPrice} />}
        <div className="mt-1 grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-1 rounded-lg bg-muted/50 p-3">
            <span className="text-[11px] text-muted-foreground">Ціна за виріб з послугами</span>
            <span className="text-lg font-semibold tabular-nums leading-none">{formatMoney(unitTotal)}</span>
          </div>
          <div className="flex flex-col gap-1 rounded-lg bg-primary p-3 text-primary-foreground">
            <span className="text-[11px] text-primary-foreground/80">Сума за все замовлення</span>
            <span className="text-lg font-semibold tabular-nums leading-none">{formatMoney(unitTotal * quantity)}</span>
          </div>
        </div>
      </section>
    </div>
  )
}

type Calculation = { id: number; title?: string }

export const PrintPrice = () => {
  const [calculations, setCalculations] = useState<Calculation[]>([{ id: 1 }])
  const [activeId, setActiveId] = useState(1)

  const add = () => {
    const id = Math.max(...calculations.map(c => c.id)) + 1
    setCalculations(prev => [...prev, { id }])
    setActiveId(id)
  }

  const remove = (id: number) => {
    const index = calculations.findIndex(c => c.id === id)
    const rest = calculations.filter(c => c.id !== id)
    setCalculations(rest)
    if (id === activeId) setActiveId(rest[Math.max(0, index - 1)].id)
  }

  const setTitle = (id: number, title?: string) =>
    setCalculations(prev => prev.map(c => (c.id === id ? { ...c, title } : c)))

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-1 overflow-x-auto p-1">
        {calculations.map((c, i) => (
          <div
            key={c.id}
            className={cn(
              'flex shrink-0 items-center rounded-lg',
              c.id === activeId ? 'bg-background shadow-[0px_0px_3px_#021b333d]' : 'text-muted-foreground',
            )}
          >
            <Button type="button" variant="ghost" className="h-8 max-w-48 px-3 hover:bg-transparent" onClick={() => setActiveId(c.id)}>
              <span className="truncate">{c.title ?? `Виріб ${i + 1}`}</span>
            </Button>
            {calculations.length > 1 && (
              <Button type="button" variant="ghost" size="icon" className="-ml-2 mr-1 size-6 text-muted-foreground" onClick={() => remove(c.id)}>
                <X size={13} />
              </Button>
            )}
          </div>
        ))}
        <Button type="button" variant="ghost" size="icon" className="size-8 shrink-0 text-muted-foreground" onClick={add}>
          <Plus size={16} />
        </Button>
      </div>
      {calculations.map(c => (
        <PrintCalculation key={c.id} hidden={c.id !== activeId} onTitleChange={title => setTitle(c.id, title)} />
      ))}
    </div>
  )
}
