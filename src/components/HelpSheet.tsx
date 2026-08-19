import { LOCALE_LABELS, type LocaleCode } from '../types'

interface Props {
  locale: LocaleCode
  onClose: () => void
  onTry: (phrase: string) => void
}

const EXAMPLES: Record<LocaleCode, Array<{ group: string; phrases: string[] }>> = {
  en: [
    { group: 'Add', phrases: ['add milk', 'I need 2 litres of milk', 'buy 5 oranges', 'we are out of coffee'] },
    { group: 'Remove & update', phrases: ['remove milk from my list', 'change eggs to 3', 'I already bought bread'] },
    { group: 'Search', phrases: ['find organic apples', 'toothpaste under $5', 'find chocolate between 2 and 6'] },
    { group: 'Other', phrases: ['what is on my list', 'alternatives to milk', 'clear my list', 'undo'] },
  ],
  hi: [
    { group: 'जोड़ें', phrases: ['दूध जोड़ो', 'मुझे सेब चाहिए', 'दो लीटर दूध जोड़ो'] },
    { group: 'हटाएँ', phrases: ['दूध हटा दो', 'टमाटर निकालो'] },
    { group: 'खोजें', phrases: ['चावल ढूंढो', 'लिस्ट पढ़ो'] },
  ],
  es: [
    { group: 'Añadir', phrases: ['agrega leche', 'necesito manzanas', 'compra tres botellas de agua'] },
    { group: 'Quitar', phrases: ['quita la leche de mi lista'] },
    { group: 'Buscar', phrases: ['busca pan integral', 'busca queso menos de 6', 'lee mi lista'] },
  ],
}

export function HelpSheet({ locale, onClose, onTry }: Props) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Voice commands"
      onClick={onClose}
    >
      <div
        className="animate-rise max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-4 sm:rounded-2xl dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            What you can say · {LOCALE_LABELS[locale]}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Close
          </button>
        </div>

        <div className="space-y-3">
          {EXAMPLES[locale].map(({ group, phrases }) => (
            <div key={group}>
              <h3 className="mb-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                {group}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {phrases.map((phrase) => (
                  <button
                    key={phrase}
                    type="button"
                    onClick={() => {
                      onTry(phrase)
                      onClose()
                    }}
                    className="rounded-lg border border-slate-300 px-2.5 py-1 text-sm text-slate-700 hover:border-brand-500 hover:bg-brand-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    {phrase}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <p className="mt-4 text-xs text-slate-500 dark:text-slate-500">
          Tap any example to run it without speaking.
        </p>
      </div>
    </div>
  )
}
