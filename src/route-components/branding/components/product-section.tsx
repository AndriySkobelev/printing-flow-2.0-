import { ExpandableSection } from '@/components/ui/expandable-section'
import { type ProductGroup, type ProgressItem } from '../types'
import { ProductSectionTitle } from './product-section-title'
import { SizeMatrix } from './size-matrix'
import { SizeTiles } from './size-tiles'

type Props = {
  group: ProductGroup
  open: boolean
  onOpenChange: (open: boolean) => void
  onOpen: (item: ProgressItem) => void
}

export const ProductSection = ({ group, open, onOpenChange, onOpen }: Props) => (
  <ExpandableSection
    open={open}
    onOpenChange={onOpenChange}
    title={<ProductSectionTitle group={group} />}
    className="gap-0 overflow-hidden rounded-xl border border-border bg-card md:rounded-none md:border-0 md:bg-transparent"
    triggerClassName="min-h-11 w-full gap-2.5 px-3.5 py-3 text-left normal-case tracking-normal text-foreground md:px-0 md:py-1 [&>svg]:size-4 [&>svg]:text-fg-subtle"
    contentClassName="gap-0"
  >
    <div className="hidden pt-2 md:block">
      <SizeMatrix group={group} onOpen={onOpen} />
    </div>
    <div className="md:hidden">
      <SizeTiles group={group} onOpen={onOpen} />
    </div>
  </ExpandableSection>
)
