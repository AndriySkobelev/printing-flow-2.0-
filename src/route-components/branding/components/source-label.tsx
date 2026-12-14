import { cn } from '@/lib/utils'

const SOURCES: Record<string, { label: string; dot: string }> = {
  manufacturing: { label: 'Розкрій', dot: 'bg-stage-cutting' },
  warehouse:     { label: 'Склад',   dot: 'bg-fg-subtle' },
}

export const SourceLabel = ({ shipmentType, className }: { shipmentType: string; className?: string }) => {
  const source = SOURCES[shipmentType]
  if (!source) return null

  return (
    <span className={cn('flex items-center gap-1.5 text-xs text-fg-subtle', className)}>
      <span className={cn('size-1.5 rounded-full', source.dot)} />
      {source.label}
    </span>
  )
}
