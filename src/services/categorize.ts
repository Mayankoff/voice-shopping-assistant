import { CATALOG_BY_ID } from '../data/catalog'
import type { Category } from '../types'

/**
 * Keyword fallbacks for items that never matched the catalog, so a free-text
 * add still lands somewhere sensible instead of always in "Other".
 */
const KEYWORD_RULES: Array<{ category: Category; keywords: string[] }> = [
  { category: 'Produce', keywords: ['fruit', 'berry', 'berries', 'veg', 'salad', 'greens', 'leaf', 'melon', 'citrus'] },
  { category: 'Dairy', keywords: ['milk', 'cheese', 'yog', 'curd', 'cream', 'dairy', 'butter'] },
  { category: 'Bakery', keywords: ['bread', 'bun', 'roll', 'cake', 'pastry', 'baguette', 'naan', 'pita'] },
  { category: 'Meat & Seafood', keywords: ['meat', 'chicken', 'beef', 'pork', 'fish', 'seafood', 'prawn', 'lamb'] },
  { category: 'Frozen', keywords: ['frozen', 'ice'] },
  { category: 'Beverages', keywords: ['juice', 'drink', 'water', 'soda', 'cola', 'beer', 'wine', 'tea', 'coffee'] },
  { category: 'Snacks', keywords: ['chips', 'snack', 'candy', 'chocolate', 'cookie', 'biscuit', 'nuts', 'bar'] },
  { category: 'Household', keywords: ['cleaner', 'detergent', 'soap', 'paper', 'bag', 'towel', 'tissue', 'bleach'] },
  { category: 'Personal Care', keywords: ['shampoo', 'brush', 'paste', 'cream', 'lotion', 'razor', 'deodorant'] },
  { category: 'Pantry', keywords: ['flour', 'rice', 'oil', 'sauce', 'spice', 'masala', 'sugar', 'salt', 'pasta', 'dal'] },
]

/**
 * Resolves a category by catalog lookup first, then keyword heuristics, then
 * "Other". The catalog is authoritative; the heuristics only cover items the
 * catalog has never seen.
 */
export function categorize(productId: string | null | undefined, itemName: string): Category {
  const product = productId ? CATALOG_BY_ID[productId] : undefined
  if (product) return product.category

  const name = itemName.toLowerCase()
  for (const rule of KEYWORD_RULES) {
    if (rule.keywords.some((keyword) => name.includes(keyword))) return rule.category
  }
  return 'Other'
}
