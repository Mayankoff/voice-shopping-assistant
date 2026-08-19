import { useCallback, useEffect, useRef, useState } from 'react'
import { LOCALE_TAGS, type LocaleCode, type RecognitionErrorCode, type RecognitionStatus } from '../types'

/** Restart backoff for continuous mode, in milliseconds. */
const RESTART_MIN = 250
const RESTART_MAX = 2000

export function getRecognitionCtor(): { new (): SpeechRecognition } | null {
  if (typeof window === 'undefined') return null
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null
}

export const isSpeechRecognitionSupported = (): boolean => getRecognitionCtor() !== null

const ERROR_MESSAGES: Record<RecognitionErrorCode, string> = {
  unsupported: 'This browser cannot listen. Firefox has no speech recognition — use Chrome, Edge or Safari, or type below.',
  'not-allowed': 'Microphone access is blocked. Allow it from the padlock icon in the address bar, then try again.',
  'no-speech': "I didn't hear anything. Tap the mic and speak again.",
  'audio-capture': 'No microphone found. Check that one is connected and not in use by another app.',
  network: 'Speech recognition needs a network connection. Your list still works offline.',
  aborted: 'Listening stopped.',
  unknown: 'Something went wrong while listening. Please try again.',
}

export function describeRecognitionError(code: RecognitionErrorCode): string {
  return ERROR_MESSAGES[code]
}

interface Options {
  locale: LocaleCode
  /** Called once per finalised utterance. */
  onResult: (transcript: string, confidence: number) => void
  /** Keep listening after each utterance (voice-only mode). */
  continuous?: boolean
}

export interface SpeechRecognitionState {
  supported: boolean
  status: RecognitionStatus
  interim: string
  error: RecognitionErrorCode | null
  start: () => void
  stop: () => void
  toggle: () => void
  listening: boolean
}

/**
 * Wraps the Web Speech API with the behaviour the browsers do not provide:
 * feature detection, mapped error codes, and automatic restart.
 *
 * Mobile Chrome ends recognition after every utterance even when `continuous`
 * is set, so voice-only mode restarts the session itself with an exponential
 * backoff. The backoff resets on each successful result, so a live
 * conversation stays responsive while a broken microphone stops hammering.
 */
export function useSpeechRecognition({
  locale,
  onResult,
  continuous = false,
}: Options): SpeechRecognitionState {
  const [supported] = useState(isSpeechRecognitionSupported)
  const [status, setStatus] = useState<RecognitionStatus>(supported ? 'idle' : 'error')
  const [interim, setInterim] = useState('')
  const [error, setError] = useState<RecognitionErrorCode | null>(
    supported ? null : 'unsupported',
  )

  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const restartDelayRef = useRef(RESTART_MIN)

  /** True while the user wants to be listening; drives auto-restart. */
  const wantsToListenRef = useRef(false)

  // Kept in refs so the long-lived recognition handlers never read stale values.
  const onResultRef = useRef(onResult)
  const continuousRef = useRef(continuous)
  useEffect(() => {
    onResultRef.current = onResult
  }, [onResult])
  useEffect(() => {
    continuousRef.current = continuous
  }, [continuous])

  const clearRestartTimer = useCallback(() => {
    if (restartTimerRef.current !== null) {
      clearTimeout(restartTimerRef.current)
      restartTimerRef.current = null
    }
  }, [])

  const buildRecognition = useCallback((): SpeechRecognition | null => {
    const Ctor = getRecognitionCtor()
    if (!Ctor) return null

    const recognition = new Ctor()
    recognition.lang = LOCALE_TAGS[locale]
    recognition.interimResults = true
    recognition.continuous = continuousRef.current
    recognition.maxAlternatives = 1

    recognition.onstart = () => {
      setStatus('listening')
      setError(null)
    }

    recognition.onresult = (event) => {
      let interimText = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        const alternative = result[0]
        if (!alternative) continue

        if (result.isFinal) {
          const transcript = alternative.transcript.trim()
          if (transcript) {
            setStatus('processing')
            // Chrome reports confidence 0 for some final results; treat that as
            // "unscored" rather than "certainly wrong".
            const confidence = alternative.confidence > 0 ? alternative.confidence : 0.9
            restartDelayRef.current = RESTART_MIN
            onResultRef.current(transcript, confidence)
          }
        } else {
          interimText += alternative.transcript
        }
      }

      setInterim(interimText)
    }

    recognition.onerror = (event) => {
      const code: RecognitionErrorCode =
        event.error === 'not-allowed' || event.error === 'service-not-allowed'
          ? 'not-allowed'
          : event.error === 'no-speech'
            ? 'no-speech'
            : event.error === 'audio-capture'
              ? 'audio-capture'
              : event.error === 'network'
                ? 'network'
                : event.error === 'aborted'
                  ? 'aborted'
                  : 'unknown'

      // A permission failure is terminal; retrying just re-prompts forever.
      if (code === 'not-allowed' || code === 'audio-capture') {
        wantsToListenRef.current = false
      }
      // "aborted" is what a deliberate stop() produces — not worth surfacing.
      if (code !== 'aborted') {
        setError(code)
        setStatus('error')
      }
    }

    recognition.onend = () => {
      setInterim('')

      if (wantsToListenRef.current && continuousRef.current) {
        clearRestartTimer()
        restartTimerRef.current = setTimeout(() => {
          try {
            recognitionRef.current?.start()
          } catch {
            // start() throws if the engine is already running; the next
            // onend will schedule another attempt.
          }
        }, restartDelayRef.current)
        restartDelayRef.current = Math.min(restartDelayRef.current * 2, RESTART_MAX)
        return
      }

      wantsToListenRef.current = false
      setStatus((current) => (current === 'error' ? 'error' : 'idle'))
    }

    return recognition
  }, [locale, clearRestartTimer])

  // Rebuild when the language changes: `lang` is only read when a session starts.
  useEffect(() => {
    recognitionRef.current?.abort()
    recognitionRef.current = buildRecognition()

    return () => {
      clearRestartTimer()
      const recognition = recognitionRef.current
      if (recognition) {
        recognition.onend = null
        recognition.onerror = null
        recognition.onresult = null
        recognition.abort()
      }
      recognitionRef.current = null
    }
  }, [buildRecognition, clearRestartTimer])

  const start = useCallback(() => {
    if (!recognitionRef.current) {
      setError('unsupported')
      setStatus('error')
      return
    }
    wantsToListenRef.current = true
    restartDelayRef.current = RESTART_MIN
    recognitionRef.current.continuous = continuousRef.current
    try {
      recognitionRef.current.start()
    } catch {
      // Already listening: nothing to do.
    }
  }, [])

  const stop = useCallback(() => {
    wantsToListenRef.current = false
    clearRestartTimer()
    recognitionRef.current?.stop()
    setStatus('idle')
    setInterim('')
  }, [clearRestartTimer])

  const listening = status === 'listening' || status === 'processing'

  const toggle = useCallback(() => {
    if (wantsToListenRef.current) stop()
    else start()
  }, [start, stop])

  return { supported, status, interim, error, start, stop, toggle, listening }
}
