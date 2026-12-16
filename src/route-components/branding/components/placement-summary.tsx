import { type ImagePlacement } from '../types'

export const PlacementSummary = ({ placement }: { placement: ImagePlacement }) => (
  <div className="flex flex-col gap-1 text-xs">
    <span className="font-medium text-foreground">{placement.productName}</span>
    {placement.elements.map(element => (
      <span key={element.name} className="text-muted-foreground">
        <span className="text-fg-secondary">{element.name}:</span>{' '}
        <span className="tabular-nums">{element.sizes.map(s => `${s.size} ${s.cm}`).join(' · ')} см</span>
      </span>
    ))}
  </div>
)
