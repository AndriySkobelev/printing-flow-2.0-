import { MessageSquareText, Pencil, Sparkles } from 'lucide-react'
import { isCustomItem } from '../utils'
import { type BrandingTask, type ProgressItem } from '../types'
import { SourceLabel } from './source-label'

type Props = {
  task: BrandingTask
  item: ProgressItem
  completedQty: number
}

const NoteBox = ({ icon, text, className }: { icon: React.ReactNode; text: string; className: string }) => (
  <div className={`flex items-start gap-2 rounded-md px-3 py-2 text-[13px] leading-snug ${className}`}>
    <span className="mt-0.5 shrink-0 [&_svg]:size-3.5">{icon}</span>
    {text}
  </div>
)

export const LogDialogHeader = ({ task, item, completedQty }: Props) => (
  <div className="flex flex-col gap-3 text-left">
    <div className="flex items-start gap-4 pr-8">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center gap-2 text-xs text-fg-subtle">
          {isCustomItem(item) && (
            <span className="flex items-center gap-1 rounded bg-status-sent px-1.5 py-0.5 font-medium text-status-sent-fg">
              <Sparkles className="size-3" />
              Кастом
            </span>
          )}
          <span className="truncate">№ {task.keycrmOrderId}{task.identifierName && ` ${task.identifierName}`}</span>
        </div>
        <span className="text-lg font-semibold leading-tight text-foreground">{item.name}</span>
        <div className="flex flex-wrap items-center gap-2 text-[13px] text-fg-secondary">
          {item.color}
          <span className="rounded bg-chip px-1.5 text-xs font-medium text-foreground">{item.size}</span>
          {item.shipmentType && <SourceLabel shipmentType={item.shipmentType} />}
        </div>
      </div>

      <div className="flex shrink-0 flex-col items-end">
        <span className="text-[11px] text-fg-subtle">Виконано</span>
        <span className="text-xl font-semibold text-foreground tabular-nums">
          {completedQty}<span className="font-normal text-fg-subtle"> / {item.quantity}</span>
        </span>
        {item.defectQty > 0 && <span className="text-xs text-destructive tabular-nums">брак {item.defectQty}</span>}
      </div>
    </div>

    {item.isCustomCut && item.customCutComment && (
      <NoteBox icon={<Pencil />} text={item.customCutComment} className="bg-status-sent text-status-sent-fg" />
    )}
    {item.isCustomSewing && item.customSewingComment && (
      <NoteBox icon={<Pencil />} text={item.customSewingComment} className="bg-status-sent text-status-sent-fg" />
    )}
    {item.brandingComment && (
      <NoteBox icon={<MessageSquareText />} text={item.brandingComment} className="bg-surface-input text-fg-secondary" />
    )}
  </div>
)
