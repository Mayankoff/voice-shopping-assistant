import { describe, expect, it } from 'vitest'
import {
  buildSuggestions,
  complementSuggestions,
  replenishmentSuggestions,
  seasonalSuggestions,
  substitutesFor,
} from '../src/services/suggestions'
import { categorize } from '../src/services/categorize'
import { searchCatalog } from '../src/services/search'
import type { PurchaseRecord, ShoppingItem } from '../src/types'

const DAY = 24 * 60 * 60 * 1000
const NOW = Date.UTC(2025, 5, 15) // mid-June, so summer produce is in season

function purchases(productId: string, daysAgo: number[]): PurchaseRecord[] {
  return daysAgo.map((d) => ({ productId, name: productId, purchasedAt: NOW - d * DAY }))
}

function listItem(productId: string, name = productId): ShoppingItem {
  return {
    id: productId,
    productId,
    name,
    category: 'Other',
    quantity: 1,
    unit: 'unit',
    attributes: [],
    purchased: false,
    addedAt: NOW,
  }
}

describe('replenishment engine', () => {
  it('suggests an item once its usual cycle has nearly elapsed', () => {
    // Bought every 7 days, last bought 7 days ago.
    const history = purchases('milk', [21, 14, 7])
    const out = replenishmentSuggestions(history, [], NOW)
    expect(out.map((s) => s.productId)).toContain('milk')
  })

  it('stays quiet when the item was just bought', () => {
    const history = purchases('milk', [21, 14, 1])
    expect(replenishmentSuggestions(history, [], NOW)).toHaveLength(0)
  })

  it('needs two purchases before guessing an interval', () => {
    expect(replenishmentSuggestions(purchases('milk', [30]), [], NOW)).toHaveLength(0)
  })

  it('does not suggest something already on the list', () => {
    const history = purchases('milk', [21, 14, 7])
    const out = replenishmentSuggestions(history, [listItem('milk')], NOW)
    expect(out).toHaveLength(0)
  })

  it('uses the median gap so one stock-up trip does not skew the cycle', () => {
    // Gaps of 7, 7 and 90 days: the mean would be 34, the median is 7.
    const history: PurchaseRecord[] = [
      ...purchases('bread', [104, 14, 7]),
      ...purchases('bread', [21]),
    ]
    const out = replenishmentSuggestions(history, [], NOW)
    expect(out.map((s) => s.productId)).toContain('bread')
  })
})

describe('seasonal engine', () => {
  it('surfaces produce in season for the current month', () => {
    const names = seasonalSuggestions([], new Date(NOW)).map((s) => s.productId)
    expect(names).toContain('mango') // in season April-July
    expect(names).not.toContain('pomegranate') // September-December
  })

  it('surfaces on-sale items regardless of month', () => {
    const sale = seasonalSuggestions([], new Date(NOW)).filter((s) =>
      s.reason.startsWith('On sale'),
    )
    expect(sale.length).toBeGreaterThan(0)
  })

  it('skips items already on the list', () => {
    const out = seasonalSuggestions([listItem('mango')], new Date(NOW))
    expect(out.map((s) => s.productId)).not.toContain('mango')
  })
})

describe('substitutes', () => {
  it('offers the alternatives named in the brief', () => {
    expect(substitutesFor('milk').map((s) => s.productId)).toContain('almond-milk')
  })

  it('returns nothing for an unknown product', () => {
    expect(substitutesFor('not-a-product')).toHaveLength(0)
  })
})

describe('complements', () => {
  it('suggests pasta sauce when pasta is on the list', () => {
    const out = complementSuggestions([listItem('pasta', 'Pasta')])
    expect(out.map((s) => s.productId)).toContain('pasta-sauce')
  })

  it('does not suggest something already on the list', () => {
    const out = complementSuggestions([listItem('pasta'), listItem('pasta-sauce')])
    expect(out.map((s) => s.productId)).not.toContain('pasta-sauce')
  })
})

describe('catalog search', () => {
  it('treats a price ceiling as a hard filter', () => {
    const results = searchCatalog(
      { query: 'toothpaste', price: { max: 5 }, attributes: [] },
      'en',
    )
    expect(results.length).toBeGreaterThan(0)
    expect(results.every((r) => r.product.avgPrice <= 5)).toBe(true)
  })

  it('excludes items above the ceiling entirely', () => {
    const results = searchCatalog({ query: 'salmon', price: { max: 5 }, attributes: [] }, 'en')
    expect(results).toHaveLength(0)
  })

  it('filters by attribute', () => {
    const results = searchCatalog({ query: 'apples', attributes: ['organic'] }, 'en')
    expect(results.every((r) => r.product.attributes.includes('organic'))).toBe(true)
  })

  it('filters by brand', () => {
    const results = searchCatalog({ query: 'toothpaste', brand: 'Colgate', attributes: [] }, 'en')
    expect(results.every((r) => r.product.brands.includes('Colgate'))).toBe(true)
  })

  it('supports a price range with no query', () => {
    const results = searchCatalog({ query: '', price: { min: 2, max: 4 }, attributes: [] }, 'en')
    expect(results.length).toBeGreaterThan(0)
    expect(results.every((r) => r.product.avgPrice >= 2 && r.product.avgPrice <= 4)).toBe(true)
  })
})

describe('categorization', () => {
  it('uses the catalog when the product is known', () => {
    expect(categorize('milk', 'Whole Milk')).toBe('Dairy')
    expect(categorize('apple', 'Apples')).toBe('Produce')
    expect(categorize('toothpaste', 'Toothpaste')).toBe('Personal Care')
  })

  it('falls back to keywords for unknown items', () => {
    expect(categorize(null, 'goat cheese')).toBe('Dairy')
    expect(categorize(null, 'sourdough bread')).toBe('Bakery')
  })

  it('falls back to Other when nothing matches', () => {
    expect(categorize(null, 'zzzz')).toBe('Other')
  })
})

describe('merged suggestion rail', () => {
  // Eight overdue staples: more replenishment candidates than the rail can show.
  const overdue: PurchaseRecord[] = [
    'milk', 'bread', 'eggs', 'rice', 'coffee', 'onion', 'yogurt', 'toothpaste',
  ].flatMap((id) => purchases(id, [90, 60, 30]))

  it('caps replenishment so the other engines are reachable', () => {
    const rail = buildSuggestions(overdue, [], [], 8, NOW)
    const kinds = new Set(rail.map((s) => s.kind))

    expect(rail).toHaveLength(8)
    // Before quotas, replenishment filled all eight slots and this was 1.
    expect(kinds.size).toBeGreaterThan(1)
    expect(kinds.has('seasonal')).toBe(true)
  })

  it('gives every engine a seat when all three produce candidates', () => {
    const rail = buildSuggestions(overdue, [listItem('pasta')], [], 8, NOW)
    const byKind = rail.reduce<Record<string, number>>((acc, s) => {
      acc[s.kind] = (acc[s.kind] ?? 0) + 1
      return acc
    }, {})

    expect(byKind.complement).toBeGreaterThan(0)
    expect(byKind.seasonal).toBeGreaterThan(0)
    expect(byKind.replenishment).toBeGreaterThan(0)
  })

  it('backfills unused quota rather than returning a short rail', () => {
    // No items on the list means no complements, so those slots must be reused.
    const rail = buildSuggestions(overdue, [], [], 8, NOW)
    expect(rail.filter((s) => s.kind === 'complement')).toHaveLength(0)
    expect(rail).toHaveLength(8)
  })

  it('never repeats a suggestion across quota and backfill passes', () => {
    const rail = buildSuggestions(overdue, [listItem('pasta')], [], 8, NOW)
    expect(new Set(rail.map((s) => s.id)).size).toBe(rail.length)
  })

  it('honours dismissals', () => {
    const first = buildSuggestions(overdue, [], [], 8, NOW)[0]
    const rail = buildSuggestions(overdue, [], [first.id], 8, NOW)
    expect(rail.map((s) => s.id)).not.toContain(first.id)
  })
})
