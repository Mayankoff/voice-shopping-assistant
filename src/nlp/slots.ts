import { CATALOG } from '../data/catalog'
import type { PriceConstraint, Slots } from '../types'
import type { LocalePack } from './locales'
import { escapeRegex, stripLatinDiacritics } from './normalize'

/** Every brand in the catalog, longest first so "Coca-Cola" beats "Cola". */
const BRANDS: string[] = [...new Set(CATALOG.flatMap((p) => p.brands))].sort(
  (a, b) => b.length - a.length,
)

function phrasePattern(phrase: string): RegExp {
  return new RegExp(`(?<![\\p{L}\\d])${escapeRegex(phrase)}(?![\\p{L}\\d])`, 'giu')
}

/** Removes every whole-word occurrence of `phrase`, leaving a space behind. */
function strip(text: string, phrase: string): string {
  return text.replace(phrasePattern(phrase), ' ')
}

function stripAll(text: string, phrases: string[]): string {
  // Longest first so multi-word scaffolding is consumed before its parts.
  const ordered = [...phrases].sort((a, b) => b.length - a.length)
  return ordered.reduce(strip, text)
}

function foldKeys<T>(record: Record<string, T>): Array<[string, T]> {
  return Object.entries(record)
    .map(([key, value]) => [stripLatinDiacritics(key.toLowerCase()), value] as [string, T])
    .sort((a, b) => b[0].length - a[0].length)
}

/**
 * Removes command scaffolding. Runs before spoken numbers are converted to
 * digits, because some languages reuse a number word as a verb particle: Hindi
 * "दो" is both "two" and the imperative in "हटा दो" ("remove it"). Consuming
 * the whole trigger phrase first stops "हटा दो दूध" becoming "2 milk".
 */
export function stripTriggers(text: string, pack: LocalePack): string {
  return stripAll(` ${text} `, pack.triggers.map((t) => stripLatinDiacritics(t.toLowerCase())))
}

export interface SlotResult {
  slots: Slots
  /** What is left after every recognised span is removed: the item text. */
  residue: string
  /**
   * The residue with attribute and brand words still attached. Some products
   * are named by what looks like an attribute ("pan integral", "whole wheat
   * bread"), so the parser matches against both and keeps the better hit.
   */
  residueWithModifiers: string
}

function extractPrice(text: string, pack: LocalePack): { price?: PriceConstraint; text: string } {
  for (const pattern of pack.price.between) {
    const m = pattern.exec(text)
    if (m) {
      const a = Number(m[1])
      const b = Number(m[2])
      return {
        price: { min: Math.min(a, b), max: Math.max(a, b) },
        text: text.replace(m[0], ' '),
      }
    }
  }
  for (const pattern of pack.price.under) {
    const m = pattern.exec(text)
    if (m) return { price: { max: Number(m[1]) }, text: text.replace(m[0], ' ') }
  }
  for (const pattern of pack.price.over) {
    const m = pattern.exec(text)
    if (m) return { price: { min: Number(m[1]) }, text: text.replace(m[0], ' ') }
  }
  return { text }
}

/**
 * Pulls quantity, unit, price, brand and attributes out of an utterance and
 * returns whatever text remains as the item.
 *
 * Order matters: the price constraint is consumed before the quantity, so
 * "toothpaste under 5" does not read as five toothpastes.
 */
export function extractSlots(text: string, pack: LocalePack): SlotResult {
  let working = ` ${text} `
  const slots: Slots = { attributes: [] }

  // 1. Price constraints (before any other numeric handling).
  const priceResult = extractPrice(working, pack)
  if (priceResult.price) slots.price = priceResult.price
  working = priceResult.text

  // 2. Quantity, optionally followed by a unit.
  const units = foldKeys(pack.units)
  const unitAlternation = units.map(([surface]) => escapeRegex(surface)).join('|')
  const qtyPattern = new RegExp(
    `(?<![\\p{L}\\d])(\\d+(?:\\.\\d+)?)\\s*(${unitAlternation})?(?![\\p{L}\\d])`,
    'u',
  )
  const qtyMatch = qtyPattern.exec(working)
  if (qtyMatch) {
    slots.quantity = Number(qtyMatch[1])
    if (qtyMatch[2]) {
      const canonical = units.find(([surface]) => surface === qtyMatch[2])?.[1]
      if (canonical) slots.unit = canonical
    }
    working = working.replace(qtyMatch[0], ' ')
  }

  // 3. Bare units without a number ("a bottle of water" -> quantity already 1).
  if (!slots.unit) {
    for (const [surface, canonical] of units) {
      if (phrasePattern(surface).test(working)) {
        slots.unit = canonical
        working = strip(working, surface)
        break
      }
    }
  }

  // 4. Implicit quantity phrases ("half dozen", "media docena").
  if (slots.quantity === undefined) {
    for (const [surface, implied] of foldKeys(pack.implicitQuantities)) {
      if (phrasePattern(surface).test(working)) {
        slots.quantity = implied.quantity
        if (implied.unit && !slots.unit) slots.unit = implied.unit
        working = strip(working, surface)
        break
      }
    }
  }

  // 5. Filler words. Triggers were already removed by stripTriggers().
  working = stripAll(working, pack.fillers.map((f) => stripLatinDiacritics(f.toLowerCase())))

  const tidy = (s: string) => s.replace(/[\s-]+/g, ' ').trim()
  const residueWithModifiers = tidy(working)

  // 6. Attributes and brand come last so the text above is preserved for
  //    products whose own name contains a modifier word.
  for (const [surface, canonical] of foldKeys(pack.attributes)) {
    if (phrasePattern(surface).test(working)) {
      if (!slots.attributes.includes(canonical)) slots.attributes.push(canonical)
      working = strip(working, surface)
    }
  }

  for (const brand of BRANDS) {
    const folded = stripLatinDiacritics(brand.toLowerCase())
    if (phrasePattern(folded).test(working)) {
      slots.brand = brand
      working = strip(working, folded)
      break
    }
  }

  const residue = tidy(working)
  if (residue) slots.item = residue

  return { slots, residue, residueWithModifiers }
}
