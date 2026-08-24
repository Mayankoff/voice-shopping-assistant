import { useState, type FormEvent } from 'react'

interface Props {
  onSubmit: (text: string) => void
  /** Shown when voice is unavailable, to explain why this is the main input. */
  emphasised: boolean
}

/**
 * The same parser, reached by keyboard.
 *
 * This is not a nicety: Firefox ships no SpeechRecognition at all, and a denied
 * microphone permission is unrecoverable without a page reload. Without a typed
 * path the app would be a dead button for those users.
 */
export function TextFallbackInput({ onSubmit, emphasised }: Props) {
  const [value, setValue] = useState('')

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const text = value.trim()
    if (!text) return
    onSubmit(text)
    setValue('')
  }

  return (
    <form onSubmit={submit} className="flex gap-2">
      <label htmlFor="command-input" className="sr-only">
        Type a command
      </label>
      <input
        id="command-input"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        autoFocus={emphasised}
        placeholder={emphasised ? 'Type a command, e.g. add 2 litres of milk' : 'Or type a command…'}
        className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 transition placeholder:text-slate-400 focus:border-brand-500 focus:bg-white focus:ring-2 focus:ring-brand-300/60 focus:outline-none dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:focus:bg-slate-900"
      />
      <button
        type="submit"
        className="shrink-0 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:opacity-40 sm:px-4 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
        disabled={!value.trim()}
      >
        Send
      </button>
    </form>
  )
}
