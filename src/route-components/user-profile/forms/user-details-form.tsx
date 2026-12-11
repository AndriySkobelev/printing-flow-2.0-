import z from 'zod'
import { format, isValid } from 'date-fns'
import { UTCDate } from '@date-fns/utc'
import { revalidateLogic } from '@tanstack/react-form'
import { type Doc } from 'convex/_generated/dataModel'
import { useAppForm } from '@/components/main-form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { SettingsRow } from '@/components/settings/settings-row'
import { cn } from '@/lib/utils'

const schema = z.object({
  name:      z.string().trim().min(1, "Введіть ім'я"),
  lastName:  z.string(),
  phone:     z.string(),
  birthday:  z.number().optional(),
  startDate: z.number().optional(),
  workHours: z.string().refine(v => v === '' || Number(v) <= 24, 'Не більше 24'),
  role:      z.string().optional(),
})

type FormValues = z.infer<typeof schema>

export type UserDetailsFormType = {
  name:       string
  lastName:   string
  phone:      string
  birthday:   string
  startDate:  string
  workHours?: number
  role?:      string
}

// Dates are stored as 'yyyy-MM-dd' strings.
const toTimestamp = (value?: string) => {
  if (!value) return undefined
  const date = new UTCDate(value)
  return isValid(date) ? date.getTime() : undefined
}
const fromTimestamp = (value?: number) => (value ? format(new UTCDate(value), 'yyyy-MM-dd') : '')

type Props = {
  user: Doc<'users'>
  role?: string
  roleOptions?: { value: string; label: string }[]
  roleLabel?: string | null
  readOnly?: boolean
  isPending?: boolean
  onSubmit: (values: UserDetailsFormType, reset: () => void) => void
}

export const UserDetailsForm = ({ user, role, roleOptions, roleLabel, readOnly, isPending, onSubmit }: Props) => {
  const defaultValues: FormValues = {
    name:      user.name     ?? '',
    lastName:  user.lastName ?? '',
    phone:     user.phone    ?? '',
    birthday:  toTimestamp(user.birthday),
    startDate: toTimestamp(user.startDate),
    workHours: user.workHours != null ? String(user.workHours) : '',
    role,
  }

  const form = useAppForm({
    validationLogic: revalidateLogic(),
    validators: { onDynamic: schema },
    defaultValues,
    onSubmit: ({ value }) => onSubmit({
      name:      value.name.trim(),
      lastName:  value.lastName.trim(),
      phone:     value.phone.trim(),
      birthday:  fromTimestamp(value.birthday),
      startDate: fromTimestamp(value.startDate),
      workHours: value.workHours === '' ? undefined : Number(value.workHours),
      role:      value.role,
    }, () => form.reset(value)),
  })

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); form.handleSubmit() }}
      className="flex flex-col"
    >
      <fieldset
        disabled={readOnly}
        className={cn(
          'flex flex-col divide-y divide-divider',
          readOnly && '[&_[data-slot=popover-trigger]]:pointer-events-none',
        )}
      >
        <SettingsRow label="Ім'я та прізвище">
          <div className="grid gap-2 sm:grid-cols-2">
            <form.AppField name="name"     children={(f) => <f.FormTextField placeholder="Ім'я" />} />
            <form.AppField name="lastName" children={(f) => <f.FormTextField placeholder="Прізвище" />} />
          </div>
        </SettingsRow>

        <SettingsRow
          label="Email"
          badge={user.emailVerificationTime ? (
            <span className="flex items-center gap-1.5 text-[12.5px] font-normal text-status-done-fg">
              <span className="size-1.5 rounded-full bg-status-done-dot" /> Підтверджено
            </span>
          ) : null}
        >
          <Input value={user.email ?? ''} disabled className="h-9.5" />
        </SettingsRow>

        <SettingsRow label="Телефон">
          <form.AppField name="phone" children={(f) => <f.FormTextField placeholder="+380" />} />
        </SettingsRow>

        <SettingsRow label="День народження">
          <form.AppField name="birthday" children={(f) => <f.InputDate key={f.state.value ?? 'empty'} />} />
        </SettingsRow>

        <SettingsRow label="Робота">
          {roleOptions ? (
            <form.AppField name="role" children={(f) => <f.FormSelect label="Роль" options={roleOptions} disabled={readOnly} />} />
          ) : (
            <div className="flex flex-col gap-1">
              <span className="ml-2 text-sm text-[#bbbfc7]">Роль</span>
              <Input value={roleLabel ?? 'Не призначена'} disabled className="h-9.5" />
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <form.AppField name="startDate" children={(f) => <f.InputDate key={f.state.value ?? 'empty'} label="Працює з" />} />
            <form.AppField name="workHours" children={(f) => <f.FormTextNumberField type="number" label="Годин на день" />} />
          </div>
        </SettingsRow>
      </fieldset>

      {!readOnly && (
        <form.Subscribe
          selector={(s) => s.isDefaultValue}
          children={(isDefault) => (
            <div className="flex justify-end gap-2 border-t border-divider px-4 py-3 md:px-6">
              <Button type="button" variant="ghost" className="h-8.5 text-fg-secondary" disabled={isDefault || isPending} onClick={() => form.reset()}>
                Скасувати
              </Button>
              <Button type="submit" className="h-8.5" disabled={isDefault || isPending}>
                Зберегти
              </Button>
            </div>
          )}
        />
      )}
    </form>
  )
}
