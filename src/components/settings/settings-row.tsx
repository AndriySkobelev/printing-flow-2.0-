import { cn } from '@/lib/utils'

type Props = {
  label: string
  badge?: React.ReactNode
  children: React.ReactNode
  className?: string
}

export const SettingsRow = ({ label, badge, children, className }: Props) => (
  <div className={cn('grid gap-2 px-4 py-4 md:grid-cols-2 md:gap-6 md:px-6', className)}>
    <div className="flex items-center gap-2 self-start text-[13.5px] font-medium md:min-h-9.5">
      {label}
      {badge}
    </div>
    <div className="flex min-w-0 flex-col gap-3">{children}</div>
  </div>
)
