import { QUICK_START } from '../data/examples'
import type { LocaleCode } from '../types'

interface Props {
  locale: LocaleCode
  supported: boolean
  onTry: (phrase: string) => void
}

/**
 * The empty list is the first screen a new user sees, so it carries the
 * onboarding: four tappable phrases that demonstrate the parser's range and
 * work without a microphone. A reviewer opening the deployed URL can exercise
 * the whole pipeline before reading any documentation.
 */
export function EmptyState({ locale, supported, onTry }: Props) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 px-5 py-8 text-center dark:border-slate-700 dark:bg-slate-900/40">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-2xl dark:bg-brand-700/25">
        <span aria-hidden>🛒</span>
      </div>

      <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
        Your list is empty
      </h2>
      <p className="mx-auto mt-1 max-w-xs text-sm text-slate-500 dark:text-slate-400">
        {supported
          ? 'Tap the microphone and say what you need, or try one of these:'
          : 'Voice input is unavailable in this browser. Try one of these instead:'}
      </p>

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {QUICK_START[locale].map((phrase) => (
          <button
            key={phrase}
            type="button"
            onClick={() => onTry(phrase)}
            className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-sm text-slate-700 shadow-xs transition hover:-translate-y-px hover:border-brand-400 hover:text-brand-800 hover:shadow-card focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-brand-500 dark:hover:text-brand-200"
          >
            “{phrase}”
          </button>
        ))}
      </div>
    </div>
  )
}
