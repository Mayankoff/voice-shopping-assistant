import type { SearchResult } from '../services/search'
import type { Product } from '../types'

interface Props {
  results: SearchResult[]
  label: string
  loading: boolean
  onAdd: (product: Product) => void
  onClose: () => void
}

function Skeleton() {
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {[0, 1, 2, 3].map((i) => (
        <li
          key={i}
          className="h-20 animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
        />
      ))}
    </ul>
  )
}

export function SearchResults({ results, label, loading, onAdd, onClose }: Props) {
  if (!loading && results.length === 0 && !label) return null

  return (
    <section
      aria-label="Search results"
      className="animate-rise rounded-2xl border border-slate-200 bg-white p-3.5 shadow-card dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
          Results {label && <span className="font-normal text-slate-500">· {label}</span>}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="shrink-0 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        >
          Close
        </button>
      </div>

      {loading ? (
        <Skeleton />
      ) : results.length === 0 ? (
        <p className="py-4 text-center text-sm text-slate-500 dark:text-slate-400">
          Nothing matched those filters. Try widening the price range.
        </p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {results.slice(0, 12).map(({ product }) => (
            <li
              key={product.id}
              className="animate-rise flex items-center gap-3 rounded-xl border border-slate-200 p-2.5 transition hover:border-brand-300 hover:bg-brand-50/40 dark:border-slate-800 dark:hover:border-brand-700 dark:hover:bg-brand-700/10"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                  {product.name}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    ${product.avgPrice.toFixed(2)}
                  </span>
                  {' · '}
                  {product.category}
                  {product.brands.length > 0 && ` · ${product.brands[0]}`}
                  {product.onSale && (
                    <span className="ml-1 rounded bg-amber-100 px-1 py-px text-[10px] font-semibold text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">
                      on sale
                    </span>
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onAdd(product)}
                className="shrink-0 rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-brand-700 focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:outline-none"
              >
                Add
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
