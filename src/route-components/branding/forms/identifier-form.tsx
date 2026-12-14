import z from 'zod'
import { revalidateLogic } from '@tanstack/react-form'
import { useAppForm } from '@/components/main-form'
import { Button } from '@/components/ui/button'

const schema = z.object({
  identifierName: z.string(),
})

type Props = {
  identifierName?: string | null
  actionSubmit: (identifierName: string | undefined) => void
}

export const IdentifierForm = ({ identifierName, actionSubmit }: Props) => {
  const form = useAppForm({
    validationLogic: revalidateLogic(),
    validators: { onDynamic: schema },
    defaultValues: { identifierName: identifierName ?? '' },
    onSubmit: ({ value }) => actionSubmit(value.identifierName.trim() || undefined),
  })

  return (
    <form
      onSubmit={e => { e.preventDefault(); form.handleSubmit() }}
      className="flex w-56 flex-col gap-2 p-1"
    >
      <form.AppField name="identifierName" children={f => <f.FormTextField placeholder="Ідентифікатор" />} />
      <Button type="submit" size="sm" className="w-full">Зберегти</Button>
    </form>
  )
}
