import { toast } from 'sonner'
import { type PrintBases } from 'convex/lib/printPricing'
import { LABEL_PRICING_KEYS, type LabelPricing, type LabelPricingKey } from 'convex/lib/labelPricing'
import { useAppForm } from '@/components/main-form'

export type ServicePricing = { print: PrintBases; labels: LabelPricing }

type FieldKey = 'printStandard' | 'printLarge' | LabelPricingKey

const GROUPS: { title: string; fields: { key: FieldKey; label: string }[] }[] = [
  {
    title: 'Друк',
    fields: [
      { key: 'printStandard', label: 'Стандартний принт, грн' },
      { key: 'printLarge',    label: 'Великий принт, грн' },
    ],
  },
  {
    title: 'Бірки: загальне',
    fields: [
      { key: 'sewingPerPiece',      label: 'Пришивання, грн/шт' },
      { key: 'handlingFeePerOrder', label: 'Обробка, грн/замовлення' },
      { key: 'markupDefault',       label: 'Націнка, ×' },
      { key: 'markupJacquard',      label: 'Націнка жакарду, ×' },
      { key: 'edgeMarginCm',        label: 'Запас на край, см' },
    ],
  },
  {
    title: 'Жакард',
    fields: [
      { key: 'jacquardOrderCost', label: 'Витрати на замовлення, грн' },
    ],
  },
  {
    title: 'Сатин (домашній)',
    fields: [
      { key: 'satinTapeRollPrice',     label: 'Стрічка: рулон, грн' },
      { key: 'satinTapeRollLengthM',   label: 'Стрічка: намотка, м' },
      { key: 'satinRibbonRollPrice',   label: 'Рібон: рулон, грн' },
      { key: 'satinRibbonRollLengthM', label: 'Рібон: намотка, м' },
    ],
  },
  {
    title: 'Сатин (підрядник)',
    fields: [
      { key: 'contractorOrderCost',         label: 'Витрата на доставку' },
      { key: 'contractorSmallRunThreshold', label: 'Мін. тираж' },
      { key: 'contractorSmallRunSurcharge', label: 'Вартість мін. тиражу' },
    ],
  },
  {
    title: 'Клаптик',
    fields: [
      { key: 'patchPricePerM2',    label: 'Тканина, грн/м²' },
      { key: 'patchLengthMarginM', label: 'Запас по довжині, м' },
    ],
  },
  {
    title: 'Кіперка',
    fields: [
      { key: 'twillPricePerMSmallRun', label: 'Ціна до порогу, грн/м' },
      { key: 'twillPricePerMBulk',     label: 'Ціна від порогу, грн/м' },
      { key: 'twillBulkThresholdM',    label: 'Поріг довжини, м' },
    ],
  },
  {
    title: 'DTF (клаптик і кіперка)',
    fields: [
      { key: 'dtfPricePerCm2',       label: 'Друк, грн/см²' },
      { key: 'dtfSmallRunThreshold', label: 'Мін. тираж' },
      { key: 'dtfSmallRunFee',       label: 'Ціна за прижим' },
      { key: 'dtfBatchSize',         label: 'Партія, шт' },
      { key: 'dtfFeePerBatch',       label: 'За партію, грн' },
    ],
  },
]

const toValues = ({ print, labels }: ServicePricing): Record<FieldKey, string> => ({
  printStandard: String(print.standard),
  printLarge:    String(print.large),
  ...(Object.fromEntries(LABEL_PRICING_KEYS.map(key => [key, String(labels[key])])) as Record<LabelPricingKey, string>),
})

const fromValues = (values: Record<FieldKey, string>): ServicePricing => ({
  print: { standard: Number(values.printStandard), large: Number(values.printLarge) },
  labels: Object.fromEntries(LABEL_PRICING_KEYS.map(key => [key, Number(values[key])])) as LabelPricing,
})

const isValid = (values: Record<FieldKey, string>) =>
  Object.values(values).every(value => value.trim() !== '' && Number(value) >= 0)

export const ServicePricingForm = ({ formId, pricing, onSubmit }: {
  formId: string
  pricing: ServicePricing
  onSubmit: (pricing: ServicePricing) => void
}) => {
  const form = useAppForm({
    defaultValues: toValues(pricing),
    onSubmit: ({ value }) => onSubmit(fromValues(value)),
  })

  return (
    <form
      id={formId}
      className="flex max-h-[65vh] flex-col gap-4 overflow-y-auto pr-1"
      onSubmit={(e) => {
        e.preventDefault()
        if (isValid(form.state.values)) form.handleSubmit()
        else toast.error('Заповніть усі поля невідʼємними числами')
      }}
    >
      {GROUPS.map(group => (
        <section key={group.title} className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">{group.title}</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {group.fields.map(({ key, label }) => (
              <form.AppField
                key={key}
                name={key}
                children={(f) => <f.FormTextNumberField type="number" label={label} />}
              />
            ))}
          </div>
        </section>
      ))}
    </form>
  )
}
