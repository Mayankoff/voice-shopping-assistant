import { ALIAS_INDEX, CATALOG_BY_ID } from '../data/catalog'
import type { LocaleCode } from '../types'
import { escapeRegex, stripLatinDiacritics } from './normalize'

/** Sørensen-Dice over character bigrams. Robust to the letter swaps ASR makes. */
export function diceCoefficient(a: string, b: string): number {
  if (a === b) return 1
  if (a.length < 2 || b.length < 2) return 0

  const bigrams = (s: string) => {
    const out = new Map<string, number>()
    for (let i = 0; i < s.length - 1; i++) {
      const gram = s.slice(i, i + 2)
      out.set(gram, (out.get(gram) ?? 0) + 1)
    }
    return out
  }

  const aGrams = bigrams(a)
  const bGrams = bigrams(b)
  let intersection = 0
  for (const [gram, count] of aGrams) {
    intersection += Math.min(count, bGrams.get(gram) ?? 0)
  }
  return (2 * intersection) / (a.length - 1 + b.length - 1)
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0
  if (!a.length) return b.length
  if (!b.length) return a.length

  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  let curr = new Array<number>(b.length + 1)

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost)
    }
    ;[prev, curr] = [curr, prev]
  }
  return prev[b.length]
}

/**
 * Blends Dice and edit distance, weighted towards edit distance because Dice
 * collapses on short words: "melk" and "milk" share only one bigram but are a
 * single substitution apart.
 */
export function similarity(a: string, b: string): number {
  const dice = diceCoefficient(a, b)
  const edit = 1 - levenshtein(a, b) / Math.max(a.length, b.length, 1)
  return dice * 0.4 + edit * 0.6
}

/**
 * Diacritic-folded copy of the alias index. normalize() folds Latin combining
 * marks in the transcript, so "platano" must be able to reach "plátano".
 */
const NORMALIZED_ALIASES = ALIAS_INDEX.map((entry) => ({
  ...entry,
  alias: stripLatinDiacritics(entry.alias),
}))

export interface ProductMatch {
  productId: string
  name: string
  score: number
  /** The alias text that produced the match, so callers can strip it. */
  matchedAlias: string
}

export const MATCH_THRESHOLD = 0.56

/**
 * A fuzzy match normally has to agree on the first character.
 *
 * Edit distance alone cannot separate a real recogniser slip from an unrelated
 * word: "melk"/"milk" and "dragonfruit"/"grapefruit" score within 0.01 of each
 * other, but only the first is a correction worth making. Recognisers rarely
 * mangle the opening phoneme while getting the rest right, so a differing first
 * letter is strong evidence of a genuinely different word. A very strong score
 * still wins on its own, which keeps prefix typos ("aubergine"/"eggplant"-style
 * near-misses) reachable.
 */
const STRONG_MATCH = 0.75

function containsWord(haystack: string, needle: string): boolean {
  return new RegExp(`(?<![\\p{L}\\d])${escapeRegex(needle)}(?![\\p{L}\\d])`, 'u').test(haystack)
}

/**
 * Resolves free text to catalog products.
 *
 * Three tiers, strongest first: exact alias, whole-word containment (longer
 * aliases score higher so "almond milk" beats "milk"), then fuzzy similarity to
 * repair recogniser errors such as "melk" -> milk or "tomatos" -> tomato.
 *
 * Exact and containment matches are searched across every locale, because real
 * speech code-switches ("add दूध" in an English session). Fuzzy repair is
 * restricted to the active locale: approximate matching across languages
 * produces nonsense: a romanised Hindi alias can sit closer to an unrelated
 * English word than to the product the speaker meant.
 */
export function matchProducts(query: string, locale: LocaleCode, limit = 3): ProductMatch[] {
  const q = stripLatinDiacritics(query.toLowerCase().trim())
  if (!q) return []

  const best = new Map<string, ProductMatch>()

  const consider = (productId: string, score: number, matchedAlias: string) => {
    const existing = best.get(productId)
    if (!existing || score > existing.score) {
      best.set(productId, {
        productId,
        name: CATALOG_BY_ID[productId]?.name ?? productId,
        score,
        matchedAlias,
      })
    }
  }

  for (const { alias, productId, locale: aliasLocale } of NORMALIZED_ALIASES) {
    const localeBoost = aliasLocale === locale ? 0.04 : 0
    let score = 0

    if (q === alias) {
      score = 1
    } else if (containsWord(q, alias)) {
      // Prefer the most specific alias covering the query.
      score = 0.82 + Math.min(alias.length / q.length, 1) * 0.15
    } else if (containsWord(alias, q)) {
      score = 0.78 + Math.min(q.length / alias.length, 1) * 0.12
    } else if (aliasLocale === locale) {
      const sim = similarity(q, alias)
      const sharesOpening = q[0] === alias[0]
      if (sim >= MATCH_THRESHOLD && (sharesOpening || sim >= STRONG_MATCH)) {
        score = sim * 0.9
      }
    }

    if (score > 0) consider(productId, Math.min(score + localeBoost, 1), alias)
  }

  return [...best.values()].sort((a, b) => b.score - a.score).slice(0, limit)
}

export function bestMatch(query: string, locale: LocaleCode): ProductMatch | null {
  return matchProducts(query, locale, 1)[0] ?? null
}
