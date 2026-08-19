import { CATALOG } from '../data/catalog'
import { matchProducts } from '../nlp/fuzzy'
import type { LocaleCode, Product, SearchFilters } from '../types'

export interface SearchResult {
  product: Product
  /** 0-1 relevance, used only for ordering. */
  score: number
}

/**
 * Catalog search with brand, attribute and price predicates.
 *
 * Filters are hard constraints — a price ceiling excludes, it does not merely
 * demote — because "toothpaste under $5" is a request for a shortlist, not a
 * ranking. Relevance only orders whatever survives the filters.
 */
export function searchCatalog(filters: SearchFilters, locale: LocaleCode): SearchResult[] {
  const { query, price, brand, attributes } = filters

  const relevance = new Map<string, number>()
  if (query.trim()) {
    // A generous limit: the filters below do the narrowing.
    for (const match of matchProducts(query, locale, 40)) {
      relevance.set(match.productId, match.score)
    }
  }

  const results: SearchResult[] = []

  for (const product of CATALOG) {
    if (query.trim() && !relevance.has(product.id)) continue

    if (price?.max !== undefined && product.avgPrice > price.max) continue
    if (price?.min !== undefined && product.avgPrice < price.min) continue

    if (brand && !product.brands.some((b) => b.toLowerCase() === brand.toLowerCase())) continue

    if (attributes.length > 0) {
      const has = attributes.every((attr) => product.attributes.includes(attr))
      if (!has) continue
    }

    results.push({ product, score: relevance.get(product.id) ?? 0.5 })
  }

  return results.sort((a, b) => b.score - a.score || a.product.avgPrice - b.product.avgPrice)
}

export function describeFilters(filters: SearchFilters): string {
  const parts: string[] = []
  if (filters.query.trim()) parts.push(`"${filters.query.trim()}"`)
  if (filters.attributes.length) parts.push(filters.attributes.join(', '))
  if (filters.brand) parts.push(filters.brand)
  if (filters.price?.min !== undefined && filters.price?.max !== undefined) {
    parts.push(`$${filters.price.min}–$${filters.price.max}`)
  } else if (filters.price?.max !== undefined) {
    parts.push(`under $${filters.price.max}`)
  } else if (filters.price?.min !== undefined) {
    parts.push(`over $${filters.price.min}`)
  }
  return parts.join(' · ')
}
