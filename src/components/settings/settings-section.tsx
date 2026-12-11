import { cn } from '@/lib/utils'

type Props = {
  title?: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
}

export const SettingsSection = ({ title, action, children, className }: Props) => (
  <section className={cn('flex flex-col rounded-xl border bg-card', className)}>
    {title && (
      <div className="flex min-h-14 items-center justify-between gap-2 border-b border-divider px-4 md:px-6">
        <h2 className="text-section-title">{title}</h2>
        {action}
      </div>
    )}
    {children}
  </section>
)
