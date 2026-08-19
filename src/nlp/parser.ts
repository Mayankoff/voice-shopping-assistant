import type { Command, Intent, LocaleCode } from '../types'
import { matchProducts } from './fuzzy'
import { classifyIntent } from './intents'
import { getLocalePack } from './locales'
import { normalize, wordsToDigits } from './normalize'
import { extractSlots, stripTriggers } from './slots'

/** Below this the UI confirms before acting instead of applying blindly. */
export const CONFIDENCE_THRESHOLD = 0.6

/** Intents that operate on a product and therefore need an item slot. */
const ITEM_INTENTS: ReadonlySet<Intent> = new Set<Intent>([
  'ADD_ITEM',
  'REMOVE_ITEM',
  'UPDATE_QUANTITY',
  'MARK_BOUGHT',
  'SUBSTITUTE',
])

/** Intents that need no slots at all. */
const BARE_INTENTS: ReadonlySet<Intent> = new Set<Intent>([
  'HELP',
  'UNDO',
  'CLEAR_LIST',
  'READ_LIST',
])

/**
 * Parses one utterance into a single command.
 *
 * Pipeline: normalize -> classify intent -> strip command scaffolding ->
 * convert spoken numbers -> extract slots -> resolve the item against the
 * catalog. Trigger stripping happens before number conversion because some
 * languages reuse number words as verb particles (see stripTriggers).
 */
export function parseCommand(raw: string, locale: LocaleCode, asrConfidence = 1): Command {
  const pack = getLocalePack(locale)
  const { clean, numeric } = normalize(raw, pack)

  const base: Command = {
    intent: 'UNKNOWN',
    slots: { attributes: [] },
    confidence: 0,
    transcript: raw.trim(),
    locale,
    candidates: [],
  }

  if (!clean) return base

  const intentMatch = classifyIntent(numeric, pack)

  if (BARE_INTENTS.has(intentMatch.intent)) {
    return { ...base, intent: intentMatch.intent, confidence: intentMatch.confidence * asrConfidence }
  }

  const slotText = wordsToDigits(stripTriggers(clean, pack), pack)
  const { slots, residue, residueWithModifiers } = extractSlots(slotText, pack)

  // A search with a price bound is a price filter; the brief treats them as
  // separate features, so surface them as distinct intents.
  let intent = intentMatch.intent
  if (intent === 'SEARCH_ITEM' && slots.price) intent = 'FILTER_PRICE'

  // Match on the text with modifiers attached first ("pan integral" is its own
  // product), and only prefer the stripped residue when it scores strictly
  // better ("organic apples" should resolve to apples, not to nothing).
  const withModifiers = residueWithModifiers
    ? matchProducts(residueWithModifiers, locale, 3)
    : []
  const stripped = residue ? matchProducts(residue, locale, 3) : []
  const matches =
    (stripped[0]?.score ?? 0) > (withModifiers[0]?.score ?? 0) ? stripped : withModifiers
  const best = matches[0]

  if (best) {
    slots.productId = best.productId
  }

  let itemFactor = 1
  if (ITEM_INTENTS.has(intent)) {
    if (!residue) {
      // A command verb with nothing to act on is not actionable.
      return { ...base, intent: 'UNKNOWN', confidence: 0 }
    }
    // An unresolved item is still addable as free text, just less certain.
    itemFactor = best ? Math.max(best.score, 0.7) : 0.7
  } else if (intent === 'SEARCH_ITEM' || intent === 'FILTER_PRICE') {
    if (!residue && !slots.price) {
      return { ...base, intent: 'UNKNOWN', confidence: 0 }
    }
    itemFactor = best ? Math.max(best.score, 0.75) : 0.8
  }

  return {
    intent,
    slots,
    confidence: Math.min(intentMatch.confidence * itemFactor * asrConfidence, 1),
    transcript: raw.trim(),
    locale,
    candidates: matches.map(({ productId, name, score }) => ({ productId, name, score })),
  }
}

/**
 * Parses an utterance that may name several items ("milk, eggs and bread").
 * Only add and remove are split: splitting a search or a quantity change on a
 * conjunction would fragment a single coherent request.
 */
export function parseUtterance(raw: string, locale: LocaleCode, asrConfidence = 1): Command[] {
  const first = parseCommand(raw, locale, asrConfidence)

  if (first.intent !== 'ADD_ITEM' && first.intent !== 'REMOVE_ITEM') {
    return [first]
  }

  // Split the raw text, not the normalised text: normalisation drops the commas
  // that separate "milk, eggs and bread".
  const pack = getLocalePack(locale)
  const segments = raw
    .toLowerCase()
    .split(pack.conjunctions)
    .map((s) => s.trim())
    .filter(Boolean)

  if (segments.length < 2) return [first]

  // The verb usually sits in the first segment only ("add milk and eggs"), so
  // later segments are parsed with the intent carried over.
  const commands: Command[] = []
  for (const segment of segments) {
    const parsed = parseCommand(segment, locale, asrConfidence)
    const intent = parsed.intent === 'UNKNOWN' ? first.intent : parsed.intent
    const resolved = intent === 'ADD_ITEM' || intent === 'REMOVE_ITEM' ? intent : first.intent

    if (!parsed.slots.item) continue
    commands.push({ ...parsed, intent: resolved, transcript: raw.trim() })
  }

  return commands.length > 0 ? commands : [first]
}
