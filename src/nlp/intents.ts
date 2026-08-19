import type { Intent } from '../types'
import type { LocalePack } from './locales'

export interface IntentMatch {
  intent: Intent
  /** Text the pattern consumed, removed before item extraction. */
  matchedText: string
  /** 0-1 confidence in the intent alone, before slot resolution. */
  confidence: number
}

/**
 * Classifies an utterance by walking the pack's ordered rules. Order encodes
 * precedence, so REMOVE is tested before ADD and "remove the milk I added"
 * classifies correctly.
 *
 * A bare noun phrase with no verb ("milk and eggs") falls through to ADD_ITEM
 * at reduced confidence, which is how people actually dictate lists.
 */
export function classifyIntent(text: string, pack: LocalePack): IntentMatch {
  for (const rule of pack.intents) {
    for (const pattern of rule.patterns) {
      const match = pattern.exec(text)
      if (match) {
        return { intent: rule.intent, matchedText: match[0], confidence: 0.92 }
      }
    }
  }

  if (text.trim().length > 0) {
    return { intent: 'ADD_ITEM', matchedText: '', confidence: 0.55 }
  }

  return { intent: 'UNKNOWN', matchedText: '', confidence: 0 }
}
