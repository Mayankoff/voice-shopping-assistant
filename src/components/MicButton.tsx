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

function MicIcon() {
  return (
    <svg className="h-6 w-6 lg:h-8 lg:w-8" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 15a3.5 3.5 0 0 0 3.5-3.5v-5a3.5 3.5 0 1 0-7 0v5A3.5 3.5 0 0 0 12 15Z" />
      <path d="M18.5 11.5a.9.9 0 0 0-1.8 0 4.7 4.7 0 0 1-9.4 0 .9.9 0 1 0-1.8 0 6.5 6.5 0 0 0 5.6 6.4V20H9.4a.9.9 0 1 0 0 1.8h5.2a.9.9 0 0 0 0-1.8h-1.7v-2.1a6.5 6.5 0 0 0 5.6-6.4Z" />
    </svg>
  )
}

function SpinnerIcon() {
  return (
    <svg
      className="h-6 w-6 animate-spin lg:h-8 lg:w-8"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5" opacity="0.25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

/** Four bars that march while the recogniser is open. Reads as "live" at a glance. */
function Waveform() {
  return (
    <span className="animate-wave flex h-4 items-center gap-[3px] lg:h-5" aria-hidden>
      <span className="h-full w-[3px] rounded-full bg-current" />
      <span className="h-full w-[3px] rounded-full bg-current" />
      <span className="h-full w-[3px] rounded-full bg-current" />
      <span className="h-full w-[3px] rounded-full bg-current" />
    </span>
  )
}

/**
 * Sized responsively rather than by prop: it is the hero control in the desktop
 * panel and a compact dock button on a phone, but there is only ever one
 * instance, so the two layouts share its state.
 */
export function MicButton({ status, supported, listening, onToggle }: Props) {
  const disabled = !supported

  return (
    <div className="flex shrink-0 flex-col items-center gap-2">
      <div className="relative flex h-14 w-14 items-center justify-center lg:h-20 lg:w-20">
        {listening && (
          <>
            <span aria-hidden className="animate-halo absolute inset-0 rounded-full bg-brand-500" />
            <span
              aria-hidden
              className="animate-halo-delayed absolute inset-0 rounded-full bg-brand-400"
            />
          </>
        )}

        <button
          type="button"
          onClick={onToggle}
          disabled={disabled}
          aria-label={listening ? 'Stop listening' : 'Start listening'}
          aria-pressed={listening}
          className={[
            'relative flex h-14 w-14 items-center justify-center rounded-full lg:h-20 lg:w-20',
            'transition-all duration-200 active:scale-95',
            'focus-visible:ring-4 focus-visible:ring-brand-400/60 focus-visible:outline-none',
            disabled
              ? 'cursor-not-allowed bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-600'
              : listening
                ? 'bg-gradient-to-b from-brand-500 to-brand-700 text-white shadow-lift ring-4 ring-brand-500/20'
                : 'bg-gradient-to-b from-slate-800 to-slate-950 text-white shadow-lift hover:from-slate-700 hover:to-slate-900 dark:from-brand-500 dark:to-brand-700 dark:hover:from-brand-400 dark:hover:to-brand-600',
          ].join(' ')}
        >
          {status === 'processing' ? <SpinnerIcon /> : listening ? <Waveform /> : <MicIcon />}
        </button>
      </div>

      {/* On a phone the dock is tight and the transcript line already reports
          state, so the label only earns its space when voice is unavailable. */}
      <p
        className={[
          'text-center text-sm font-medium transition-colors',
          disabled ? 'block text-amber-700 dark:text-amber-400' : 'hidden lg:block',
          listening ? 'text-brand-700 dark:text-brand-300' : 'text-slate-500 dark:text-slate-400',
        ].join(' ')}
        aria-live="polite"
      >
        {disabled ? 'Voice not supported' : LABELS[status]}
      </p>
    </div>
  )
}
