import type { LocalePack } from './locales'

const CONTRACTIONS: Array<[RegExp, string]> = [
  [/\bi'm\b/g, 'i am'],
  [/\bi've\b/g, 'i have'],
  [/\bdon't\b/g, 'do not'],
  [/\bdoesn't\b/g, 'does not'],
  [/\bcan't\b/g, 'can not'],
  [/\bwon't\b/g, 'will not'],
  [/\blet's\b/g, 'let us'],
  [/\bwhat's\b/g, 'what is'],
  [/\bthat's\b/g, 'that is'],
  [/\bwe're\b/g, 'we are'],
  [/\bwe've\b/g, 'we have'],
]

/**
 * Strips Latin combining diacritics (U+0300-U+036F) so "azúcar" and "azucar"
 * compare equal. Devanagari vowel signs live in U+0900-U+097F and are left
 * untouched by design.
 */
export function stripLatinDiacritics(input: string): string {
  return input.normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC')
}

/**
 * Replaces spoken number words with digits so a single numeric extractor can
 * handle "two", "दो" and "dos" identically. Longest keys first, so
 * "media docena" wins over "media".
 */
export function wordsToDigits(input: string, pack: LocalePack): string {
  const entries = Object.entries(pack.numbers).sort((a, b) => b[0].length - a[0].length)
  let out = input
  for (const [word, value] of entries) {
    const pattern = new RegExp(`(?<![\\p{L}\\d])${escapeRegex(word)}(?![\\p{L}\\d])`, 'giu')
    out = out.replace(pattern, String(value))
  }
  return out
}

export function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export interface NormalizedText {
  /** Lowercased, de-punctuated, diacritic-folded. Number words left intact. */
  clean: string
  /** `clean` with spoken numbers converted to digits. Input to the parser. */
  numeric: string
}

export function normalize(raw: string, pack: LocalePack): NormalizedText {
  let text = stripLatinDiacritics(raw.toLowerCase().trim())

  for (const [pattern, replacement] of CONTRACTIONS) {
    text = text.replace(pattern, replacement)
  }

  // Keep currency symbols, decimal points and hyphens; drop the rest.
  text = text
    // \p{M} matters: Devanagari vowel signs are combining marks, not letters.
    .replace(/[^\p{L}\p{M}\p{N}\s$₹€.\-]/gu, ' ')
    // A period is only meaningful between digits (prices).
    .replace(/(?<!\d)\.(?!\d)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  return { clean: text, numeric: wordsToDigits(text, pack) }
}
