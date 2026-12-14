import z from 'zod'
import { revalidateLogic } from '@tanstack/react-form'
import { useAppForm } from '@/components/main-form'
import { Button } from '@/components/ui/button'
import { type ProgressItem } from '../types'

export type AvailableProduct = ProgressItem & { remaining: number }

type Props = {
  products: AvailableProduct[]
  actionSubmit: (productId: string, quantity: number) => void
}

const schema = z.object({
  productId: z.string().min(1, 'Оберіть товар'),
  quantity: z.number().int().min(1, 'Мінімум 1'),
})

export const AssignProductForm = ({ products, actionSubmit }: Props) => {
  const form = useAppForm({
    validationLogic: revalidateLogic(),
    validators: { onDynamic: schema },
    defaultValues: { productId: (products[0]?._id ?? '') as string, quantity: 1 },
    onSubmit: ({ value }) => {
      const product = products.find(p => p._id === value.productId)
      if (product) actionSubmit(product._id, Math.min(value.quantity, product.remaining))
    },
  })

  if (products.length === 0) return <p className="w-56 p-2 text-xs text-muted-foreground">Усі товари вже розподілені</p>

  const options = products.map(p => ({ value: p._id, label: `${p.name} · ${p.color} · ${p.size} (${p.remaining})` }))

  return (
    <form
      onSubmit={e => { e.preventDefault(); form.handleSubmit() }}
      className="flex w-64 flex-col gap-2 p-1"
    >
      <form.AppField
        name="productId"
        listeners={{ onChange: () => form.setFieldValue('quantity', 1) }}
        children={f => <f.FormSelect options={options} />}
      />
      <form.Subscribe selector={s => s.values.productId}>
        {productId => {
          const remaining = products.find(p => p._id === productId)?.remaining ?? 1
          return <form.AppField name="quantity" children={f => <f.FormInputNumber max={remaining} />} />
        }}
      </form.Subscribe>
      <Button type="submit" size="sm" className="w-full">Додати</Button>
    </form>
  )
}
