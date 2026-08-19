import { CONFIDENCE_THRESHOLD } from '../nlp/parser'
import type { Command } from '../types'

const INTENT_LABELS: Record<string, string> = {
  ADD_ITEM: 'Add',
  REMOVE_ITEM: 'Remove',
  UPDATE_QUANTITY: 'Set quantity',
  MARK_BOUGHT: 'Mark bought',
  CLEAR_LIST: 'Clear list',
  SEARCH_ITEM: 'Search',
  FILTER_PRICE: 'Search + price',
  READ_LIST: 'Read list',
  UNDO: 'Undo',
  SUBSTITUTE: 'Substitutes',
  HELP: 'Help',
  UNKNOWN: 'Not understood',
}

function Pill({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-baseline gap-1 rounded-md bg-white/70 px-2 py-0.5 text-xs dark:bg-slate-900/60">
      <span className="text-[10px] tracking-wide text-slate-500 uppercase dark:text-slate-500">
        {label}
      </span>
      <span className="font-medium text-slate-800 dark:text-slate-200">{value}</span>
    </span>
  )
}

/**
 * Shows what the parser extracted, not just what was heard. Seeing the slots
 * is how a user learns which phrasings work — and it makes a wrong parse
 * obvious before it has quietly changed the list.
 */
export function CommandChip({ command }: { command: Command }) {
  const { slots, intent, confidence } = command
  const uncertain = confidence < CONFIDENCE_THRESHOLD

  return (
    <div
      className={[
        'animate-rise rounded-xl border px-3 py-2',
        uncertain
          ? 'border-amber-300 bg-amber-50 dark:border-amber-700/60 dark:bg-amber-950/40'
          : 'border-brand-300 bg-brand-50 dark:border-brand-700/60 dark:bg-brand-700/15',
      ].join(' ')}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="rounded-md bg-slate-900 px-2 py-0.5 text-xs font-semibold text-white dark:bg-slate-100 dark:text-slate-900">
          {INTENT_LABELS[intent] ?? intent}
        </span>

        {slots.item && <Pill label="item" value={slots.item} />}
        {slots.quantity !== undefined && (
          <Pill label="qty" value={`${slots.quantity}${slots.unit ? ` ${slots.unit}` : ''}`} />
        )}
        {slots.brand && <Pill label="brand" value={slots.brand} />}
        {slots.attributes.map((attr) => (
          <Pill key={attr} label="attr" value={attr} />
        ))}
        {slots.price?.max !== undefined && <Pill label="max" value={`$${slots.price.max}`} />}
        {slots.price?.min !== undefined && <Pill label="min" value={`$${slots.price.min}`} />}

        <span className="ml-auto text-[11px] tabular-nums text-slate-500 dark:text-slate-500">
          {Math.round(confidence * 100)}%
        </span>
      </div>
    </div>
  )
}
