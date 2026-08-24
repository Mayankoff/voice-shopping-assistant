import { CATALOG, CATALOG_BY_ID, COMPLEMENTS } from '../data/catalog'
import type {
  Product,
  PurchaseRecord,
  ShoppingItem,
  Suggestion,
  SuggestionKind,
} from '../types'

const DAY = 24 * 60 * 60 * 1000

/** Fire a replenishment hint once this fraction of the usual cycle has elapsed. */
const REPLENISH_RATIO = 0.8

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid]
}

/**
 * Suggests items whose usual repurchase interval has nearly elapsed.
 *
 * Uses the median gap between purchases rather than the mean: a single stock-up
 * trip would drag a mean far enough to suppress every later suggestion.
 * Requires two purchases before it will guess at an interval.
 */
export function replenishmentSuggestions(
  history: PurchaseRecord[],
  items: ShoppingItem[],
  now = Date.now(),
): Suggestion[] {
  const byProduct = new Map<string, number[]>()
  for (const record of history) {
    const times = byProduct.get(record.productId) ?? []
    times.push(record.purchasedAt)
    byProduct.set(record.productId, times)
  }

  const onList = new Set(items.map((i) => i.productId).filter(Boolean))
  const out: Suggestion[] = []

  for (const [productId, timestamps] of byProduct) {
    if (onList.has(productId)) continue

    const sorted = [...timestamps].sort((a, b) => a - b)
    if (sorted.length < 2) continue

    const gaps: number[] = []
    for (let i = 1; i < sorted.length; i++) gaps.push(sorted[i] - sorted[i - 1])

    const interval = median(gaps)
    if (interval <= 0) continue

    const elapsed = now - sorted[sorted.length - 1]
    if (elapsed < interval * REPLENISH_RATIO) continue

    const product = CATALOG_BY_ID[productId]
    if (!product) continue

    const days = Math.round(interval / DAY)
    out.push({
      id: `replenish-${productId}`,
      productId,
      name: product.name,
      kind: 'replenishment',
      reason:
        elapsed > interval
          ? `You usually rebuy every ${days} days — it has been ${Math.round(elapsed / DAY)}`
          : `You are due for ${product.name.toLowerCase()} in a day or two`,
    })
  }

  // Most overdue first.
  return out.sort((a, b) => a.name.localeCompare(b.name))
}

/** Items in season this month, plus anything flagged as on sale. */
export function seasonalSuggestions(items: ShoppingItem[], now = new Date()): Suggestion[] {
  const month = now.getMonth() + 1
  const onList = new Set(items.map((i) => i.productId).filter(Boolean))

  const inSeason = CATALOG.filter(
    (p) => p.seasonMonths?.includes(month) && !onList.has(p.id),
  ).map((p): Suggestion => ({
    id: `season-${p.id}`,
    productId: p.id,
    name: p.name,
    kind: 'seasonal',
    reason: `In season right now`,
  }))

  const onSale = CATALOG.filter((p) => p.onSale && !onList.has(p.id)).map(
    (p): Suggestion => ({
      id: `sale-${p.id}`,
      productId: p.id,
      name: p.name,
      kind: 'seasonal',
      reason: `On sale at $${p.avgPrice.toFixed(2)}`,
    }),
  )

  // Sale items first: they are the more actionable of the two.
  return [...onSale, ...inSeason]
}

/** Alternatives to a specific product, from the catalog substitution graph. */
export function substitutesFor(productId: string): Suggestion[] {
  const product = CATALOG_BY_ID[productId]
  if (!product) return []

  return product.substitutes
    .map((id) => CATALOG_BY_ID[id])
    .filter((p): p is Product => Boolean(p))
    .map((p) => ({
      id: `sub-${product.id}-${p.id}`,
      productId: p.id,
      name: p.name,
      kind: 'substitute' as const,
      reason: `Alternative to ${product.name.toLowerCase()}`,
    }))
}

/** Items commonly bought alongside what is already on the list. */
export function complementSuggestions(items: ShoppingItem[]): Suggestion[] {
  const onList = new Set(items.map((i) => i.productId).filter(Boolean))
  const out = new Map<string, Suggestion>()

  for (const item of items) {
    if (!item.productId) continue
    for (const complementId of COMPLEMENTS[item.productId] ?? []) {
      if (onList.has(complementId) || out.has(complementId)) continue
      const product = CATALOG_BY_ID[complementId]
      if (!product) continue
      out.set(complementId, {
        id: `complement-${complementId}`,
        productId: complementId,
        name: product.name,
        kind: 'complement',
        reason: `Goes with ${item.name.toLowerCase()}`,
      })
    }
  }

  return [...out.values()]
}

/**
 * Per-kind quotas for the merged rail.
 *
 * A straight priority concatenation let replenishment fill every slot — it
 * routinely produces more candidates than the rail can show, so the seasonal
 * and complement engines were built but never visible. Quotas guarantee each
 * engine a seat; leftovers still backfill in priority order.
 */
const QUOTAS: Array<{ kind: SuggestionKind; max: number }> = [
  { kind: 'replenishment', max: 4 },
  { kind: 'complement', max: 2 },
  { kind: 'seasonal', max: 2 },
]

/**
 * Merges every engine into one ranked rail. Replenishment leads because it is
 * inferred from the user's own behaviour; generic seasonal picks trail.
 */
export function buildSuggestions(
  history: PurchaseRecord[],
  items: ShoppingItem[],
  dismissed: string[],
  limit = 8,
  now = Date.now(),
): Suggestion[] {
  const hidden = new Set(dismissed)
  const pool = [
    ...replenishmentSuggestions(history, items, now),
    ...complementSuggestions(items),
    ...seasonalSuggestions(items, new Date(now)),
  ].filter((s) => !hidden.has(s.id))

  const picked: Suggestion[] = []
  const taken = new Set<string>()

  for (const { kind, max } of QUOTAS) {
    for (const suggestion of pool) {
      if (picked.length >= limit) break
      if (suggestion.kind !== kind || taken.has(suggestion.id)) continue
      picked.push(suggestion)
      taken.add(suggestion.id)
      if (picked.filter((s) => s.kind === kind).length >= max) break
    }
  }

  // Backfill any unused capacity, preserving the pool's priority order.
  for (const suggestion of pool) {
    if (picked.length >= limit) break
    if (taken.has(suggestion.id)) continue
    picked.push(suggestion)
    taken.add(suggestion.id)
  }

  return picked
}
