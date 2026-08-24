import type { Toast } from '../hooks/useVoiceCommands'
import { describeRecognitionError } from '../hooks/useSpeechRecognition'
import type { RecognitionErrorCode } from '../types'

export function ErrorBanner({
  code,
  onDismiss,
}: {
  code: RecognitionErrorCode
  onDismiss: () => void
}) {
  // A missing engine or a blocked microphone needs an explanation and a way
  // forward; a transient "I heard nothing" does not deserve the same weight.
  const severe = code === 'unsupported' || code === 'not-allowed' || code === 'audio-capture'

  return (
    <div
      role="status"
      className={[
        'animate-rise flex items-start gap-2 rounded-xl border px-3 py-2 text-sm',
        severe
          ? 'border-red-300 bg-red-50 text-red-800 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-200'
          : 'border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
      ].join(' ')}
    >
      <span className="flex-1">{describeRecognitionError(code)}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="shrink-0 rounded p-0.5 opacity-60 hover:opacity-100"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  )
}

export function PersistenceWarning() {
  return (
    <div
      role="status"
      className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200"
    >
      Storage is blocked in this browser, so your list will not survive a
      refresh. Everything else works normally.
    </div>
  )
}

export function ToastBar({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  // `bottom-44` clears the fixed voice dock on small screens; from `lg` the
  // dock is a static sidebar card and the toast can sit at the bottom edge.
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-44 z-50 flex justify-center px-4 lg:bottom-6"
    >
      <div
        className={[
          'animate-rise pointer-events-auto flex items-center gap-3 rounded-full px-4 py-2 text-sm shadow-lift',
          toast.ok
            ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
            : 'bg-red-600 text-white',
        ].join(' ')}
      >
        <span>{toast.message}</span>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="opacity-60 hover:opacity-100"
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  )
}
