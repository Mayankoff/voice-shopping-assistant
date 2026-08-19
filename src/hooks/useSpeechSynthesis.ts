import { useCallback, useEffect, useRef } from 'react'
import { LOCALE_TAGS, type LocaleCode } from '../types'

export const isSpeechSynthesisSupported = (): boolean =>
  typeof window !== 'undefined' && 'speechSynthesis' in window

/**
 * Spoken confirmations, so the app can be driven without looking at it.
 *
 * Voices load asynchronously in Chrome — `getVoices()` is empty on first call —
 * so the list is refreshed on the `voiceschanged` event and a missing voice
 * simply falls back to the browser default rather than failing silently.
 */
export function useSpeechSynthesis(locale: LocaleCode) {
  const voicesRef = useRef<SpeechSynthesisVoice[]>([])

  useEffect(() => {
    if (!isSpeechSynthesisSupported()) return

    const load = () => {
      voicesRef.current = window.speechSynthesis.getVoices()
    }
    load()
    window.speechSynthesis.addEventListener('voiceschanged', load)
    return () => window.speechSynthesis.removeEventListener('voiceschanged', load)
  }, [])

  const speak = useCallback(
    (text: string) => {
      if (!isSpeechSynthesisSupported() || !text.trim()) return

      // Cancel anything queued: stale confirmations are worse than none.
      window.speechSynthesis.cancel()

      const utterance = new SpeechSynthesisUtterance(text)
      const tag = LOCALE_TAGS[locale]
      utterance.lang = tag

      const voice =
        voicesRef.current.find((v) => v.lang === tag) ??
        voicesRef.current.find((v) => v.lang.startsWith(locale))
      if (voice) utterance.voice = voice

      utterance.rate = 1.05
      window.speechSynthesis.speak(utterance)
    },
    [locale],
  )

  const cancel = useCallback(() => {
    if (isSpeechSynthesisSupported()) window.speechSynthesis.cancel()
  }, [])

  return { speak, cancel, supported: isSpeechSynthesisSupported() }
}
