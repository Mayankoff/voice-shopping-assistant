import type { Command } from '../types'

interface Props {
  command: Command
  onConfirm: () => void
  onReject: () => void
  onResolveAs: (productId: string) => void
}

/**
 * The low-confidence path. Rather than guessing, the app names its best guess
 * and offers the runners-up as one-tap corrections.
 */
export function ConfirmBar({ command, onConfirm, onReject, onResolveAs }: Props) {
  const best = command.candidates[0]
  const alternatives = command.candidates.slice(1)

  return (
    <div
      className="animate-rise rounded-xl border border-amber-300 bg-amber-50 p-3 dark:border-amber-700/60 dark:bg-amber-950/40"
      role="alertdialog"
      aria-label="Confirm command"
    >
      <p className="text-sm text-slate-700 dark:text-slate-200">
        I heard <span className="font-semibold">“{command.transcript}”</span>
        {best ? (
          <>
            {' '}
            — did you mean <span className="font-semibold">{best.name}</span>?
          </>
        ) : (
          <> — should I use that as written?</>
        )}
      </p>

      <div className="mt-2.5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onConfirm}
          className="rounded-lg bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700 focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:outline-none"
        >
          Yes, do it
        </button>

        {alternatives.map((candidate) => (
          <button
            key={candidate.productId}
            type="button"
            onClick={() => onResolveAs(candidate.productId)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 hover:border-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
          >
            {candidate.name}
          </button>
        ))}

        <button
          type="button"
          onClick={onReject}
          className="rounded-lg px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-200/60 dark:text-slate-400 dark:hover:bg-slate-800"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
