import type { Suggestion, SuggestionKind } from '../types'

interface Props {
  suggestions: Suggestion[]
  onAdd: (suggestion: Suggestion) => void
  onDismiss: (id: string) => void
}

const KIND_STYLES: Record<SuggestionKind, string> = {
  replenishment: 'border-brand-300 bg-brand-50 dark:border-brand-700/60 dark:bg-brand-700/15',
  seasonal: 'border-amber-300 bg-amber-50 dark:border-amber-700/50 dark:bg-amber-950/30',
  substitute: 'border-sky-300 bg-sky-50 dark:border-sky-700/50 dark:bg-sky-950/30',
  complement: 'border-violet-300 bg-violet-50 dark:border-violet-700/50 dark:bg-violet-950/30',
}

const KIND_LABELS: Record<SuggestionKind, string> = {
  replenishment: 'Running low',
  seasonal: 'In season',
  substitute: 'Alternative',
  complement: 'Goes well with',
}

export function SuggestionRail({ suggestions, onAdd, onDismiss }: Props) {
  if (suggestions.length === 0) return null

  return (
    <section aria-label="Suggestions">
      <h2 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
        Suggested for you
      </h2>

      {/* Horizontal scroll keeps the rail one row tall on a phone. */}
      <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2">
        {suggestions.map((suggestion) => (
          <li
            key={suggestion.id}
            className={`animate-rise w-44 shrink-0 rounded-xl border p-3 ${KIND_STYLES[suggestion.kind]}`}
          >
            <div className="flex items-start justify-between gap-1">
              <span className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                {KIND_LABELS[suggestion.kind]}
              </span>
              <button
                type="button"
                onClick={() => onDismiss(suggestion.id)}
                aria-label={`Dismiss ${suggestion.name}`}
                className="-mt-1 -mr-1 rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>

            <p className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-100">
              {suggestion.name}
            </p>
            <p className="mt-0.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
              {suggestion.reason}
            </p>

            <button
              type="button"
              onClick={() => onAdd(suggestion)}
              className="mt-2 w-full rounded-lg bg-slate-900 py-1.5 text-xs font-medium text-white hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
            >
              Add to list
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
