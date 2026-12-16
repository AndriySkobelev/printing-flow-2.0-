import { defineSchema, defineTable } from "convex/server";
import { v, type VFloat64 } from "convex/values";
import { LABEL_PRICING_KEYS, type LabelPricingKey } from "./lib/labelPricing";
import { authTables } from "@convex-dev/auth/server";
import type { Doc } from "../convex/_generated/dataModel";
import {
  productionOrdersTable,
  subcontractorTasksTable,
  productionOrderLogsTable,
  productionOrderItemsTable,
} from './schemas/orders';
import {
  cuttingTasksTable,
  cuttingTaskSizesTable,
  sewingTasksTable,
  sewingSubTasksTable,
  sewingLogsTable,
  brandingTasksTable,
  imagePlacementsTable,
  brandingLogsTable,
  packagingTasksTable,
  packagingLogsTable,
} from './schemas/prdouction';
import {
  suppliersTable,
  fabricsTable,
  fabricVariantsTable,
  fabricColorsTable,
  materialsTable,
  materialVariantsTable,
  proudctsTable,
  specifications,
  icomingMaterialsTable,
  reservationsTable,
  stockBalancesTable,
} from './schemas/storage';


export const users = {
  name: v.optional(v.string()),
  lastName: v.optional(v.string()),
  image: v.optional(v.string()),
  email: v.optional(v.string()),
  emailVerificationTime: v.optional(v.number()),
  phone: v.optional(v.string()),
  phoneVerificationTime: v.optional(v.number()),
  isAnonymous: v.optional(v.boolean()),
  birthday: v.optional(v.string()),
  workHours: v.optional(v.number()),
  // Multiplies a sewer's planned sewing time: 1.2 = 20% slower. Missing = 1.
  sewingCoefficient: v.optional(v.number()),
  startDate: v.optional(v.string()),
  // false for users who signed up themselves and wait for a super_admin to let
  // them in; missing on accounts that existed before approval was introduced.
  isApproved: v.optional(v.boolean()),
  // Per-user page access override (route paths from PAGE_ROLES). When missing,
  // access falls back to the role defaults.
  allowedPages: v.optional(v.array(v.string())),
  // A custom role from `roles`; `role` then holds its base role.
  roleId: v.optional(v.id('roles')),
  developingSpecification: v.optional(v.array(v.object({
    specificationId: v.id('specifications'),
    developingTime:  v.number(),
  }))),
  role: v.optional(v.union(
    v.literal('super_admin'),
    v.literal('admin'),
    v.literal('manager'),
    v.literal('seamstress'),
    v.literal('tailor'),
    v.literal('brander'),
    v.literal('packer'),
  ))
}

export const orders = {
  orderId: v.optional(v.union(v.string(), v.number())),
  externalData: v.any(),
  products: v.optional(v.array(v.object({
    sku: v.string(),
    quantity: v.union(v.number(), v.string()),
    id: v.optional(v.union(v.string(), v.number())),
    comment: v.optional(v.union(v.string(), v.null())),
    shipment_type: v.optional(v.union(v.string(), v.null())),
    product_status_id: v.optional(v.union(v.string(), v.null())),
  }))),
}

// ─── МАППІНГ СТАТУСІВ З KEYCRM ──────────────────────────────────────────────
 
export const productStatusMappings = {
  keycrmStatusId: v.number(),
  label: v.string(),
  processingType: v.union(
    v.literal("branding"),
    v.literal("embroidery"),
    v.literal("silkscreen"),
    v.literal("none")
  ),
};

const productStatusMappingsTable = defineTable(productStatusMappings)
  .index("by_keycrmStatusId", ["keycrmStatusId"]);

const ordersTable = defineTable(orders)
const usersTable = defineTable(users)

export const plannerEventsSchema = {
  orderId: v.string(),
  orderNumber: v.string(),
  sewerId: v.string(),
  date: v.string(),       // yyyy-mm-dd
  startH: v.number(),
  startM: v.number(),
  duration: v.number(),   // minutes
}

const plannerEventsTable = defineTable(plannerEventsSchema)
  .index('by_date', ['date'])
  .index('by_sewer_date', ['sewerId', 'date'])

// A sewer's days off, `from`–`to` inclusive, both UTC midnight like sub-task days.
export const workCalendarTypeValidator = v.union(
  v.literal('day_off'),
  v.literal('sick'),
  v.literal('vacation'),
  v.literal('unpaid'),
  // A day worked outside the usual Mon–Fri.
  v.literal('workday'),
)

export const workCalendarSchema = {
  userId:    v.id('users'),
  type:      workCalendarTypeValidator,
  from:      v.number(),
  to:        v.number(),
  note:      v.optional(v.string()),
  createdBy: v.id('users'),
}

const workCalendarTable = defineTable(workCalendarSchema)
  .index('by_userId_to', ['userId', 'to'])
  .index('by_to', ['to'])

// Legacy: rows move to `workCalendar` via workCalendar:migrateSewerDaysOff.
// Drop this table once that has run on every deployment.
const sewerDaysOffTable = defineTable({
  userId:    v.id('users'),
  from:      v.number(),
  to:        v.number(),
  note:      v.optional(v.string()),
  createdBy: v.id('users'),
})

// Singleton row (there should only ever be one document in this table) holding
// system-wide toggles — see convex/queries/settings.ts.
export const labelPricingValidator = v.object(
  Object.fromEntries(LABEL_PRICING_KEYS.map(key => [key, v.number()])) as Record<LabelPricingKey, VFloat64<number>>,
)

export const systemSettingsSchema = {
  // When true, syncing an order from KeyCRM creates its production items even
  // for products whose SKU isn't set up yet in `products` (no productId/spec
  // to build cutting/sewing/branding tasks or reserve materials from — the
  // item is inserted with `isNew: true` and no productId).
  allowUnconfiguredProducts: v.boolean(),
  // Fixed part of a print's price (грн), set by admins; missing = defaults in convex/lib/printPricing.ts.
  printBaseStandard: v.optional(v.number()),
  printBaseLarge:    v.optional(v.number()),
  // Label pricing set by admins; missing = defaults in convex/lib/labelPricing.ts.
  labelPricing:      v.optional(labelPricingValidator),
  // When and by whom service prices (print bases, label pricing) were last saved.
  pricingUpdatedAt:  v.optional(v.number()),
  pricingUpdatedBy:  v.optional(v.id('users')),
}

const systemSettingsTable = defineTable(systemSettingsSchema)

// Catalog of extra work that can be added to a sewing sub-task (planner),
// e.g. "Пришити бирку". Time is per unit; price is for future payroll.
export const extraWorksSchema = {
  name:           v.string(),
  minutesPerUnit: v.number(),
  price:          v.optional(v.number()),
}

const extraWorksTable = defineTable(extraWorksSchema)

const baseRoleValidator = v.union(
  v.literal('admin'),
  v.literal('manager'),
  v.literal('seamstress'),
  v.literal('tailor'),
  v.literal('brander'),
  v.literal('packer'),
)

// Roles set up in settings. `systemKey` marks the saved name/pages of a built-in
// role (missing → the defaults in convex/lib/roles.ts). Without it the role is
// custom: its users get `baseRole` as their `role`, so they keep that role's
// server-side permissions, and see `pages`.
export const rolesSchema = {
  name:      v.string(),
  pages:     v.array(v.string()),
  baseRole:  baseRoleValidator,
  systemKey: v.optional(baseRoleValidator),
  // Keys from PAGE_ACTIONS (convex/lib/roles.ts); missing = every action on `pages`.
  permissions: v.optional(v.array(v.string())),
}

const rolesTable = defineTable(rolesSchema)

const invoicePartyV = v.object({ name: v.string(), code: v.string() })

// Invoices made on the order processing page: the form as filled in, plus the
// invoice PDF generated from it; its waybills are in `waybills`.
// Every field may be left empty — an invoice can be made from whatever is known.
export const invoicesSchema = {
  supplierId:    v.optional(v.string()),
  // Whether the payer was on the single tax when looked up — limits suppliers.
  payerTax:      v.optional(v.union(v.literal('singleTax'), v.literal('other'))),
  payer:         invoicePartyV,
  recipient:     invoicePartyV,
  orderNumber:   v.string(),
  date:          v.optional(v.number()),
  contract:      v.string(),
  lines:         v.array(v.object({ name: v.string(), unit: v.string(), quantity: v.string(), price: v.string() })),
  total:         v.number(),
  invoiceFileId: v.optional(v.id('_storage')),
  searchText:    v.string(),
  createdBy:     v.id('users'),
  updatedAt:     v.number(),
}

const invoicesTable = defineTable(invoicesSchema)

// Waybills made from a saved invoice — one per order number given at the time;
// generating again with the same number replaces it.
export const waybillsSchema = {
  invoiceId:   v.id('invoices'),
  orderNumber: v.string(),
  date:        v.optional(v.number()),
  lines:       invoicesSchema.lines,
  total:       v.number(),
  fileId:      v.id('_storage'),
  createdBy:   v.id('users'),
  updatedAt:   v.number(),
}

const waybillsTable = defineTable(waybillsSchema)

export type Materials = Doc<'materials'>;
export type MaterialVariants = Doc<'materialVariants'>;
export type Users = Doc<'users'>;
export type Fabrics = Doc<'fabrics'>;
export type FabricVariants = Doc<'fabricVariants'>;
export type Orders = Doc<'orders'>;
export type Products = Doc<'products'>;
export type Specifications = Doc<'specifications'>;
export type StoreMovements = Doc<'storeMovements'>;

export default defineSchema({
  ...authTables,
  productStatusMappings: productStatusMappingsTable,
  productionOrders: productionOrdersTable,
  productionOrderItems: productionOrderItemsTable,
  cuttingTasks: cuttingTasksTable,
  cuttingTaskSizes: cuttingTaskSizesTable,
  sewingTasks: sewingTasksTable,
  sewingSubTasks: sewingSubTasksTable,
  extraWorks: extraWorksTable,
  sewingLogs: sewingLogsTable,
  brandingTasks: brandingTasksTable,
  fabricColors: fabricColorsTable
    .index('by_name', ['name']),
  brandingLogs: brandingLogsTable,
  imagePlacements: imagePlacementsTable,
  packagingTasks: packagingTasksTable,
  packagingLogs: packagingLogsTable,
  subcontractorTasks: subcontractorTasksTable,
  productionOrderLogs: productionOrderLogsTable,
  users: usersTable.index("email", ["email"]).index('by_roleId', ['roleId']),
  roles: rolesTable.index('by_systemKey', ['systemKey']),
  invoices: invoicesTable
    .index('by_updatedAt', ['updatedAt'])
    .index('by_orderNumber', ['orderNumber'])
    .searchIndex('search_text', { searchField: 'searchText' }),
  waybills: waybillsTable.index('by_invoice_orderNumber', ['invoiceId', 'orderNumber']),
  orders: ordersTable.index("orderId", ["orderId"]),
  suppliers: suppliersTable.index('by_name', ['name']),
  fabrics: fabricsTable
    .index('by_name', ['name'])
    .index('by_supplierId', ['supplierId'])
    .searchIndex('search_name', {
      searchField: 'name',
    })
    .searchIndex('search_skuPrefix', {
      searchField: 'skuPrefix',
    }),
  fabricVariants: fabricVariantsTable
    .index('by_parentId', ['parentId']),
  materials: materialsTable
    .searchIndex('search_name', {
      searchField: 'name',
    })
    .index('by_skuPrefix', ['skuPrefix']),
  materialVariants: materialVariantsTable
    .index('by_parentId', ['parentId'])
    .searchIndex('search_text', {
      searchField: 'searchText',
    }),
  products: proudctsTable
    .index('search_sku', ['sku'])
    .index('by_parentId', ['parentId'])
    .searchIndex('search_text', {
      searchField: 'searchText'
    }),
  specifications: specifications
    .index('search_skuPrefix', ['skuPrefix']),
  storeMovements: icomingMaterialsTable
    .index('by_materialId', ['materialId']),
  plannerEvents: plannerEventsTable,
  sewerDaysOff: sewerDaysOffTable,
  workCalendar: workCalendarTable,
  reservations: reservationsTable
    .index('by_productionOrderItemId', ['productionOrderItemId'])
    .index('by_materialId', ['materialId'])
    .index('by_status', ['status']),
  stockBalances: stockBalancesTable
    .index('by_materialId', ['materialId']),
  systemSettings: systemSettingsTable,
});