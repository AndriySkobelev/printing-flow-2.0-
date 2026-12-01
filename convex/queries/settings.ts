import { v } from "convex/values";
import { UTCDate } from "@date-fns/utc";
import { mutation, query } from "../_generated/server";
import { requirePage, requirePermission } from "./roles";
import {
  DEFAULT_PRINT_BASE_LARGE,
  DEFAULT_PRINT_BASE_STANDARD,
  canEditServicePricing,
} from "../lib/printPricing";
import { withLabelPricingDefaults } from "../lib/labelPricing";
import { labelPricingValidator } from "../schema";

// systemSettings is a singleton table — at most one document ever exists,
// created lazily on first write. Reads fall back to defaults before that.

export const getSystemSettings = query({
  args: {},
  handler: async (ctx) => {
    const settings = await ctx.db.query('systemSettings').first();
    return {
      allowUnconfiguredProducts: settings?.allowUnconfiguredProducts ?? false,
    };
  },
});

export const updateSystemSettings = mutation({
  args: {
    allowUnconfiguredProducts: v.boolean(),
  },
  handler: async (ctx, { allowUnconfiguredProducts }) => {
    await requirePermission(ctx, '/app/settings', 'edit');
    const existing = await ctx.db.query('systemSettings').first();
    if (existing) {
      await ctx.db.patch(existing._id, { allowUnconfiguredProducts });
    } else {
      await ctx.db.insert('systemSettings', { allowUnconfiguredProducts });
    }
  },
});

export const getServicePricing = query({
  args: {},
  handler: async (ctx) => {
    await requirePage(ctx, '/app/order-processing');
    const settings = await ctx.db.query('systemSettings').first();
    return {
      print: {
        standard: settings?.printBaseStandard ?? DEFAULT_PRINT_BASE_STANDARD,
        large:    settings?.printBaseLarge    ?? DEFAULT_PRINT_BASE_LARGE,
      },
      labels: withLabelPricingDefaults(settings?.labelPricing),
    };
  },
});

export const updateServicePricing = mutation({
  args: {
    print: v.object({ standard: v.number(), large: v.number() }),
    labels: labelPricingValidator,
  },
  handler: async (ctx, { print, labels }) => {
    const me = await requirePage(ctx, '/app/order-processing');
    if (!canEditServicePricing(me.role)) throw new Error('Недостатньо прав для цієї дії');
    if ([print.standard, print.large, ...Object.values(labels)].some(n => !(n >= 0))) {
      throw new Error('Значення не можуть бути відʼємними');
    }
    if (!(labels.satinTapeRollLengthM > 0) || !(labels.satinRibbonRollLengthM > 0) || !(labels.dtfBatchSize > 0)) {
      throw new Error('Намотка рулону і розмір партії DTF мають бути більші за нуль');
    }
    const patch = {
      printBaseStandard: print.standard,
      printBaseLarge:    print.large,
      labelPricing:      labels,
      pricingUpdatedAt:  new UTCDate().valueOf(),
      pricingUpdatedBy:  me._id,
    };
    const existing = await ctx.db.query('systemSettings').first();
    if (existing) {
      await ctx.db.patch(existing._id, patch);
    } else {
      await ctx.db.insert('systemSettings', { allowUnconfiguredProducts: false, ...patch });
    }
  },
});
