import type { LocaleCode } from '../../types'
import type { LocalePack, LocaleRegistry } from './types'
import { en } from './en'
import { hi } from './hi'
import { es } from './es'

export const LOCALES: LocaleRegistry = { en, hi, es }

export function getLocalePack(code: LocaleCode): LocalePack {
  return LOCALES[code] ?? en
}

export type { LocalePack, IntentRule } from './types'
