import { MessageSquareText, Pencil, Sparkles } from 'lucide-react'
import { type LogDialogItem } from '../types'
import { NoteBox } from './note-box'

type Props = {
  item: LogDialogItem
  // Page-specific details next to the color and size, e.g. where the item comes from.
  meta?: React.ReactNode
}

export const LogDialogHeader = ({ item, meta }: Props) => {
  const isCustom = !!item.isCustomCut || !!item.isCustomSewing

  return (
    <div className="flex flex-col gap-3 text-left">
      <div className="flex items-start gap-4 pr-8">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-2 text-xs text-fg-subtle">
            {isCustom && (
              <span className="flex items-center gap-1 rounded bg-status-sent px-1.5 py-0.5 font-medium text-status-sent-fg">
                <Sparkles className="size-3" />
                Кастом
              </span>
            )}
            <span className="truncate">№ {item.orderNumber}{item.identifier && ` ${item.identifier}`}</span>
          </div>
          <span className="text-lg font-semibold leading-tight text-foreground">{item.name}</span>
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-fg-secondary">
            {item.color}
            {item.size && <span className="rounded bg-chip px-1.5 text-xs font-medium text-foreground">{item.size}</span>}
            {meta}
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end">
          <span className="text-[11px] text-fg-subtle">Виконано</span>
          <span className="text-xl font-semibold text-foreground tabular-nums">
            {item.completedQty}<span className="font-normal text-fg-subtle"> / {item.quantity}</span>
          </span>
          {!!item.defectQty && <span className="text-xs text-destructive tabular-nums">брак {item.defectQty}</span>}
        </div>
      </div>

      {item.isCustomCut && item.customCutComment && (
        <NoteBox icon={<Pencil />} text={item.customCutComment} className="bg-status-sent text-status-sent-fg" />
      )}
      {item.isCustomSewing && item.customSewingComment && (
        <NoteBox icon={<Pencil />} text={item.customSewingComment} className="bg-status-sent text-status-sent-fg" />
      )}
      {item.comment && (
        <NoteBox icon={<MessageSquareText />} text={item.comment} className="bg-surface-input text-fg-secondary" />
      )}
    </div>
  )
}
