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
        className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-300 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      />
      <button
        type="submit"
        className="shrink-0 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-40 dark:bg-slate-100 dark:text-slate-900"
        disabled={!value.trim()}
      >
        Send
      </button>
    </form>
  )
}
