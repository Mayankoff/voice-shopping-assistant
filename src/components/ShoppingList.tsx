import { useMemo } from 'react'
import { CATEGORY_ORDER, type Category, type ShoppingItem } from '../types'

interface Props {
  items: ShoppingItem[]
  onToggle: (id: string) => void
  onRemove: (id: string) => void
  onQuantity: (id: string, quantity: number) => void
}

const CATEGORY_ICONS: Record<Category, string> = {
  Produce: '🥬',
  Dairy: '🥛',
  Bakery: '🍞',
  'Meat & Seafood': '🍗',
  Pantry: '🫙',
  Frozen: '🧊',
  Beverages: '🧃',
  Snacks: '🍫',
  Household: '🧻',
  'Personal Care': '🧴',
  Other: '📦',
}

function QuantityStepper({
  item,
  onQuantity,
}: {
  item: ShoppingItem
  onQuantity: (id: string, quantity: number) => void
}) {
  const showUnit = item.unit && item.unit !== 'unit'

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => onQuantity(item.id, item.quantity - 1)}
        aria-label={`Decrease ${item.name}`}
        className="h-7 w-7 rounded-md border border-slate-300 text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        −
      </button>
      <span className="min-w-14 text-center text-sm tabular-nums text-slate-700 dark:text-slate-300">
        {item.quantity}
        {showUnit ? ` ${item.unit}` : ''}
      </span>
      <button
        type="button"
        onClick={() => onQuantity(item.id, item.quantity + 1)}
        aria-label={`Increase ${item.name}`}
        className="h-7 w-7 rounded-md border border-slate-300 text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        +
      </button>
    </div>
  )
}

export function ShoppingList({ items, onToggle, onRemove, onQuantity }: Props) {
  const grouped = useMemo(() => {
    const map = new Map<Category, ShoppingItem[]>()
    for (const item of items) {
      const bucket = map.get(item.category) ?? []
      bucket.push(item)
      map.set(item.category, bucket)
    }
    // Fixed store-aisle order rather than insertion order, so the list reads
    // the way the shop is walked.
    return CATEGORY_ORDER.filter((c) => map.has(c)).map((category) => ({
      category,
      items: map.get(category)!,
    }))
  }, [items])

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Your list is empty. Try saying <span className="font-medium">“add milk and eggs”</span>.
        </p>
      </div>
    )
  }

  const remaining = items.filter((i) => !i.purchased).length

  return (
    <section aria-label="Shopping list">
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300">Your list</h2>
        <span className="text-xs text-slate-500 dark:text-slate-500">
          {remaining} of {items.length} left
        </span>
      </div>

      <div className="space-y-4">
        {grouped.map(({ category, items: bucket }) => (
          <div key={category}>
            <h3 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-500">
              <span aria-hidden>{CATEGORY_ICONS[category]}</span>
              {category}
            </h3>

            <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              {bucket.map((item) => (
                <li
                  key={item.id}
                  className="animate-rise flex items-center gap-3 px-3 py-2.5"
                >
                  <input
                    type="checkbox"
                    checked={item.purchased}
                    onChange={() => onToggle(item.id)}
                    aria-label={`Mark ${item.name} as bought`}
                    className="h-5 w-5 shrink-0 accent-brand-600"
                  />

                  <div className="min-w-0 flex-1">
                    <p
                      className={[
                        'truncate text-sm font-medium',
                        item.purchased
                          ? 'text-slate-400 line-through dark:text-slate-600'
                          : 'text-slate-800 dark:text-slate-100',
                      ].join(' ')}
                    >
                      {item.name}
                    </p>
                    {(item.brand || item.attributes.length > 0) && (
                      <p className="truncate text-xs text-slate-500 dark:text-slate-500">
                        {[item.brand, ...item.attributes].filter(Boolean).join(' · ')}
                      </p>
                    )}
                  </div>

                  <QuantityStepper item={item} onQuantity={onQuantity} />

                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="shrink-0 rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden>
                      <path
                        d="M6 6l12 12M18 6L6 18"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
