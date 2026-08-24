import { useMemo, useState } from 'react'
import { getProduct } from '../data/catalog'
import { CATEGORY_ORDER, type Category, type LocaleCode, type ShoppingItem } from '../types'
import { EmptyState } from './EmptyState'

interface Props {
  items: ShoppingItem[]
  locale: LocaleCode
  voiceSupported: boolean
  canUndo: boolean
  onToggle: (id: string) => void
  onRemove: (id: string) => void
  onQuantity: (id: string, quantity: number) => void
  onClear: () => void
  onUndo: () => void
  onTry: (phrase: string) => void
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
    <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60">
      <button
        type="button"
        onClick={() => onQuantity(item.id, item.quantity - 1)}
        aria-label={`Decrease ${item.name}`}
        className="flex h-7 w-7 items-center justify-center rounded-l-lg text-slate-500 transition hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-100"
      >
        −
      </button>
      <span className="min-w-13 px-1 text-center text-xs font-medium tabular-nums text-slate-700 dark:text-slate-200">
        {item.quantity}
        {showUnit ? ` ${item.unit}` : ''}
      </span>
      <button
        type="button"
        onClick={() => onQuantity(item.id, item.quantity + 1)}
        aria-label={`Increase ${item.name}`}
        className="flex h-7 w-7 items-center justify-center rounded-r-lg text-slate-500 transition hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-100"
      >
        +
      </button>
    </div>
  )
}

export function ShoppingList({
  items,
  locale,
  voiceSupported,
  canUndo,
  onToggle,
  onRemove,
  onQuantity,
  onClear,
  onUndo,
  onTry,
}: Props) {
  // Picked-up items are pulled out of the aisle groups entirely: once something
  // is in the trolley it is noise while walking the shop, so it collects in a
  // collapsed section at the bottom instead of sitting struck through in place.
  const [doneOpen, setDoneOpen] = useState(false)

  const { grouped, done } = useMemo(() => {
    const map = new Map<Category, ShoppingItem[]>()
    const done: ShoppingItem[] = []

    for (const item of items) {
      if (item.purchased) {
        done.push(item)
        continue
      }
      const bucket = map.get(item.category) ?? []
      bucket.push(item)
      map.set(item.category, bucket)
    }

    // Fixed store-aisle order rather than insertion order, so the list reads
    // the way the shop is walked.
    return {
      grouped: CATEGORY_ORDER.filter((c) => map.has(c)).map((category) => ({
        category,
        items: map.get(category)!,
      })),
      done,
    }
  }, [items])

  // Rough basket value from the catalog's average prices. Labelled as an
  // estimate because the catalog is static reference data, not live pricing.
  const estimate = useMemo(
    () =>
      items.reduce((total, item) => {
        const price = getProduct(item.productId)?.avgPrice
        return price ? total + price * item.quantity : total
      }, 0),
    [items],
  )

  if (items.length === 0) {
    return <EmptyState locale={locale} supported={voiceSupported} onTry={onTry} />
  }

  const purchased = items.filter((i) => i.purchased).length
  const progress = Math.round((purchased / items.length) * 100)

  return (
    <section aria-label="Shopping list" className="space-y-3">
      <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Your list</h2>
          <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {purchased} of {items.length} picked up
            {estimate > 0 && (
              <>
                {' · '}
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  ~${estimate.toFixed(2)}
                </span>
              </>
            )}
          </span>
        </div>

        <div
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Shopping progress"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-600 transition-[width] duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-3 flex gap-2">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Undo
          </button>
          <button
            type="button"
            onClick={onClear}
            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-red-900 dark:hover:bg-red-950/40 dark:hover:text-red-300"
          >
            Clear list
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {grouped.map(({ category, items: bucket }) => (
          <div key={category}>
            <h3 className="mb-1.5 flex items-center gap-1.5 px-1 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
              <span aria-hidden>{CATEGORY_ICONS[category]}</span>
              {category}
              <span className="ml-auto text-[11px] font-normal tabular-nums text-slate-400 dark:text-slate-600">
                {bucket.length}
              </span>
            </h3>

            <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
              {bucket.map((item) => (
                <li
                  key={item.id}
                  className="animate-rise group flex items-center gap-3 px-3 py-2.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40"
                >
                  <input
                    type="checkbox"
                    checked={item.purchased}
                    onChange={() => onToggle(item.id)}
                    aria-label={`Mark ${item.name} as bought`}
                    className="h-5 w-5 shrink-0 cursor-pointer rounded accent-brand-600"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                      {item.name}
                    </p>
                    {(item.brand || item.attributes.length > 0) && (
                      <p className="mt-0.5 flex flex-wrap gap-1">
                        {[item.brand, ...item.attributes].filter(Boolean).map((tag) => (
                          <span
                            key={tag}
                            className="rounded bg-slate-100 px-1.5 py-px text-[10px] font-medium tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                          >
                            {tag}
                          </span>
                        ))}
                      </p>
                    )}
                  </div>

                  <QuantityStepper item={item} onQuantity={onQuantity} />

                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="shrink-0 rounded-lg p-1.5 text-slate-300 transition hover:bg-red-50 hover:text-red-600 focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:outline-none sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 dark:text-slate-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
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

        {done.length > 0 && (
          <div>
            <button
              type="button"
              onClick={() => setDoneOpen((o) => !o)}
              aria-expanded={doneOpen}
              className="mb-1.5 flex w-full items-center gap-1.5 px-1 text-xs font-semibold tracking-wide text-slate-500 uppercase transition hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            >
              <span aria-hidden>✓</span>
              Picked up
              <span className="text-[11px] font-normal tabular-nums text-slate-400 dark:text-slate-600">
                {done.length}
              </span>
              <span className="ml-auto text-[11px] font-normal normal-case">
                {doneOpen ? 'Hide' : 'Show'}
              </span>
            </button>

            {doneOpen && (
              <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
                {done.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 px-3 py-2">
                    <input
                      type="checkbox"
                      checked
                      onChange={() => onToggle(item.id)}
                      aria-label={`Move ${item.name} back to the list`}
                      className="h-5 w-5 shrink-0 cursor-pointer rounded accent-brand-600"
                    />
                    <p className="min-w-0 flex-1 truncate text-sm text-slate-400 line-through dark:text-slate-600">
                      {item.name}
                    </p>
                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      aria-label={`Remove ${item.name}`}
                      className="shrink-0 rounded-lg p-1.5 text-slate-300 transition hover:bg-red-50 hover:text-red-600 dark:text-slate-600 dark:hover:bg-red-950/40 dark:hover:text-red-400"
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
            )}
          </div>
        )}
      </div>
    </section>
  )
}
