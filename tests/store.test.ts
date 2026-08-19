import { beforeEach, describe, expect, it } from 'vitest'
import { parseCommand, parseUtterance } from '../src/nlp/parser'
import { useShoppingStore } from '../src/store/useShoppingStore'
import type { LocaleCode } from '../src/types'

const store = () => useShoppingStore.getState()

/** Drives the full path a spoken phrase takes: parse, then apply. */
function say(utterance: string, locale: LocaleCode = 'en') {
  const outcomes = parseUtterance(utterance, locale).map((c) => store().applyCommand(c))
  return outcomes[outcomes.length - 1]
}

beforeEach(() => {
  useShoppingStore.setState({
    items: [],
    history: [],
    dismissedSuggestions: [],
    locale: 'en',
    searchResults: [],
    searchLabel: '',
    substitutes: [],
    undoStack: [],
  })
})

describe('adding items end to end', () => {
  it('adds a spoken item with its quantity and unit', () => {
    const outcome = say('add 2 litres of milk')
    expect(outcome.ok).toBe(true)

    const [item] = store().items
    expect(item.name).toBe('Whole Milk')
    expect(item.quantity).toBe(2)
    expect(item.unit).toBe('litre')
    expect(item.category).toBe('Dairy')
  })

  it('categorizes automatically from the catalog', () => {
    say('add apples')
    say('add toothpaste')
    expect(store().items.map((i) => i.category)).toEqual(['Produce', 'Personal Care'])
  })

  it('bumps the quantity instead of duplicating a row', () => {
    say('add milk')
    say('add 2 milk')
    expect(store().items).toHaveLength(1)
    expect(store().items[0].quantity).toBe(3)
  })

  it('keeps an item the catalog does not know as free text', () => {
    say('add dragonfruit')
    const [item] = store().items
    expect(item.productId).toBeNull()
    expect(item.name).toBe('Dragonfruit')
    // No catalog entry, but the keyword fallback still shelves it sensibly.
    expect(item.category).toBe('Produce')
  })

  it('falls back to Other when even the keywords miss', () => {
    say('add widgets')
    const [item] = store().items
    expect(item.productId).toBeNull()
    expect(item.category).toBe('Other')
  })

  it('adds several items from one utterance', () => {
    say('add milk, eggs and bread')
    expect(store().items.map((i) => i.name)).toEqual(['Whole Milk', 'Eggs', 'White Bread'])
  })
})

describe('removing and updating', () => {
  it('removes an item by name', () => {
    say('add milk')
    say('remove milk from my list')
    expect(store().items).toHaveLength(0)
  })

  it('reports when the item was never on the list', () => {
    const outcome = say('remove milk')
    expect(outcome.ok).toBe(false)
    expect(outcome.message).toContain('not on your list')
  })

  it('changes a quantity', () => {
    say('add milk')
    say('change milk to 4')
    expect(store().items[0].quantity).toBe(4)
  })

  it('drops the item when the quantity reaches zero', () => {
    say('add milk')
    say('change milk to 0')
    expect(store().items).toHaveLength(0)
  })

  it('marks an item bought and records it in history', () => {
    say('add eggs')
    say('i already bought the eggs')
    expect(store().items[0].purchased).toBe(true)
    expect(store().history.map((h) => h.productId)).toContain('eggs')
  })

  it('clears the whole list', () => {
    say('add milk and bread')
    say('clear my list')
    expect(store().items).toHaveLength(0)
  })
})

describe('undo', () => {
  it('restores the list after a removal', () => {
    say('add milk')
    say('remove milk')
    expect(store().items).toHaveLength(0)

    say('undo')
    expect(store().items.map((i) => i.name)).toEqual(['Whole Milk'])
  })

  it('restores the list after a clear', () => {
    say('add milk and bread')
    say('clear my list')
    say('undo')
    expect(store().items).toHaveLength(2)
  })

  it('reports when there is nothing to undo', () => {
    expect(say('undo').ok).toBe(false)
  })
})

describe('search and substitutes', () => {
  it('puts price-filtered results into the store', () => {
    const outcome = say('find toothpaste under $5')
    expect(outcome.ok).toBe(true)
    expect(store().searchResults.length).toBeGreaterThan(0)
    expect(store().searchResults.every((r) => r.product.avgPrice <= 5)).toBe(true)
    expect(store().searchLabel).toContain('under $5')
  })

  it('reports an empty search honestly', () => {
    const outcome = say('find salmon under 2')
    expect(outcome.ok).toBe(false)
    expect(store().searchResults).toHaveLength(0)
  })

  it('offers the substitutes named in the brief', () => {
    say('what can i use instead of milk')
    expect(store().substitutes.map((s) => s.name)).toContain('Almond Milk')
  })
})

describe('reading the list back', () => {
  it('speaks the pending items', () => {
    say('add 2 milk')
    say('add bread')
    const outcome = say('what is on my list')
    expect(outcome.message).toContain('2 Whole Milk')
    expect(outcome.message).toContain('White Bread')
  })

  it('says so when the list is empty', () => {
    expect(say('read my list').message).toContain('empty')
  })
})

describe('multilingual commands reach the same state', () => {
  it('adds in Hindi', () => {
    useShoppingStore.setState({ locale: 'hi' })
    say('दो किलो आलू जोड़ो', 'hi')

    const [item] = store().items
    expect(item.name).toBe('Potatoes')
    expect(item.quantity).toBe(2)
    expect(item.unit).toBe('kg')
    expect(item.category).toBe('Produce')
  })

  it('removes in Hindi what was added in English', () => {
    say('add milk')
    useShoppingStore.setState({ locale: 'hi' })
    say('दूध हटा दो', 'hi')
    expect(store().items).toHaveLength(0)
  })

  it('adds in Spanish', () => {
    useShoppingStore.setState({ locale: 'es' })
    say('compra tres botellas de agua', 'es')

    const [item] = store().items
    expect(item.name).toBe('Bottled Water')
    expect(item.quantity).toBe(3)
    expect(item.unit).toBe('bottle')
  })
})

describe('unparseable input', () => {
  it('does not touch the list', () => {
    const outcome = store().applyCommand(parseCommand('', 'en'))
    expect(outcome.ok).toBe(false)
    expect(store().items).toHaveLength(0)
  })
})
