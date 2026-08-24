/** Supported speech-recognition locales. Adding one means adding a locale pack. */
export type LocaleCode = 'en' | 'hi'

/** BCP-47 tags handed to the Web Speech API. */
export const LOCALE_TAGS: Record<LocaleCode, string> = {
  en: 'en-US',
  hi: 'hi-IN',
}

export const LOCALE_LABELS: Record<LocaleCode, string> = {
  en: 'English',
  hi: 'हिन्दी',
}

export type Category =
  | 'Produce'
  | 'Dairy'
  | 'Bakery'
  | 'Meat & Seafood'
  | 'Pantry'
  | 'Frozen'
  | 'Beverages'
  | 'Snacks'
  | 'Household'
  | 'Personal Care'
  | 'Other'

export const CATEGORY_ORDER: Category[] = [
  'Produce',
  'Dairy',
  'Bakery',
  'Meat & Seafood',
  'Pantry',
  'Frozen',
  'Beverages',
  'Snacks',
  'Household',
  'Personal Care',
  'Other',
]

export interface Product {
  id: string
  name: string
  category: Category
  /** Surface forms per locale. Every alias resolves back to this single product id. */
  aliases: Partial<Record<LocaleCode, string[]>>
  defaultUnit: string
  avgPrice: number
  brands: string[]
  attributes: string[]
  /** 1-12 months this item is in season; null means year-round. */
  seasonMonths: number[] | null
  substitutes: string[]
  onSale: boolean
}

export interface ShoppingItem {
  id: string
  productId: string | null
  name: string
  category: Category
  quantity: number
  unit: string
  brand?: string
  attributes: string[]
  purchased: boolean
  addedAt: number
}

/** One purchase event, used by the replenishment engine. */
export interface PurchaseRecord {
  productId: string
  name: string
  purchasedAt: number
}

export type Intent =
  | 'ADD_ITEM'
  | 'REMOVE_ITEM'
  | 'UPDATE_QUANTITY'
  | 'MARK_BOUGHT'
  | 'CLEAR_LIST'
  | 'SEARCH_ITEM'
  | 'FILTER_PRICE'
  | 'READ_LIST'
  | 'UNDO'
  | 'SUBSTITUTE'
  | 'HELP'
  | 'UNKNOWN'

export interface PriceConstraint {
  min?: number
  max?: number
}

/** Everything the parser managed to pull out of one utterance. */
export interface Slots {
  item?: string
  productId?: string
  quantity?: number
  unit?: string
  brand?: string
  attributes: string[]
  price?: PriceConstraint
}

export interface Command {
  intent: Intent
  slots: Slots
  /** 0-1. Below CONFIDENCE_THRESHOLD the UI asks before acting. */
  confidence: number
  transcript: string
  locale: LocaleCode
  /** Alternative product matches, used for disambiguation chips. */
  candidates: Array<{ productId: string; name: string; score: number }>
}

export interface SearchFilters {
  query: string
  price?: PriceConstraint
  brand?: string
  attributes: string[]
}

export type SuggestionKind = 'replenishment' | 'seasonal' | 'substitute' | 'complement'

export interface Suggestion {
  id: string
  productId: string
  name: string
  kind: SuggestionKind
  reason: string
}

export type RecognitionStatus = 'idle' | 'listening' | 'processing' | 'error'

export type RecognitionErrorCode =
  | 'unsupported'
  | 'not-allowed'
  | 'no-speech'
  | 'audio-capture'
  | 'network'
  | 'aborted'
  | 'unknown'
