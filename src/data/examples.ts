import type { LocaleCode } from '../types'

export interface ExampleGroup {
  group: string
  phrases: string[]
}

/** Shared by the help sheet and the empty state so the two never drift. */
export const EXAMPLES: Record<LocaleCode, ExampleGroup[]> = {
  en: [
    {
      group: 'Add',
      phrases: ['add milk', 'I need 2 litres of milk', 'buy 5 oranges', 'we are out of coffee'],
    },
    {
      group: 'Remove & update',
      phrases: ['remove milk from my list', 'change eggs to 3', 'I already bought bread'],
    },
    {
      group: 'Search',
      phrases: ['find organic apples', 'toothpaste under $5', 'find chocolate between 2 and 6'],
    },
    {
      group: 'Other',
      phrases: ['what is on my list', 'alternatives to milk', 'clear my list', 'undo'],
    },
  ],
  hi: [
    { group: 'जोड़ें', phrases: ['दूध जोड़ो', 'मुझे सेब चाहिए', 'दो लीटर दूध जोड़ो'] },
    { group: 'हटाएँ', phrases: ['दूध हटा दो', 'टमाटर निकालो'] },
    { group: 'खोजें', phrases: ['चावल ढूंढो', 'लिस्ट पढ़ो'] },
  ],
  es: [
    {
      group: 'Añadir',
      phrases: ['agrega leche', 'necesito manzanas', 'compra tres botellas de agua'],
    },
    { group: 'Quitar', phrases: ['quita la leche de mi lista'] },
    { group: 'Buscar', phrases: ['busca pan integral', 'busca queso menos de 6', 'lee mi lista'] },
  ],
}

/**
 * The four phrases shown on an empty list. Chosen to demonstrate the range of
 * the parser in one screen — a plain add, a quantity with a unit, a search with
 * a price filter, and a removal — because this is the first thing a new user
 * sees and it has to teach the grammar without a manual.
 */
export const QUICK_START: Record<LocaleCode, string[]> = {
  en: ['add milk and eggs', 'buy 2 litres of orange juice', 'find toothpaste under $5', 'I need organic apples'],
  hi: ['दूध जोड़ो', 'दो लीटर दूध जोड़ो', 'चावल ढूंढो', 'मुझे सेब चाहिए'],
  es: ['agrega leche', 'compra tres botellas de agua', 'busca pan integral', 'necesito manzanas'],
}
