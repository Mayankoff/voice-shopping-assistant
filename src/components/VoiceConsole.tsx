import type { ReactNode } from 'react'
import type { RecognitionStatus } from '../types'
import { MicButton } from './MicButton'
import { TextFallbackInput } from './TextFallbackInput'

interface Props {
  status: RecognitionStatus
  supported: boolean
  listening: boolean
  interim: string
  onToggle: () => void
  onSubmitText: (text: string) => void
  handsFree: boolean
  onHandsFree: (on: boolean) => void
  speakReplies: boolean
  onSpeakReplies: (on: boolean) => void
  /** Confirm bar or command chip — whichever the parse produced. */
  feedback: ReactNode
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <label className="flex cursor-pointer items-center gap-1.5 text-xs text-slate-600 select-none dark:text-slate-400">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-3.5 w-3.5 rounded accent-brand-600"
      />
      {label}
    </label>
  )
}

/**
 * One instance, two layouts.
 *
 * On a phone this is a fixed dock pinned above the home indicator, so the mic
 * sits under the thumb and the text fallback sits beside it; from `lg` up it
 * becomes a static sidebar card with the mic as the hero and the input beneath.
 * Both come from the same element order plus `order-*` overrides, so the
 * recogniser and the text field are never mounted twice — only the stateless
 * toggle pair is duplicated, to keep the dock short on small screens.
 */
export function VoiceConsole({
  status,
  supported,
  listening,
  interim,
  onToggle,
  onSubmitText,
  handsFree,
  onHandsFree,
  speakReplies,
  onSpeakReplies,
  feedback,
}: Props) {
  const toggles = (
    <>
      <Toggle label="Hands-free" checked={handsFree} onChange={onHandsFree} />
      <Toggle label="Speak replies" checked={speakReplies} onChange={onSpeakReplies} />
    </>
  )

  return (
    <section
      aria-label="Voice input"
      className={[
        'fixed inset-x-0 bottom-0 z-40 flex flex-col gap-2 border-t border-slate-200',
        'bg-white/95 px-4 pt-3 pb-2 backdrop-blur-md pb-safe',
        'dark:border-slate-800 dark:bg-slate-900/95',
        'lg:static lg:gap-3 lg:rounded-2xl lg:border lg:p-4 lg:shadow-card lg:backdrop-blur-none',
      ].join(' ')}
    >
      {feedback && <div className="order-1 lg:order-3">{feedback}</div>}

      {/* Live region: the interim transcript is the proof the mic is working. */}
      <p
        aria-live="polite"
        className="order-2 min-h-5 truncate text-center text-sm text-slate-500 italic lg:order-2 lg:min-h-6 lg:whitespace-normal dark:text-slate-400"
      >
        {interim || (listening ? 'Go ahead…' : '')}
      </p>

      <div className="order-3 flex items-center gap-3 lg:order-1 lg:flex-col lg:gap-3">
        <MicButton
          status={status}
          supported={supported}
          listening={listening}
          onToggle={onToggle}
        />

        <div className="hidden lg:flex lg:items-center lg:gap-4">{toggles}</div>

        <div className="min-w-0 flex-1 lg:w-full lg:flex-none">
          <TextFallbackInput onSubmit={onSubmitText} emphasised={!supported} />
        </div>
      </div>

      <div className="order-4 flex items-center justify-center gap-4 lg:hidden">{toggles}</div>
    </section>
  )
}
