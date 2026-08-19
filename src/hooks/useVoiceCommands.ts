import { useCallback, useEffect, useRef, useState } from 'react'
import { CONFIDENCE_THRESHOLD, parseUtterance } from '../nlp/parser'
import { useShoppingStore, type CommandOutcome } from '../store/useShoppingStore'
import type { Command } from '../types'
import { useSpeechSynthesis } from './useSpeechSynthesis'

const TOAST_MS = 4000

export interface Toast extends CommandOutcome {
  id: string
}

export interface VoiceCommandsState {
  /** The most recently parsed command, shown as the feedback chip. */
  lastCommand: Command | null
  /** Set when confidence is too low to act without asking. */
  pending: Command | null
  toast: Toast | null
  processing: boolean
  helpRequested: boolean
  handleTranscript: (transcript: string, confidence?: number) => void
  confirmPending: () => void
  rejectPending: () => void
  /** Applies a specific catalog product, used by the disambiguation chips. */
  resolvePendingAs: (productId: string) => void
  dismissToast: () => void
  dismissHelp: () => void
}

/**
 * Turns a transcript into state changes.
 *
 * Anything below CONFIDENCE_THRESHOLD is held as `pending` and confirmed by the
 * user instead of applied. Acting on a bad guess is worse than asking: an
 * unwanted item is invisible until checkout, whereas a confirmation costs one
 * tap.
 */
export function useVoiceCommands(): VoiceCommandsState {
  const locale = useShoppingStore((s) => s.locale)
  const speakResponses = useShoppingStore((s) => s.speakResponses)
  const applyCommand = useShoppingStore((s) => s.applyCommand)

  const { speak } = useSpeechSynthesis(locale)

  const [lastCommand, setLastCommand] = useState<Command | null>(null)
  const [pending, setPending] = useState<Command | null>(null)
  const [toast, setToast] = useState<Toast | null>(null)
  const [processing, setProcessing] = useState(false)
  const [helpRequested, setHelpRequested] = useState(false)

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const showToast = useCallback(
    (outcome: CommandOutcome) => {
      setToast({ ...outcome, id: `${Date.now()}` })
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
      toastTimerRef.current = setTimeout(() => setToast(null), TOAST_MS)
      if (speakResponses) speak(outcome.message)
    },
    [speak, speakResponses],
  )

  useEffect(
    () => () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    },
    [],
  )

  const run = useCallback(
    (commands: Command[]) => {
      const outcomes = commands.map((command) => {
        if (command.intent === 'HELP') setHelpRequested(true)
        return applyCommand(command)
      })

      if (outcomes.length === 0) return

      if (outcomes.length === 1) {
        showToast(outcomes[0])
        return
      }

      // Several items in one breath: summarise rather than stacking toasts.
      const ok = outcomes.filter((o) => o.ok)
      showToast({
        kind: ok.length === outcomes.length ? 'added' : 'error',
        ok: ok.length > 0,
        message:
          ok.length === outcomes.length
            ? ok.map((o) => o.message.replace(/^Added /, '')).join(', ')
            : `${ok.length} of ${outcomes.length} applied`,
      })
    },
    [applyCommand, showToast],
  )

  const handleTranscript = useCallback(
    (transcript: string, confidence = 1) => {
      if (!transcript.trim()) return

      setProcessing(true)
      try {
        const commands = parseUtterance(transcript, locale, confidence)
        const first = commands[0]
        setLastCommand(first ?? null)

        if (!first || first.intent === 'UNKNOWN') {
          setPending(null)
          showToast({
            kind: 'error',
            ok: false,
            message: `I didn't understand "${transcript.trim()}"`,
          })
          return
        }

        // One uncertain command gets a confirmation; a clean multi-item
        // utterance is applied directly.
        if (commands.length === 1 && first.confidence < CONFIDENCE_THRESHOLD) {
          setPending(first)
          return
        }

        setPending(null)
        run(commands)
      } finally {
        setProcessing(false)
      }
    },
    [locale, run, showToast],
  )

  const confirmPending = useCallback(() => {
    if (!pending) return
    run([pending])
    setPending(null)
  }, [pending, run])

  const rejectPending = useCallback(() => {
    setPending(null)
    showToast({ kind: 'undo', ok: true, message: 'Discarded' })
  }, [showToast])

  const resolvePendingAs = useCallback(
    (productId: string) => {
      if (!pending) return
      run([{ ...pending, slots: { ...pending.slots, productId }, confidence: 1 }])
      setPending(null)
    },
    [pending, run],
  )

  const dismissToast = useCallback(() => setToast(null), [])
  const dismissHelp = useCallback(() => setHelpRequested(false), [])

  return {
    lastCommand,
    pending,
    toast,
    processing,
    helpRequested,
    handleTranscript,
    confirmPending,
    rejectPending,
    resolvePendingAs,
    dismissToast,
    dismissHelp,
  }
}
