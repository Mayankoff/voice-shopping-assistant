import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import { CATALOG_BY_ID, getProduct } from '../data/catalog'
import { buildSeedHistory } from '../data/seedHistory'
import { categorize } from '../services/categorize'
import { searchCatalog, type SearchResult } from '../services/search'
import { substitutesFor } from '../services/suggestions'
import type {
  Command,
  LocaleCode,
  PurchaseRecord,
  ShoppingItem,
  Suggestion,
} from '../types'

const MAX_UNDO = 10

export type OutcomeKind =
  | 'added'
  | 'removed'
  | 'updated'
  | 'bought'
  | 'cleared'
  | 'search'
  | 'substitutes'
  | 'read'
  | 'help'
  | 'undo'
  | 'error'

export interface CommandOutcome {
  kind: OutcomeKind
  /** Shown as a toast and spoken when voice responses are on. */
  message: string
  ok: boolean
}

/**
 * localStorage throws in private-mode Safari and when a quota is exhausted.
 * Falling back to an in-memory map keeps the app fully usable; only durability
 * is lost, and the UI warns about that.
 */
let persistenceAvailable = true

function createSafeStorage(): StateStorage {
  const memory = new Map<string, string>()

  const probe = () => {
    try {
      const key = '__probe__'
      window.localStorage.setItem(key, '1')
      window.localStorage.removeItem(key)
      return true
    } catch {
      return false
    }
  }

  persistenceAvailable = typeof window !== 'undefined' && probe()

  return {
    getItem: (name) => {
      if (persistenceAvailable) {
        try {
          return window.localStorage.getItem(name)
        } catch {
          persistenceAvailable = false
        }
      }
      return memory.get(name) ?? null
    },
    setItem: (name, value) => {
      if (persistenceAvailable) {
        try {
          window.localStorage.setItem(name, value)
          return
        } catch {
          persistenceAvailable = false
        }
      }
      memory.set(name, value)
    },
    removeItem: (name) => {
      if (persistenceAvailable) {
        try {
          window.localStorage.removeItem(name)
          return
        } catch {
          persistenceAvailable = false
        }
      }
      memory.delete(name)
    },
  }
}

export function isPersistenceAvailable(): boolean {
  return persistenceAvailable
}

interface ShoppingState {
  items: ShoppingItem[]
  history: PurchaseRecord[]
  dismissedSuggestions: string[]
  locale: LocaleCode
  speakResponses: boolean
  searchResults: SearchResult[]
  searchLabel: string
  substitutes: Suggestion[]
  undoStack: ShoppingItem[][]

  addItem: (input: {
    productId?: string | null
    name: string
    quantity?: number
    unit?: string
    brand?: string
    attributes?: string[]
  }) => ShoppingItem
  removeItem: (id: string) => void
  setQuantity: (id: string, quantity: number) => void
  togglePurchased: (id: string) => void
  clearList: () => void
  undo: () => boolean
  dismissSuggestion: (id: string) => void
  setLocale: (locale: LocaleCode) => void
  setSpeakResponses: (on: boolean) => void
  clearSearch: () => void
  applyCommand: (command: Command) => CommandOutcome
}

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function titleCase(input: string): string {
  return input.replace(/\b\p{L}/gu, (c) => c.toUpperCase())
}

/** Finds the list entry a command refers to, by product id then by name. */
function findItem(items: ShoppingItem[], command: Command): ShoppingItem | undefined {
  const { productId, item } = command.slots
  if (productId) {
    const byProduct = items.find((i) => i.productId === productId)
    if (byProduct) return byProduct
  }
  if (item) {
    const needle = item.toLowerCase()
    return items.find(
      (i) => i.name.toLowerCase() === needle || i.name.toLowerCase().includes(needle),
    )
  }
  return undefined
}

export const useShoppingStore = create<ShoppingState>()(
  persist(
    (set, get) => ({
      items: [],
      history: buildSeedHistory(),
      dismissedSuggestions: [],
      locale: 'en',
      speakResponses: false,
      searchResults: [],
      searchLabel: '',
      substitutes: [],
      undoStack: [],

      addItem: ({ productId, name, quantity, unit, brand, attributes }) => {
        const product = getProduct(productId)
        const resolvedName = product?.name ?? titleCase(name)
        const existing = get().items.find((i) =>
          productId ? i.productId === productId : i.name.toLowerCase() === resolvedName.toLowerCase(),
        )

        // Saying the same thing twice should bump the count, not duplicate the row.
        if (existing) {
          const bumped = { ...existing, quantity: existing.quantity + (quantity ?? 1) }
          set((s) => ({
            undoStack: [...s.undoStack, s.items].slice(-MAX_UNDO),
            items: s.items.map((i) => (i.id === existing.id ? bumped : i)),
          }))
          return bumped
        }

        const item: ShoppingItem = {
          id: makeId(),
          productId: productId ?? null,
          name: resolvedName,
          category: categorize(productId, resolvedName),
          quantity: quantity ?? 1,
          unit: unit ?? product?.defaultUnit ?? 'unit',
          brand: brand ?? undefined,
          attributes: attributes ?? [],
          purchased: false,
          addedAt: Date.now(),
        }

        set((s) => ({
          undoStack: [...s.undoStack, s.items].slice(-MAX_UNDO),
          items: [...s.items, item],
        }))
        return item
      },

      removeItem: (id) =>
        set((s) => ({
          undoStack: [...s.undoStack, s.items].slice(-MAX_UNDO),
          items: s.items.filter((i) => i.id !== id),
        })),

      setQuantity: (id, quantity) =>
        set((s) => ({
          undoStack: [...s.undoStack, s.items].slice(-MAX_UNDO),
          items:
            quantity <= 0
              ? s.items.filter((i) => i.id !== id)
              : s.items.map((i) => (i.id === id ? { ...i, quantity } : i)),
        })),

      togglePurchased: (id) => {
        const item = get().items.find((i) => i.id === id)
        if (!item) return
        const purchased = !item.purchased

        set((s) => ({
          undoStack: [...s.undoStack, s.items].slice(-MAX_UNDO),
          items: s.items.map((i) => (i.id === id ? { ...i, purchased } : i)),
          // Checking something off is the signal the replenishment engine learns from.
          history:
            purchased && item.productId
              ? [...s.history, { productId: item.productId, name: item.name, purchasedAt: Date.now() }]
              : s.history,
        }))
      },

      clearList: () =>
        set((s) => ({ undoStack: [...s.undoStack, s.items].slice(-MAX_UNDO), items: [] })),

      undo: () => {
        const { undoStack } = get()
        if (undoStack.length === 0) return false
        set({ items: undoStack[undoStack.length - 1], undoStack: undoStack.slice(0, -1) })
        return true
      },

      dismissSuggestion: (id) =>
        set((s) => ({ dismissedSuggestions: [...s.dismissedSuggestions, id] })),

      setLocale: (locale) => set({ locale }),
      setSpeakResponses: (speakResponses) => set({ speakResponses }),
      clearSearch: () => set({ searchResults: [], searchLabel: '', substitutes: [] }),

      applyCommand: (command) => {
        const { slots, intent } = command
        const state = get()

        switch (intent) {
          case 'ADD_ITEM': {
            if (!slots.item && !slots.productId) {
              return { kind: 'error', ok: false, message: 'I did not catch what to add.' }
            }
            const added = state.addItem({
              productId: slots.productId,
              name: slots.item ?? '',
              quantity: slots.quantity,
              unit: slots.unit,
              brand: slots.brand,
              attributes: slots.attributes,
            })
            return {
              kind: 'added',
              ok: true,
              message: `Added ${added.quantity} ${added.name}`,
            }
          }

          case 'REMOVE_ITEM': {
            const target = findItem(state.items, command)
            if (!target) {
              return {
                kind: 'error',
                ok: false,
                message: `${titleCase(slots.item ?? 'That')} is not on your list.`,
              }
            }
            state.removeItem(target.id)
            return { kind: 'removed', ok: true, message: `Removed ${target.name}` }
          }

          case 'UPDATE_QUANTITY': {
            const target = findItem(state.items, command)
            if (!target) {
              return {
                kind: 'error',
                ok: false,
                message: `${titleCase(slots.item ?? 'That')} is not on your list.`,
              }
            }
            if (slots.quantity === undefined) {
              return { kind: 'error', ok: false, message: 'What quantity should I set?' }
            }
            state.setQuantity(target.id, slots.quantity)
            return {
              kind: 'updated',
              ok: true,
              message: `${target.name} set to ${slots.quantity}`,
            }
          }

          case 'MARK_BOUGHT': {
            const target = findItem(state.items, command)
            if (!target) {
              return {
                kind: 'error',
                ok: false,
                message: `${titleCase(slots.item ?? 'That')} is not on your list.`,
              }
            }
            if (!target.purchased) state.togglePurchased(target.id)
            return { kind: 'bought', ok: true, message: `Marked ${target.name} as bought` }
          }

          case 'CLEAR_LIST': {
            const count = state.items.length
            state.clearList()
            return {
              kind: 'cleared',
              ok: true,
              message: count ? `Cleared ${count} items` : 'Your list is already empty',
            }
          }

          case 'SEARCH_ITEM':
          case 'FILTER_PRICE': {
            const results = searchCatalog(
              {
                query: slots.item ?? '',
                price: slots.price,
                brand: slots.brand,
                attributes: slots.attributes,
              },
              state.locale,
            )
            const label = [
              slots.item,
              slots.attributes.join(' '),
              slots.brand,
              slots.price?.max !== undefined ? `under $${slots.price.max}` : '',
              slots.price?.min !== undefined && slots.price?.max === undefined
                ? `over $${slots.price.min}`
                : '',
            ]
              .filter(Boolean)
              .join(' · ')

            set({ searchResults: results, searchLabel: label, substitutes: [] })
            return {
              kind: 'search',
              ok: results.length > 0,
              message: results.length
                ? `Found ${results.length} ${results.length === 1 ? 'match' : 'matches'}`
                : 'No matches for that search',
            }
          }

          case 'SUBSTITUTE': {
            if (!slots.productId) {
              return { kind: 'error', ok: false, message: 'I do not know that item.' }
            }
            const subs = substitutesFor(slots.productId)
            set({ substitutes: subs, searchResults: [], searchLabel: '' })
            const product = CATALOG_BY_ID[slots.productId]
            return {
              kind: 'substitutes',
              ok: subs.length > 0,
              message: subs.length
                ? `${subs.length} alternatives to ${product?.name ?? 'that'}`
                : `No alternatives listed for ${product?.name ?? 'that'}`,
            }
          }

          case 'READ_LIST': {
            const pending = state.items.filter((i) => !i.purchased)
            if (pending.length === 0) {
              return { kind: 'read', ok: true, message: 'Your list is empty' }
            }
            const spoken = pending
              .map((i) => (i.quantity > 1 ? `${i.quantity} ${i.name}` : i.name))
              .join(', ')
            return { kind: 'read', ok: true, message: `You have ${spoken}` }
          }

          case 'UNDO': {
            const undone = state.undo()
            return {
              kind: 'undo',
              ok: undone,
              message: undone ? 'Undone' : 'Nothing to undo',
            }
          }

          case 'HELP':
            return { kind: 'help', ok: true, message: 'Here is what you can say' }

          default:
            return {
              kind: 'error',
              ok: false,
              message: `I did not understand "${command.transcript}"`,
            }
        }
      },
    }),
    {
      name: 'voice-shopping-v1',
      version: 1,
      storage: createJSONStorage(createSafeStorage),
      // Transient view state (search results, undo stack) is deliberately not persisted.
      partialize: (s) => ({
        items: s.items,
        history: s.history,
        dismissedSuggestions: s.dismissedSuggestions,
        locale: s.locale,
        speakResponses: s.speakResponses,
      }),
    },
  ),
)
