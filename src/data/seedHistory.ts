import type { PurchaseRecord } from '../types'

const DAY = 24 * 60 * 60 * 1000

/**
 * Purchases at fixed intervals, expressed as days before "now".
 *
 * A recommender with no history has nothing to recommend, so a first-time
 * visitor would see an empty rail and conclude the feature is broken. Seeding a
 * plausible eight-week history is a deliberate demo decision, not a shortcut —
 * the replenishment engine below runs the same maths it would on real data.
 */
const SEED: Array<{ productId: string; name: string; daysAgo: number[] }> = [
  { productId: 'milk', name: 'Whole Milk', daysAgo: [24, 17, 10, 4] },
  { productId: 'bread', name: 'White Bread', daysAgo: [21, 14, 8, 5] },
  { productId: 'eggs', name: 'Eggs', daysAgo: [30, 20, 11] },
  { productId: 'banana', name: 'Bananas', daysAgo: [19, 12, 6] },
  { productId: 'coffee', name: 'Coffee', daysAgo: [56, 28] },
  { productId: 'rice', name: 'Rice', daysAgo: [60, 32] },
  { productId: 'yogurt', name: 'Yogurt', daysAgo: [22, 15, 9] },
  { productId: 'toothpaste', name: 'Toothpaste', daysAgo: [75, 40] },
  { productId: 'detergent', name: 'Laundry Detergent', daysAgo: [70, 35] },
  { productId: 'onion', name: 'Onions', daysAgo: [26, 13] },
  { productId: 'chicken', name: 'Chicken', daysAgo: [18, 11, 5] },
  { productId: 'tomato', name: 'Tomatoes', daysAgo: [16, 9, 3] },
]

export function buildSeedHistory(now = Date.now()): PurchaseRecord[] {
  return SEED.flatMap(({ productId, name, daysAgo }) =>
    daysAgo.map((days) => ({ productId, name, purchasedAt: now - days * DAY })),
  ).sort((a, b) => a.purchasedAt - b.purchasedAt)
}
