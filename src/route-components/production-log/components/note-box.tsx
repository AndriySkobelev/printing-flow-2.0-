import { cn } from '@/lib/utils'

type Props = {
  icon: React.ReactNode
  text: string
  className: string
}

export const NoteBox = ({ icon, text, className }: Props) => (
  <div className={cn('flex items-start gap-2 rounded-md px-3 py-2 text-[13px] leading-snug', className)}>
    <span className="mt-0.5 shrink-0 [&_svg]:size-3.5">{icon}</span>
    {text}
  </div>
)
