import { revalidateLogic } from '@tanstack/react-form'
import z from 'zod'
import { useAppForm } from '@/components/main-form'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { WORK_CALENDAR_TYPES, type WorkCalendarType } from '@/constants/work-calendar'

const schema = z.object({
  type: z.enum(['day_off', 'sick', 'vacation', 'unpaid', 'workday']),
  note: z.string(),
})

export type WorkDayFormType = { type: WorkCalendarType; note?: string }

const TYPE_OPTIONS = WORK_CALENDAR_TYPES.map(t => ({ value: t.value, label: t.label }))

type Props = {
  title: string
  defaultValues: { type: WorkCalendarType; note: string }
  readOnly?: boolean
  isPending?: boolean
  onSubmit: (values: WorkDayFormType) => void
  onCancel: () => void
}

export const WorkDayForm = ({ title, defaultValues, readOnly, isPending, onSubmit, onCancel }: Props) => {
  const form = useAppForm({
    validationLogic: revalidateLogic(),
    validators: { onDynamic: schema },
    defaultValues,
    onSubmit: ({ value }) => onSubmit({ type: value.type, note: value.note.trim() || undefined }),
  })

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); form.handleSubmit() }}
      className="flex flex-col gap-3.5"
    >
      <span className="text-section-title">{title}</span>
      <fieldset disabled={readOnly} className="contents">
        <form.AppField name="type" children={(f) => <f.FormChipSelect options={TYPE_OPTIONS} />} />
        <form.AppField
          name="note"
          children={(f) => (
            <f.TextAreaField
              placeholder="Примітка"
              inputClassName="h-auto min-h-19 border-none bg-surface-input placeholder:text-fg-subtle"
            />
          )}
        />
      </fieldset>
      {!readOnly && (
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" className="h-8.5 text-fg-secondary" onClick={onCancel}>
            Скасувати
          </Button>
          <Button type="submit" className="h-8.5" disabled={isPending}>
            {isPending && <Spinner />} Зберегти
          </Button>
        </div>
      )}
    </form>
  )
}
