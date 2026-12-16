import { type FunctionReturnType } from 'convex/server'
import { api } from 'convex/_generated/api'

export type BrandingTask = NonNullable<FunctionReturnType<typeof api.queries.branding.getAllBrandingTasks>>[number]

export type OrderItem = BrandingTask['orderItems'][number]

export type BrandingLog = BrandingTask['logs'][number]

export type ProgressItem = OrderItem & {
  completedQty: number
  defectQty: number
}

export type ColorRow = {
  color: string
  shipmentTypes: string[]
  processingTypes: string[]
  cells: Record<string, ProgressItem[]>
  done: number
  total: number
}

export type ProductGroup = {
  key: string
  name: string
  custom: boolean
  sizes: string[]
  colors: ColorRow[]
  done: number
  total: number
  defect: number
}

export type Priority = 'high' | 'medium' | 'low'

export type ImagePlacement = BrandingTask['imagePlacements'][number]

export type OrderProduct = { name: string; sizes: string[] }
