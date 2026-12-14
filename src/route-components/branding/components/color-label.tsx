import { type ColorRow } from '../types'
import { SourceLabel } from './source-label'

export const ColorLabel = ({ row }: { row: ColorRow }) => (
  <div className="flex min-w-0 flex-col gap-0.5">
    <span className="text-[15px] font-medium md:text-[13px]">{row.color}</span>
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
      {row.shipmentTypes.map(t => <SourceLabel key={t} shipmentType={t} />)}
      {row.processingTypes.map(t => (
        <span key={t} className="rounded bg-chip px-1.5 text-[11px] text-fg-secondary">{t}</span>
      ))}
    </div>
  </div>
)
