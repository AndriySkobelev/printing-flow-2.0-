import { useQuery } from '@tanstack/react-query'
import { convexQuery } from '@convex-dev/react-query'
import { api } from 'convex/_generated/api'
import { type Id } from 'convex/_generated/dataModel'

export const useBrandingTasks = () =>
  useQuery(convexQuery(api.queries.branding.getAllBrandingTasks, {}))

export const useCuttingSewingProgress = (productionOrderId: string) =>
  useQuery(
    convexQuery(api.queries.sewing.getOrderCuttingAndSewingProgress, {
      productionOrderId: productionOrderId as Id<'productionOrders'>,
    })
  )
