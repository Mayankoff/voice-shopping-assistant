import type { LocaleCode } from '../../types'
import type { LocalePack, LocaleRegistry } from './types'
import { en } from './en'
import { hi } from './hi'

export const LOCALES: LocaleRegistry = { en, hi }

export function getLocalePack(code: LocaleCode): LocalePack {
  return LOCALES[code] ?? en
}

export type { LocalePack, IntentRule } from './types'
