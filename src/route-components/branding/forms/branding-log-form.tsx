import z from 'zod'
import { useState } from 'react'
import { Check, Loader2, Plus } from 'lucide-react'
import { revalidateLogic } from '@tanstack/react-form'
import { useAppForm } from '@/components/main-form'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'

const LOG_TYPES = [
  {
    value: 'completed',
    label: 'Виконано',
    tab: 'data-[state=active]:text-status-done-fg',
    chip: 'bg-status-done text-status-done-fg hover:bg-status-done',
    submit: '',
  },
  {
    value: 'defect_fabric',
    label: 'Брак тканини',
    tab: 'data-[state=active]:text-status-progress-fg',
    chip: 'bg-status-progress text-status-progress-fg hover:bg-status-progress',
    submit: 'bg-status-progress-dot hover:bg-status-progress-dot/90',
  },
  {
    value: 'defect_print',
    label: 'Брак друку',
    tab: 'data-[state=active]:text-destructive',
    chip: 'bg-destructive/10 text-destructive hover:bg-destructive/10',
    submit: 'bg-destructive hover:bg-destructive/90',
  },
] as const

export type LogType = typeof LOG_TYPES[number]['value']

export type BrandingLogFormValues = {
  type: LogType
  quantity: number
  comment?: string
}

const QUICK_NOTES: Record<LogType, string[]> = {
  completed:     [],
  defect_fabric: ['Пляма', 'Дірка', 'Затяжка', 'Розрив'],
  defect_print:  ['Зміщення', 'Розмазано', 'Нечіткий контур', 'Колір не збігається'],
}

const makeSchema = (maxQuantity: number) =>
  z.object({
    type:     z.string().min(1, 'Оберіть тип'),
    quantity: z.number().int().min(1, 'Мінімум 1').max(maxQuantity, `Максимум ${maxQuantity}`),
    comment:  z.string(),
  })

type Props = {
  maxQuantity: number
  completedQty: number
  total: number
  actionSubmit: (values: BrandingLogFormValues) => void
  onCancel: () => void
}

export const BrandingLogForm = ({ maxQuantity, completedQty, total, actionSubmit, onCancel }: Props) => {
  const [activeType, setActiveType] = useState<LogType>('completed')
  const [showComment, setShowComment] = useState(false)

  const form = useAppForm({
    validationLogic: revalidateLogic(),
    validators: { onDynamic: makeSchema(maxQuantity) },
    defaultValues: {
      type:     'completed',
      quantity: 1,
      comment:  '',
    },
    onSubmit: ({ value }) => {
      actionSubmit({
        type:     value.type as LogType,
        quantity: value.quantity,
        comment:  value.comment.trim() || undefined,
      })
    },
  })

  const handleTypeChange = (type: LogType) => {
    setActiveType(type)
    form.setFieldValue('type', type)
    form.setFieldValue('comment', '')
  }

  const activeConfig = LOG_TYPES.find(t => t.value === activeType)!
  const quickNotes   = QUICK_NOTES[activeType]
  const isCompleted  = activeType === 'completed'

  return (
    <form
      onSubmit={e => { e.preventDefault(); form.handleSubmit() }}
      className="flex w-full flex-col gap-4"
    >
      <Tabs value={activeType} onValueChange={v => handleTypeChange(v as LogType)}>
        <TabsList className="h-10 w-full bg-chip">
          {LOG_TYPES.map(t => (
            <TabsTrigger key={t.value} value={t.value} className={cn('flex-1 text-[13px]', t.tab)}>
              {activeType === t.value && (
                t.value === 'completed'
                  ? <Check className="size-3.5" />
                  : <span className="size-1.5 rounded-full bg-current" />
              )}
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between text-[13px]">
          <span className="font-medium text-foreground">Кількість</span>
          {isCompleted && (
            <form.Subscribe selector={s => s.values.quantity}>
              {quantity => (
                <span className="text-xs text-fg-subtle">
                  після збереження{' '}
                  <b className="font-semibold text-foreground tabular-nums">{completedQty + (quantity || 0)} / {total}</b>
                </span>
              )}
            </form.Subscribe>
          )}
        </div>
        <form.AppField name="quantity" children={field => <field.FormInputNumber max={maxQuantity} />} />
      </div>

      {quickNotes.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-foreground">Причина</span>
          <form.Subscribe selector={state => state.values.comment}>
            {comment => (
              <div className="flex flex-wrap gap-1.5">
                {quickNotes.map(note => {
                  const active = comment === note
                  return (
                    <Button
                      key={note}
                      type="button"
                      variant="ghost"
                      onClick={() => form.setFieldValue('comment', active ? '' : note)}
                      className={cn(
                        'h-8 rounded-full px-3 text-[13px] font-normal',
                        active ? cn('font-medium', activeConfig.chip) : 'bg-chip text-fg-secondary hover:bg-chip-strong',
                      )}
                    >
                      {active && <Check className="size-3.5" />}
                      {note}
                    </Button>
                  )
                })}
              </div>
            )}
          </form.Subscribe>
        </div>
      )}

      {isCompleted && !showComment
        ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowComment(true)}
            className="-ml-2 self-start font-normal text-fg-secondary"
          >
            <Plus className="size-3.5" />
            Додати коментар
          </Button>
        )
        : (
          <form.AppField
            name="comment"
            children={field => <field.TextAreaField placeholder="Коментар (необов'язково)" />}
          />
        )}

      <div className="flex items-center justify-end gap-2 border-t border-divider pt-4">
        <Button type="button" variant="ghost" onClick={onCancel} className="max-md:hidden">Скасувати</Button>
        <form.Subscribe selector={state => [state.canSubmit, state.isSubmitting, state.values.quantity] as const}>
          {([canSubmit, isSubmitting, quantity]) => (
            <Button type="submit" disabled={!canSubmit || isSubmitting} className={cn('h-12 flex-1 text-[15px] md:h-9.5 md:min-w-36 md:flex-none md:text-sm', activeConfig.submit)}>
              {isSubmitting
                ? <><Loader2 className="size-4 animate-spin" /> Збереження…</>
                : isCompleted ? `Додати · ${quantity}` : `Записати брак · ${quantity}`}
            </Button>
          )}
        </form.Subscribe>
      </div>
    </form>
  )
}

export default BrandingLogForm
