// Price of a label sewn onto a product (label + sewing), from the labels sheet.
// Formulas are copied as is; rounding happens only on display.
// Client price = unit cost × markup.
// Shared by the app (calculator) and Convex (settings defaults).

// ───────── Settings: admins may change them; missing ones use the defaults ─────────

export const LABEL_PRICING_KEYS = [
  // Common
  'sewingPerPiece',        // sewing, UAH per label
  'handlingFeePerOrder',   // handling, UAH per order
  'markupDefault',
  'markupJacquard',
  'edgeMarginCm',          // jacquard (to width), home satin tape and twill (to length)
  // Jacquard
  'jacquardOrderCost',     // fixed costs per order: 2150 + 450 + 350, the sheet does not name them
  // Satin (home): tape cut = (price / length) × (label length + edge), ribbon cut = (price / length) × label length
  'satinTapeRollPrice',
  'satinTapeRollLengthM',
  'satinRibbonRollPrice',
  'satinRibbonRollLengthM',
  // Satin (contractor): a run below the threshold adds a surcharge per order
  'contractorOrderCost',
  'contractorSmallRunThreshold',
  'contractorSmallRunSurcharge',
  // Patch
  'patchPricePerM2',
  'patchLengthMarginM',
  // Twill: price per m depends on the total length
  'twillPricePerMSmallRun',
  'twillPricePerMBulk',
  'twillBulkThresholdM',
  // DTF (patch and twill): width × length × rate × run, plus a fixed fee below the
  // threshold or (run / batch) × fee per batch, not rounded
  'dtfPricePerCm2',
  'dtfSmallRunThreshold',
  'dtfSmallRunFee',
  'dtfBatchSize',
  'dtfFeePerBatch',
] as const

export type LabelPricingKey = (typeof LABEL_PRICING_KEYS)[number]

export type LabelPricing = Record<LabelPricingKey, number>

export const DEFAULT_LABEL_PRICING: LabelPricing = {
  sewingPerPiece:              8,
  handlingFeePerOrder:         200,
  markupDefault:               1.3,
  markupJacquard:              1.1,
  edgeMarginCm:                1.5,
  jacquardOrderCost:           2950,
  satinTapeRollPrice:          1249.5,
  satinTapeRollLengthM:        200,
  satinRibbonRollPrice:        772,
  satinRibbonRollLengthM:      300,
  contractorOrderCost:         130,
  contractorSmallRunThreshold: 100,
  contractorSmallRunSurcharge: 500,
  patchPricePerM2:             450,
  patchLengthMarginM:          0.15,
  twillPricePerMSmallRun:      36,
  twillPricePerMBulk:          7,
  twillBulkThresholdM:         50,
  dtfPricePerCm2:              0.1,
  dtfSmallRunThreshold:        20,
  dtfSmallRunFee:              100,
  dtfBatchSize:                20,
  dtfFeePerBatch:              100,
}

// Saved settings may miss keys added later.
export const withLabelPricingDefaults = (saved?: Partial<LabelPricing>): LabelPricing => ({
  ...DEFAULT_LABEL_PRICING,
  ...saved,
})

// ───────── Label kinds ─────────

export type LabelKind = 'jacquard' | 'satin_home' | 'satin_contractor' | 'patch' | 'twill'

export type LabelSpec = {
  title: string
  /** Sheet sizes, cm, used as defaults. null — not set */
  defaultWidthCm: number | null
  defaultLengthCm: number
  /** For jacquard it depends on the size, see jacquardLabelsPerM2 */
  recommendedMinQuantity: number | null
  leadTime: string
  note: string
  markup: 'markupDefault' | 'markupJacquard'
}

export const LABELS: Record<LabelKind, LabelSpec> = {
  jacquard: {
    title: 'Жакардова',
    defaultWidthCm: 1.5,
    defaultLengthCm: 5,
    recommendedMinQuantity: null,
    leadTime: 'не швидше 3 тижнів зазвичай',
    note: 'Мінімальне замовлення 1 м²',
    markup: 'markupJacquard',
  },
  satin_home: {
    title: 'Сатин (домашній)',
    defaultWidthCm: 2,
    defaultLengthCm: 4.5,
    recommendedMinQuantity: 5,
    leadTime: 'швидко, за наявності рібону і сатину',
    note: '1 колір нанесення максимум; палітра сатинів та рібонів невелика',
    markup: 'markupDefault',
  },
  satin_contractor: {
    title: 'Сатин (підрядник)',
    defaultWidthCm: null,
    defaultLengthCm: 9,
    recommendedMinQuantity: 100,
    leadTime: 'в середньому 2–3 дні від замовлення до відправки',
    note: 'Сублімація, обмежень по кольорах немає',
    markup: 'markupDefault',
  },
  patch: {
    title: 'На клаптику',
    defaultWidthCm: 1,
    defaultLengthCm: 9,
    recommendedMinQuantity: 5,
    leadTime: 'швидко, за наявності матеріалів',
    note: 'Краще радити необроблений край',
    markup: 'markupDefault',
  },
  twill: {
    title: 'На кіперці',
    defaultWidthCm: null,
    defaultLengthCm: 9,
    recommendedMinQuantity: 5,
    leadTime: 'швидко, за наявності матеріалів',
    note: 'Кіперки або інші текстильні стрічки',
    markup: 'markupDefault',
  },
}

export const LABEL_KINDS = Object.keys(LABELS) as LabelKind[]

// ───────── Calculation ─────────

export type LabelInput = {
  kind: LabelKind
  quantity: number
  /** Defaults to LABELS; an empty width is 0 */
  widthCm?: number
  lengthCm?: number
}

export const labelSize = ({ kind, widthCm, lengthCm }: Omit<LabelInput, 'quantity'>) => ({
  w: widthCm ?? LABELS[kind].defaultWidthCm ?? 0,
  l: lengthCm ?? LABELS[kind].defaultLengthCm,
})

/** Jacquard labels per 1 m², which is also its recommended minimum run */
export const jacquardLabelsPerM2 = (widthCm: number, lengthCm: number, p: LabelPricing) =>
  1 / ((widthCm + p.edgeMarginCm) * 0.01 * (lengthCm * 0.01))

/** DTF and application for the whole order */
export const dtfCostPerOrder = (widthCm: number, lengthCm: number, quantity: number, p: LabelPricing) => {
  const printing = widthCm * lengthCm * p.dtfPricePerCm2 * quantity
  const fee = quantity < p.dtfSmallRunThreshold
    ? p.dtfSmallRunFee
    : (quantity / p.dtfBatchSize) * p.dtfFeePerBatch
  return printing + fee
}

/** Cost of one label with sewing */
export const labelUnitCost = (input: LabelInput, p: LabelPricing) => {
  const { kind, quantity } = input
  if (!(quantity > 0)) throw new Error(`Некоректний тираж: ${quantity}`)
  const { w, l } = labelSize(input)
  const handlingPerPiece = p.handlingFeePerOrder / quantity

  switch (kind) {
    case 'jacquard':
      return p.jacquardOrderCost / quantity + p.sewingPerPiece + handlingPerPiece

    case 'satin_home': {
      const tape = (p.satinTapeRollPrice / p.satinTapeRollLengthM) * ((l + p.edgeMarginCm) * 0.01)
      const ribbon = (p.satinRibbonRollPrice / p.satinRibbonRollLengthM) * (l * 0.01)
      return tape + ribbon + p.sewingPerPiece + handlingPerPiece
    }

    case 'satin_contractor': {
      const surcharge = quantity < p.contractorSmallRunThreshold ? p.contractorSmallRunSurcharge : 0
      return (p.contractorOrderCost + surcharge + p.handlingFeePerOrder) / quantity + p.sewingPerPiece
    }

    case 'patch': {
      const tapePerPiece = w * 0.01 * (l * 0.01 + p.patchLengthMarginM) * p.patchPricePerM2
      return p.sewingPerPiece + handlingPerPiece + tapePerPiece + dtfCostPerOrder(w, l, quantity, p) / quantity
    }

    case 'twill': {
      const totalM = (l * 0.01 + p.edgeMarginCm * 0.01) * quantity
      const tapeTotal = totalM * (totalM < p.twillBulkThresholdM ? p.twillPricePerMSmallRun : p.twillPricePerMBulk)
      return p.sewingPerPiece + handlingPerPiece + tapeTotal / quantity + dtfCostPerOrder(w, l, quantity, p) / quantity
    }
  }
}

/** Client price of one label, not rounded */
export const labelUnitPrice = (input: LabelInput, p: LabelPricing) =>
  labelUnitCost(input, p) * p[LABELS[input.kind].markup]

export const labelRecommendedMinQuantity = (input: Omit<LabelInput, 'quantity'>, p: LabelPricing) => {
  const { w, l } = labelSize(input)
  return input.kind === 'jacquard' ? jacquardLabelsPerM2(w, l, p) : LABELS[input.kind].recommendedMinQuantity!
}
