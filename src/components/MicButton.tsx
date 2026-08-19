import type { RecognitionStatus } from '../types'

interface Props {
  status: RecognitionStatus
  supported: boolean
  listening: boolean
  onToggle: () => void
}

const LABELS: Record<RecognitionStatus, string> = {
  idle: 'Tap to speak',
  listening: 'Listening…',
  processing: 'Working…',
  error: 'Microphone unavailable',
}

export function MicButton({ status, supported, listening, onToggle }: Props) {
  const disabled = !supported

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative flex h-20 w-20 items-center justify-center">
        {listening && (
          <span
            aria-hidden
            className="animate-halo absolute inset-0 rounded-full bg-brand-500"
          />
        )}
        <button
          type="button"
          onClick={onToggle}
          disabled={disabled}
          aria-label={listening ? 'Stop listening' : 'Start listening'}
          aria-pressed={listening}
          className={[
            'relative flex h-20 w-20 items-center justify-center rounded-full',
            'transition-transform duration-150 active:scale-95',
            'focus-visible:ring-4 focus-visible:ring-brand-300 focus-visible:outline-none',
            disabled
              ? 'cursor-not-allowed bg-slate-300 text-slate-500 dark:bg-slate-700 dark:text-slate-500'
              : listening
                ? 'bg-brand-600 text-white shadow-lg shadow-brand-600/30'
                : 'bg-slate-900 text-white shadow-lg dark:bg-brand-600',
          ].join(' ')}
        >
          {status === 'processing' ? (
            <svg className="h-8 w-8 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden>
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5" opacity="0.25" />
              <path
                d="M21 12a9 9 0 0 0-9-9"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg className="h-8 w-8" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M12 15a3.5 3.5 0 0 0 3.5-3.5v-5a3.5 3.5 0 1 0-7 0v5A3.5 3.5 0 0 0 12 15Z" />
              <path d="M18.5 11.5a.9.9 0 0 0-1.8 0 4.7 4.7 0 0 1-9.4 0 .9.9 0 1 0-1.8 0 6.5 6.5 0 0 0 5.6 6.4V20H9.4a.9.9 0 1 0 0 1.8h5.2a.9.9 0 0 0 0-1.8h-1.7v-2.1a6.5 6.5 0 0 0 5.6-6.4Z" />
            </svg>
          )}
        </button>
      </div>

      <p
        className="text-sm font-medium text-slate-600 dark:text-slate-400"
        aria-live="polite"
      >
        {disabled ? 'Voice not supported — type below' : LABELS[status]}
      </p>
    </div>
  )
}
