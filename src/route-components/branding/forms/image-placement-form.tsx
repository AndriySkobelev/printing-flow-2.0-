import z from 'zod'
import { Plus, X } from 'lucide-react'
import { revalidateLogic } from '@tanstack/react-form'
import { useAppForm } from '@/components/main-form'
import { Button } from '@/components/ui/button'
import { ExpandableSection } from '@/components/ui/expandable-section'
import { STANDARD_PRINT_ELEMENTS } from '../print-elements'
import { type ImagePlacement, type OrderProduct } from '../types'

const schema = z.object({
  productName: z.string().min(1, 'Оберіть виріб'),
  elements: z.array(z.object({ name: z.string(), cm: z.record(z.string(), z.string()) })),
  newElement: z.string(),
})

type FormValues = z.infer<typeof schema>

export type PlacementValues = {
  productName: string
  elements: { name: string; sizes: { size: string; cm: number }[] }[]
}

type Props = {
  imageUrl: string
  products: OrderProduct[]
  placement?: ImagePlacement
  isPending?: boolean
  onImageClick?: () => void
  actionSubmit: (values: PlacementValues) => void
}

const toDefaults = (products: OrderProduct[], placement?: ImagePlacement): FormValues => {
  const saved = placement?.elements ?? []
  const names = [...STANDARD_PRINT_ELEMENTS, ...saved.map(e => e.name).filter(n => !STANDARD_PRINT_ELEMENTS.includes(n))]
  return {
    productName: placement?.productName ?? (products.length === 1 ? products[0].name : ''),
    elements: names.map(name => ({
      name,
      cm: Object.fromEntries((saved.find(e => e.name === name)?.sizes ?? []).map(s => [s.size, String(s.cm)])),
    })),
    newElement: '',
  }
}

export const ImagePlacementForm = ({ imageUrl, products, placement, isPending, onImageClick, actionSubmit }: Props) => {
  const form = useAppForm({
    validationLogic: revalidateLogic(),
    validators: { onDynamic: schema },
    defaultValues: toDefaults(products, placement),
    onSubmit: ({ value }) => {
      const sizes = products.find(p => p.name === value.productName)?.sizes ?? []
      actionSubmit({
        productName: value.productName,
        elements: value.elements.map(e => ({
          name: e.name,
          sizes: sizes.map(size => ({ size, cm: Number(e.cm[size]) })).filter(s => s.cm > 0),
        })),
      })
    },
  })

  const addElement = () => {
    const name = form.getFieldValue('newElement').trim()
    if (!name || form.getFieldValue('elements').some(e => e.name === name)) return
    form.pushFieldValue('elements', { name, cm: {} })
    form.setFieldValue('newElement', '')
  }

  return (
    <form
      onSubmit={e => { e.preventDefault(); form.handleSubmit() }}
      className="flex flex-col gap-4"
    >
      <div className="flex gap-4">
        <Button
          type="button"
          variant="ghost"
          disabled={!onImageClick}
          onClick={onImageClick}
          className="aspect-square h-auto w-[23%] shrink-0 overflow-hidden rounded-lg border border-border bg-chip p-0 disabled:opacity-100 md:w-2/5"
        >
          <img src={imageUrl} alt="" className="h-full w-full object-contain" />
        </Button>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <form.AppField
            name="productName"
            children={f => <f.FormSelect placeholder="Виріб" isSearchable={false} options={products.map(p => ({ value: p.name, label: p.name }))} />}
          />
          <div className="flex items-center gap-2">
            <form.AppField name="newElement" children={f => <f.FormTextField placeholder="Свій елемент" />} />
            <Button type="button" variant="outline" size="icon" onClick={addElement} className="size-9.5 shrink-0 shadow-none">
              <Plus className="size-4" />
            </Button>
          </div>
        </div>
      </div>

      <form.Subscribe
        selector={s => [s.values.productName, s.values.elements] as const}
        children={([productName, elements]) => {
          const sizes = products.find(p => p.name === productName)?.sizes ?? []
          if (sizes.length === 0) return null

          return (
            <div className="flex flex-col divide-y divide-divider">
              {elements.map((element, i) => {
                const isCustom = !STANDARD_PRINT_ELEMENTS.includes(element.name)
                const filled = sizes.filter(size => Number(element.cm[size]) > 0).length

                return (
                  <div key={element.name} className="relative py-3 first:pt-0">
                    <ExpandableSection
                      defaultOpen={filled > 0 || isCustom}
                      title={
                        <>
                          {element.name}
                          <span className="font-normal text-muted-foreground tabular-nums">{filled}/{sizes.length}</span>
                        </>
                      }
                      triggerClassName="h-7 gap-2 text-sm font-medium normal-case tracking-normal text-foreground"
                    >
                      <div className="grid grid-cols-[repeat(auto-fill,minmax(4rem,1fr))] gap-1.5">
                        {sizes.map(size => (
                          <div key={size} className="flex min-w-0 flex-col items-center gap-0.5">
                            <span className="text-label">{size}</span>
                            <form.AppField
                              name={`elements[${i}].cm.${size}`}
                              children={f => <f.FormTextNumberField type="number" placeholder="см" />}
                            />
                          </div>
                        ))}
                      </div>
                    </ExpandableSection>
                    {isCustom && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => form.removeFieldValue('elements', i)}
                        className="absolute top-3 right-0 size-7 text-fg-subtle"
                      >
                        <X className="size-3.5" />
                      </Button>
                    )}
                  </div>
                )
              })}
            </div>
          )
        }}
      />

      <Button type="submit" disabled={isPending} className="w-full">Зберегти</Button>
    </form>
  )
}
