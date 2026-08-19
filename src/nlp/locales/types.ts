import type { Intent, LocaleCode } from '../../types'

export interface IntentRule {
  intent: Intent
  /** Ordered within the pack: the first pattern that matches wins. */
  patterns: RegExp[]
}

export interface LocalePack {
  code: LocaleCode
  /** Spoken number words mapped to digits, e.g. "two" -> 2, "दो" -> 2. */
  numbers: Record<string, number>
  /** Unit surface forms mapped to a canonical unit. */
  units: Record<string, string>
  /** Words stripped from the item residue after slot extraction. */
  fillers: string[]
  /**
   * Command scaffolding ("add", "get rid of", "quita") stripped from the item
   * residue. Kept separate from the intent patterns because a pattern may
   * legitimately span the item ("change milk to 3"), so removing the whole
   * regex match would eat the noun.
   */
  triggers: string[]
  /** Attribute surface forms mapped to a canonical attribute tag. */
  attributes: Record<string, string>
  /**
   * Evaluated top to bottom. Ordering encodes precedence: REMOVE is tested
   * before ADD so "remove the milk I added" is not read as an add.
   */
  intents: IntentRule[]
  price: {
    /** Two capture groups: min, max. Tested before `under` and `over`. */
    between: RegExp[]
    /** One capture group: the maximum. */
    under: RegExp[]
    /** One capture group: the minimum. */
    over: RegExp[]
  }
  /** Splits multi-item utterances: "milk and eggs" -> two commands. */
  conjunctions: RegExp
  /** Phrases meaning "a dozen" etc. that imply a quantity without a numeral. */
  implicitQuantities: Record<string, { quantity: number; unit?: string }>
}

export type LocaleRegistry = Record<LocaleCode, LocalePack>
