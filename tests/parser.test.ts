import { describe, expect, it } from 'vitest'
import { CONFIDENCE_THRESHOLD, parseCommand, parseUtterance } from '../src/nlp/parser'
import { bestMatch, similarity } from '../src/nlp/fuzzy'
import type { Intent, LocaleCode } from '../src/types'

interface Case {
  utterance: string
  locale?: LocaleCode
  intent: Intent
  productId?: string
  quantity?: number
  unit?: string
  brand?: string
  attributes?: string[]
  priceMax?: number
  priceMin?: number
}

/**
 * The corpus is the contract for the NLP layer. Every phrasing quoted in the
 * project brief appears here, plus the paraphrases and ASR errors that real
 * dictation produces.
 */
const CASES: Case[] = [
  // --- Brief's own examples -------------------------------------------------
  { utterance: 'Add milk', intent: 'ADD_ITEM', productId: 'milk' },
  { utterance: 'I need apples', intent: 'ADD_ITEM', productId: 'apple' },
  { utterance: 'I want to buy bananas', intent: 'ADD_ITEM', productId: 'banana' },
  { utterance: 'Add bananas to my list', intent: 'ADD_ITEM', productId: 'banana' },
  { utterance: 'Remove milk from my list', intent: 'REMOVE_ITEM', productId: 'milk' },
  { utterance: 'Add 2 bottles of water', intent: 'ADD_ITEM', productId: 'water', quantity: 2, unit: 'bottle' },
  { utterance: 'Buy 5 oranges', intent: 'ADD_ITEM', productId: 'orange', quantity: 5 },
  { utterance: 'Find me organic apples', intent: 'SEARCH_ITEM', productId: 'apple', attributes: ['organic'] },
  { utterance: 'Find toothpaste under $5', intent: 'FILTER_PRICE', productId: 'toothpaste', priceMax: 5 },

  // --- Add paraphrases ------------------------------------------------------
  { utterance: 'add some bread please', intent: 'ADD_ITEM', productId: 'bread' },
  { utterance: 'I need to pick up eggs', intent: 'ADD_ITEM', productId: 'eggs' },
  { utterance: 'put tomatoes on my list', intent: 'ADD_ITEM', productId: 'tomato' },
  { utterance: 'we are out of coffee', intent: 'ADD_ITEM', productId: 'coffee' },
  { utterance: 'running low on rice', intent: 'ADD_ITEM', productId: 'rice' },
  { utterance: 'grab a dozen eggs', intent: 'ADD_ITEM', productId: 'eggs', quantity: 1, unit: 'dozen' },
  { utterance: 'include chicken in the list', intent: 'ADD_ITEM', productId: 'chicken' },
  { utterance: 'bananas', intent: 'ADD_ITEM', productId: 'banana' },

  // --- Quantities and units -------------------------------------------------
  { utterance: 'add three kg of potatoes', intent: 'ADD_ITEM', productId: 'potato', quantity: 3, unit: 'kg' },
  { utterance: 'buy two litres of milk', intent: 'ADD_ITEM', productId: 'milk', quantity: 2, unit: 'litre' },
  { utterance: 'add 6 cans of cola', intent: 'ADD_ITEM', productId: 'cola', quantity: 6, unit: 'can' },
  { utterance: 'i need a loaf of bread', intent: 'ADD_ITEM', productId: 'bread', quantity: 1, unit: 'loaf' },
  { utterance: 'add half a kg of cheese', intent: 'ADD_ITEM', productId: 'cheese', quantity: 0.5, unit: 'kg' },
  { utterance: 'add 2 packets of chips', intent: 'ADD_ITEM', productId: 'chips', quantity: 2, unit: 'pack' },

  // --- Remove ---------------------------------------------------------------
  { utterance: 'delete the bread', intent: 'REMOVE_ITEM', productId: 'bread' },
  { utterance: 'take eggs off my list', intent: 'REMOVE_ITEM', productId: 'eggs' },
  { utterance: 'get rid of the chocolate', intent: 'REMOVE_ITEM', productId: 'chocolate' },
  { utterance: 'i do not need sugar', intent: 'REMOVE_ITEM', productId: 'sugar' },

  // --- Quantity updates -----------------------------------------------------
  { utterance: 'change milk to 3', intent: 'UPDATE_QUANTITY', productId: 'milk', quantity: 3 },
  { utterance: 'make it 4 apples', intent: 'UPDATE_QUANTITY', productId: 'apple', quantity: 4 },

  // --- Search and price filtering ------------------------------------------
  { utterance: 'find organic tomatoes', intent: 'SEARCH_ITEM', productId: 'tomato', attributes: ['organic'] },
  { utterance: 'search for almond milk', intent: 'SEARCH_ITEM', productId: 'almond-milk' },
  { utterance: 'show me shampoo under 10 dollars', intent: 'FILTER_PRICE', productId: 'shampoo', priceMax: 10 },
  { utterance: 'find chocolate between 2 and 6', intent: 'FILTER_PRICE', productId: 'chocolate', priceMin: 2, priceMax: 6 },
  { utterance: 'find cheese more than 4', intent: 'FILTER_PRICE', productId: 'cheese', priceMin: 4 },
  { utterance: 'look for Colgate toothpaste', intent: 'SEARCH_ITEM', productId: 'toothpaste', brand: 'Colgate' },

  // --- Bare intents ---------------------------------------------------------
  { utterance: 'clear my list', intent: 'CLEAR_LIST' },
  { utterance: 'start over', intent: 'CLEAR_LIST' },
  { utterance: 'read my list', intent: 'READ_LIST' },
  { utterance: 'what is on my list', intent: 'READ_LIST' },
  { utterance: 'undo', intent: 'UNDO' },
  { utterance: 'never mind', intent: 'UNDO' },
  { utterance: 'help', intent: 'HELP' },

  // --- Substitutes and bought ----------------------------------------------
  { utterance: 'what can i use instead of milk', intent: 'SUBSTITUTE', productId: 'milk' },
  { utterance: 'show me alternatives to butter', intent: 'SUBSTITUTE', productId: 'butter' },
  { utterance: 'i already bought the eggs', intent: 'MARK_BOUGHT', productId: 'eggs' },

  // --- Hindi ----------------------------------------------------------------
  { utterance: 'दूध जोड़ो', locale: 'hi', intent: 'ADD_ITEM', productId: 'milk' },
  { utterance: 'मुझे सेब चाहिए', locale: 'hi', intent: 'ADD_ITEM', productId: 'apple' },
  { utterance: 'दो लीटर दूध जोड़ो', locale: 'hi', intent: 'ADD_ITEM', productId: 'milk', quantity: 2, unit: 'litre' },
  { utterance: 'पांच केला जोड़ो', locale: 'hi', intent: 'ADD_ITEM', productId: 'banana', quantity: 5 },
  { utterance: 'दूध हटा दो', locale: 'hi', intent: 'REMOVE_ITEM', productId: 'milk' },
  { utterance: 'टमाटर निकालो', locale: 'hi', intent: 'REMOVE_ITEM', productId: 'tomato' },
  { utterance: 'चावल ढूंढो', locale: 'hi', intent: 'SEARCH_ITEM', productId: 'rice' },
  { utterance: 'लिस्ट पढ़ो', locale: 'hi', intent: 'READ_LIST' },
  { utterance: 'मदद', locale: 'hi', intent: 'HELP' },
  { utterance: 'chawal jodo', locale: 'hi', intent: 'ADD_ITEM', productId: 'rice' },
  { utterance: 'do kilo aloo chahiye', locale: 'hi', intent: 'ADD_ITEM', productId: 'potato', quantity: 2, unit: 'kg' },

  // --- Spanish --------------------------------------------------------------
  { utterance: 'agrega leche', locale: 'es', intent: 'ADD_ITEM', productId: 'milk' },
  { utterance: 'necesito manzanas', locale: 'es', intent: 'ADD_ITEM', productId: 'apple' },
  { utterance: 'compra tres botellas de agua', locale: 'es', intent: 'ADD_ITEM', productId: 'water', quantity: 3, unit: 'bottle' },
  { utterance: 'quita la leche de mi lista', locale: 'es', intent: 'REMOVE_ITEM', productId: 'milk' },
  { utterance: 'busca pan integral', locale: 'es', intent: 'SEARCH_ITEM', productId: 'wheat-bread' },
  { utterance: 'busca queso menos de 6', locale: 'es', intent: 'FILTER_PRICE', productId: 'cheese', priceMax: 6 },
  { utterance: 'lee mi lista', locale: 'es', intent: 'READ_LIST' },
  { utterance: 'ayuda', locale: 'es', intent: 'HELP' },
  { utterance: 'una docena de huevos', locale: 'es', intent: 'ADD_ITEM', productId: 'eggs', quantity: 1, unit: 'dozen' },
]

describe('parseCommand', () => {
  for (const c of CASES) {
    const locale = c.locale ?? 'en'
    it(`[${locale}] ${c.utterance}`, () => {
      const cmd = parseCommand(c.utterance, locale)

      expect(cmd.intent, `intent for "${c.utterance}"`).toBe(c.intent)

      if (c.productId !== undefined) {
        expect(cmd.slots.productId, `product for "${c.utterance}"`).toBe(c.productId)
      }
      if (c.quantity !== undefined) {
        expect(cmd.slots.quantity, `quantity for "${c.utterance}"`).toBe(c.quantity)
      }
      if (c.unit !== undefined) {
        expect(cmd.slots.unit, `unit for "${c.utterance}"`).toBe(c.unit)
      }
      if (c.brand !== undefined) {
        expect(cmd.slots.brand, `brand for "${c.utterance}"`).toBe(c.brand)
      }
      if (c.attributes !== undefined) {
        expect(cmd.slots.attributes, `attributes for "${c.utterance}"`).toEqual(
          expect.arrayContaining(c.attributes),
        )
      }
      if (c.priceMax !== undefined) {
        expect(cmd.slots.price?.max, `price max for "${c.utterance}"`).toBe(c.priceMax)
      }
      if (c.priceMin !== undefined) {
        expect(cmd.slots.price?.min, `price min for "${c.utterance}"`).toBe(c.priceMin)
      }

      if (c.intent !== 'UNKNOWN') {
        expect(cmd.confidence, `confidence for "${c.utterance}"`).toBeGreaterThan(0)
      }
    })
  }
})

describe('confidence gating', () => {
  it('is confident about a clean, well-formed command', () => {
    expect(parseCommand('add milk', 'en').confidence).toBeGreaterThanOrEqual(CONFIDENCE_THRESHOLD)
  })

  it('scales confidence by the recogniser score', () => {
    const clean = parseCommand('add milk', 'en', 1)
    const noisy = parseCommand('add milk', 'en', 0.4)
    expect(noisy.confidence).toBeLessThan(clean.confidence)
    expect(noisy.confidence).toBeLessThan(CONFIDENCE_THRESHOLD)
  })

  it('returns UNKNOWN for an empty utterance', () => {
    expect(parseCommand('', 'en').intent).toBe('UNKNOWN')
  })

  it('returns UNKNOWN for a verb with nothing to act on', () => {
    expect(parseCommand('add', 'en').intent).toBe('UNKNOWN')
  })

  it('keeps unrecognised items as free text rather than dropping them', () => {
    const cmd = parseCommand('add dragonfruit', 'en')
    expect(cmd.intent).toBe('ADD_ITEM')
    expect(cmd.slots.item).toBe('dragonfruit')
  })
})

describe('fuzzy matching repairs recogniser errors', () => {
  const misheard: Array<[string, string]> = [
    ['melk', 'milk'],
    ['bred', 'bread'],
    ['tooth paste', 'toothpaste'],
    ['bananna', 'banana'],
    ['tomatos', 'tomato'],
    ['yoghurt', 'yogurt'],
  ]

  for (const [heard, expected] of misheard) {
    it(`"${heard}" resolves to ${expected}`, () => {
      expect(bestMatch(heard, 'en')?.productId).toBe(expected)
    })
  }

  it('scores identical strings at 1', () => {
    expect(similarity('milk', 'milk')).toBe(1)
  })

  it('prefers the most specific alias', () => {
    expect(bestMatch('almond milk', 'en')?.productId).toBe('almond-milk')
  })
})

describe('parseUtterance splits multi-item requests', () => {
  it('splits an add list on conjunctions', () => {
    const commands = parseUtterance('add milk, eggs and bread', 'en')
    expect(commands).toHaveLength(3)
    expect(commands.map((c) => c.slots.productId)).toEqual(['milk', 'eggs', 'bread'])
    expect(commands.every((c) => c.intent === 'ADD_ITEM')).toBe(true)
  })

  it('carries quantities into each segment', () => {
    const commands = parseUtterance('add 2 apples and 3 bananas', 'en')
    expect(commands.map((c) => [c.slots.productId, c.slots.quantity])).toEqual([
      ['apple', 2],
      ['banana', 3],
    ])
  })

  it('does not split a search', () => {
    expect(parseUtterance('find bread and butter', 'en')).toHaveLength(1)
  })

  it('leaves a single item untouched', () => {
    const commands = parseUtterance('add milk', 'en')
    expect(commands).toHaveLength(1)
    expect(commands[0].slots.productId).toBe('milk')
  })
})
