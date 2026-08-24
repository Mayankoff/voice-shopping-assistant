import { useState } from 'react'
import type { Suggestion, SuggestionKind } from '../types'

interface Props {
  suggestions: Suggestion[]
  onAdd: (suggestion: Suggestion) => void
  onDismiss: (id: string) => void
  /** Substitute rails answer a direct request, so they read as a result. */
  title?: string
  collapsible?: boolean
}

const KIND_STYLES: Record<SuggestionKind, string> = {
  replenishment: 'border-brand-300 bg-brand-50 dark:border-brand-700/60 dark:bg-brand-700/15',
  seasonal: 'border-amber-300 bg-amber-50 dark:border-amber-700/50 dark:bg-amber-950/30',
  substitute: 'border-sky-300 bg-sky-50 dark:border-sky-700/50 dark:bg-sky-950/30',
  complement: 'border-violet-300 bg-violet-50 dark:border-violet-700/50 dark:bg-violet-950/30',
}

const KIND_DOTS: Record<SuggestionKind, string> = {
  replenishment: 'bg-brand-500',
  seasonal: 'bg-amber-500',
  substitute: 'bg-sky-500',
  complement: 'bg-violet-500',
}

const KIND_LABELS: Record<SuggestionKind, string> = {
  replenishment: 'Running low',
  seasonal: 'In season',
  substitute: 'Alternative',
  complement: 'Goes well with',
}

export function SuggestionRail({
  suggestions,
  onAdd,
  onDismiss,
  title = 'Suggested for you',
  collapsible = false,
}: Props) {
  const [open, setOpen] = useState(true)

  if (suggestions.length === 0) return null

  // Which engines are represented — a quick read that the rail is not just
  // one kind repeated.
  const kinds = [...new Set(suggestions.map((s) => s.kind))]

  return (
    <section aria-label="Suggestions">
      <div className="mb-2 flex items-center gap-2 px-1">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h2>

        <span className="flex items-center gap-1" aria-hidden>
          {kinds.map((kind) => (
            <span
              key={kind}
              title={KIND_LABELS[kind]}
              className={`h-1.5 w-1.5 rounded-full ${KIND_DOTS[kind]}`}
            />
          ))}
        </span>

        <span className="text-xs tabular-nums text-slate-400 dark:text-slate-600">
          {suggestions.length}
        </span>

        {collapsible && (
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="ml-auto rounded-lg px-2 py-0.5 text-xs font-medium text-slate-500 transition hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            {open ? 'Hide' : 'Show'}
          </button>
        )}
      </div>

      {open && (
        /* One scrolling row on a phone, where vertical space is the scarce
           resource; a wrapping grid from `sm` up, where horizontal room is
           plentiful and a cut-off card just looks broken. */
        <ul className="scrollbar-slim -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3 2xl:grid-cols-4">
          {suggestions.map((suggestion) => (
            <li
              key={suggestion.id}
              className={`animate-rise flex w-40 shrink-0 flex-col rounded-2xl border p-2.5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift sm:w-auto ${KIND_STYLES[suggestion.kind]}`}
            >
              <div className="flex items-start justify-between gap-1">
                <span className="text-[10px] font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  {KIND_LABELS[suggestion.kind]}
                </span>
                <button
                  type="button"
                  onClick={() => onDismiss(suggestion.id)}
                  aria-label={`Dismiss ${suggestion.name}`}
                  className="-mt-0.5 -mr-0.5 rounded p-1 text-slate-400 transition hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <svg className="h-2.5 w-2.5" viewBox="0 0 24 24" fill="none" aria-hidden>
                    <path
                      d="M6 6l12 12M18 6L6 18"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </div>

              <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                {suggestion.name}
              </p>
              <p className="mt-0.5 line-clamp-2 grow text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                {suggestion.reason}
              </p>

              <button
                type="button"
                onClick={() => onAdd(suggestion)}
                className="mt-2 w-full rounded-lg bg-slate-900 py-1 text-xs font-medium text-white transition hover:bg-slate-700 focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:outline-none dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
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
