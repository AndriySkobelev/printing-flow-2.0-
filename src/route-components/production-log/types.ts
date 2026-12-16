export const LOG_TYPES = {
  completed:     { label: 'Виконано',     quickNotes: [] },
  defect_fabric: { label: 'Брак тканини', quickNotes: ['Пляма', 'Дірка', 'Затяжка', 'Розрив'] },
  defect_sewing: { label: 'Брак пошиву',  quickNotes: ['Крива строчка', 'Не той розмір', 'Відсутня деталь'] },
  defect_print:  { label: 'Брак друку',   quickNotes: ['Зміщення', 'Розмазано', 'Нечіткий контур', 'Колір не збігається'] },
} as const satisfies Record<string, { label: string; quickNotes: readonly string[] }>

export type LogType = keyof typeof LOG_TYPES

export type LogFormValues<T extends LogType = LogType> = {
  type: T
  quantity: number
  comment?: string
}

export type LogDialogItem = {
  orderNumber: string
  identifier?: string | null
  name: string
  color?: string | null
  size?: string | null
  quantity: number
  completedQty: number
  defectQty?: number
  isCustomCut?: boolean
  isCustomSewing?: boolean
  customCutComment?: string
  customSewingComment?: string
  comment?: string | null
}
