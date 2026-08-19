import { useEffect, useMemo, useState } from 'react'
import { CommandChip } from './components/CommandChip'
import { ConfirmBar } from './components/ConfirmBar'
import { HelpSheet } from './components/HelpSheet'
import { MicButton } from './components/MicButton'
import { SearchResults } from './components/SearchResults'
import { ShoppingList } from './components/ShoppingList'
import { SuggestionRail } from './components/SuggestionRail'
import { ErrorBanner, PersistenceWarning, ToastBar } from './components/StatusBanners'
import { TextFallbackInput } from './components/TextFallbackInput'
import { useSpeechRecognition } from './hooks/useSpeechRecognition'
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis'
import { useVoiceCommands } from './hooks/useVoiceCommands'
import { buildSuggestions } from './services/suggestions'
import { isPersistenceAvailable, useShoppingStore } from './store/useShoppingStore'
import { LOCALE_LABELS, type LocaleCode, type Product, type Suggestion } from './types'

const LOCALES: LocaleCode[] = ['en', 'hi', 'es']

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <label className="flex cursor-pointer items-center gap-1.5 text-xs text-slate-600 select-none dark:text-slate-400">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-brand-600"
      />
      {label}
    </label>
  )
}

export default function App() {
  const items = useShoppingStore((s) => s.items)
  const history = useShoppingStore((s) => s.history)
  const dismissed = useShoppingStore((s) => s.dismissedSuggestions)
  const locale = useShoppingStore((s) => s.locale)
  const speakResponses = useShoppingStore((s) => s.speakResponses)
  const searchResults = useShoppingStore((s) => s.searchResults)
  const searchLabel = useShoppingStore((s) => s.searchLabel)
  const substitutes = useShoppingStore((s) => s.substitutes)

  const addItem = useShoppingStore((s) => s.addItem)
  const removeItem = useShoppingStore((s) => s.removeItem)
  const setQuantity = useShoppingStore((s) => s.setQuantity)
  const togglePurchased = useShoppingStore((s) => s.togglePurchased)
  const dismissSuggestion = useShoppingStore((s) => s.dismissSuggestion)
  const setLocale = useShoppingStore((s) => s.setLocale)
  const setSpeakResponses = useShoppingStore((s) => s.setSpeakResponses)
  const clearSearch = useShoppingStore((s) => s.clearSearch)

  const [handsFree, setHandsFree] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [errorDismissed, setErrorDismissed] = useState(false)

  const voice = useVoiceCommands()
  const { speak } = useSpeechSynthesis(locale)

  const recognition = useSpeechRecognition({
    locale,
    onResult: voice.handleTranscript,
    continuous: handsFree,
  })

  // Surface each new error once; dismissing it should not hide the next one.
  useEffect(() => {
    setErrorDismissed(false)
  }, [recognition.error])

  // Hands-free mode is a standing intent to listen, not a one-shot.
  useEffect(() => {
    if (handsFree && !recognition.listening && recognition.supported) recognition.start()
    if (!handsFree && recognition.listening) recognition.stop()
    // Only react to the toggle itself; recognition identity changes on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handsFree])

  useEffect(() => {
    if (voice.helpRequested) {
      setHelpOpen(true)
      voice.dismissHelp()
    }
  }, [voice])

  const suggestions = useMemo(
    () => buildSuggestions(history, items, dismissed),
    [history, items, dismissed],
  )

  const addProduct = (product: Product) =>
    addItem({ productId: product.id, name: product.name })

  const addSuggestion = (suggestion: Suggestion) =>
    addItem({ productId: suggestion.productId, name: suggestion.name })

  const showError = recognition.error && !errorDismissed
  const persistenceBroken = !isPersistenceAvailable()

  return (
    <div className="mx-auto flex min-h-full max-w-2xl flex-col gap-4 px-4 pt-4 pb-28">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-lg font-semibold text-slate-900 dark:text-slate-50">
            Voice Shopping List
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-500">
            Speak or type — {items.length} item{items.length === 1 ? '' : 's'} on your list
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="sr-only" htmlFor="locale">
            Language
          </label>
          <select
            id="locale"
            value={locale}
            onChange={(e) => setLocale(e.target.value as LocaleCode)}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {LOCALES.map((code) => (
              <option key={code} value={code}>
                {LOCALE_LABELS[code]}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="rounded-lg border border-slate-300 px-2.5 py-1 text-sm text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Commands
          </button>
        </div>
      </header>

      {persistenceBroken && <PersistenceWarning />}
      {showError && recognition.error && (
        <ErrorBanner code={recognition.error} onDismiss={() => setErrorDismissed(true)} />
      )}

      <section
        aria-label="Voice input"
        className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
      >
        <MicButton
          status={recognition.status}
          supported={recognition.supported}
          listening={recognition.listening}
          onToggle={recognition.toggle}
        />

        <div className="mt-3 flex items-center justify-center gap-4">
          <Toggle
            label="Hands-free"
            checked={handsFree}
            onChange={(value) => {
              setHandsFree(value)
              if (value) speak('Hands free mode on. I am listening.')
            }}
          />
          <Toggle label="Speak replies" checked={speakResponses} onChange={setSpeakResponses} />
        </div>

        {/* Live region: the interim transcript is the proof the mic is working. */}
        <p
          aria-live="polite"
          className="mt-3 min-h-6 text-center text-sm text-slate-500 italic dark:text-slate-400"
        >
          {recognition.interim || (recognition.listening ? 'Go ahead…' : '')}
        </p>

        <div className="mt-2 space-y-2">
          {voice.pending ? (
            <ConfirmBar
              command={voice.pending}
              onConfirm={voice.confirmPending}
              onReject={voice.rejectPending}
              onResolveAs={voice.resolvePendingAs}
            />
          ) : (
            voice.lastCommand && <CommandChip command={voice.lastCommand} />
          )}
        </div>

        <div className="mt-3">
          <TextFallbackInput
            onSubmit={(text) => voice.handleTranscript(text, 1)}
            emphasised={!recognition.supported}
          />
        </div>
      </section>

      {substitutes.length > 0 && (
        <SuggestionRail
          suggestions={substitutes}
          onAdd={addSuggestion}
          onDismiss={() => clearSearch()}
        />
      )}

      {(searchResults.length > 0 || searchLabel) && (
        <SearchResults
          results={searchResults}
          label={searchLabel}
          loading={voice.processing}
          onAdd={addProduct}
          onClose={clearSearch}
        />
      )}

      <SuggestionRail
        suggestions={suggestions}
        onAdd={addSuggestion}
        onDismiss={dismissSuggestion}
      />

      <ShoppingList
        items={items}
        onToggle={togglePurchased}
        onRemove={removeItem}
        onQuantity={setQuantity}
      />

      {helpOpen && (
        <HelpSheet
          locale={locale}
          onClose={() => setHelpOpen(false)}
          onTry={(phrase) => voice.handleTranscript(phrase, 1)}
        />
      )}

      {voice.toast && <ToastBar toast={voice.toast} onDismiss={voice.dismissToast} />}
    </div>
  )
}
