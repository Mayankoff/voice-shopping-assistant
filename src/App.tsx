import { useEffect, useMemo, useState } from 'react'
import { CommandChip } from './components/CommandChip'
import { ConfirmBar } from './components/ConfirmBar'
import { HelpSheet } from './components/HelpSheet'
import { SearchResults } from './components/SearchResults'
import { ShoppingList } from './components/ShoppingList'
import { SuggestionRail } from './components/SuggestionRail'
import { ErrorBanner, PersistenceWarning, ToastBar } from './components/StatusBanners'
import { ThemeToggle } from './components/ThemeToggle'
import { VoiceConsole } from './components/VoiceConsole'
import { useSpeechRecognition } from './hooks/useSpeechRecognition'
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis'
import { useTheme } from './hooks/useTheme'
import { useVoiceCommands } from './hooks/useVoiceCommands'
import { buildSuggestions } from './services/suggestions'
import { isPersistenceAvailable, useShoppingStore } from './store/useShoppingStore'
import { LOCALE_LABELS, type LocaleCode, type Product, type Suggestion } from './types'

const LOCALES: LocaleCode[] = ['en', 'hi']

export default function App() {
  const items = useShoppingStore((s) => s.items)
  const history = useShoppingStore((s) => s.history)
  const dismissed = useShoppingStore((s) => s.dismissedSuggestions)
  const locale = useShoppingStore((s) => s.locale)
  const speakResponses = useShoppingStore((s) => s.speakResponses)
  const searchResults = useShoppingStore((s) => s.searchResults)
  const searchLabel = useShoppingStore((s) => s.searchLabel)
  const substitutes = useShoppingStore((s) => s.substitutes)
  const undoDepth = useShoppingStore((s) => s.undoStack.length)

  const addItem = useShoppingStore((s) => s.addItem)
  const removeItem = useShoppingStore((s) => s.removeItem)
  const setQuantity = useShoppingStore((s) => s.setQuantity)
  const togglePurchased = useShoppingStore((s) => s.togglePurchased)
  const clearList = useShoppingStore((s) => s.clearList)
  const undo = useShoppingStore((s) => s.undo)
  const dismissSuggestion = useShoppingStore((s) => s.dismissSuggestion)
  const setLocale = useShoppingStore((s) => s.setLocale)
  const setSpeakResponses = useShoppingStore((s) => s.setSpeakResponses)
  const clearSearch = useShoppingStore((s) => s.clearSearch)

  const [handsFree, setHandsFree] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [errorDismissed, setErrorDismissed] = useState(false)

  const theme = useTheme()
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

  const addProduct = (product: Product) => addItem({ productId: product.id, name: product.name })
  const addSuggestion = (suggestion: Suggestion) =>
    addItem({ productId: suggestion.productId, name: suggestion.name })
  const runPhrase = (phrase: string) => voice.handleTranscript(phrase, 1)

  const showError = recognition.error && !errorDismissed
  const persistenceBroken = !isPersistenceAvailable()
  const remaining = items.filter((i) => !i.purchased).length

  return (
    <div className="min-h-full">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-slate-100/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
        <div className="mx-auto flex max-w-[100rem] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-brand-500 to-brand-700 text-base shadow-card"
            >
              🛒
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-semibold text-slate-900 sm:text-base dark:text-slate-50">
                Voice Shopping List
              </h1>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {items.length === 0
                  ? 'Speak or type to begin'
                  : `${remaining} to pick up · ${items.length} total`}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <label className="sr-only" htmlFor="locale">
              Language
            </label>
            <select
              id="locale"
              value={locale}
              onChange={(e) => setLocale(e.target.value as LocaleCode)}
              className="h-9 rounded-xl border border-slate-200 bg-white px-2 text-sm text-slate-700 transition hover:border-slate-300 focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
            >
              {LOCALES.map((code) => (
                <option key={code} value={code}>
                  {LOCALE_LABELS[code]}
                </option>
              ))}
            </select>

            <ThemeToggle preference={theme.preference} onCycle={theme.cycle} />

            <button
              type="button"
              onClick={() => setHelpOpen(true)}
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:text-slate-50"
            >
              Commands
            </button>
          </div>
        </div>
      </header>

      {/* Sidebar holds the voice console, which is CSS-repositioned into a fixed
          bottom dock below `lg`. The main column reserves room for that dock. */}
      <div className="mx-auto grid max-w-[100rem] gap-6 px-4 pt-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_21rem] xl:gap-8 2xl:grid-cols-[minmax(0,1fr)_24rem]">
        <main className="order-2 min-w-0 space-y-4 pb-48 lg:order-1 lg:pb-10">
          {persistenceBroken && <PersistenceWarning />}
          {showError && recognition.error && (
            <ErrorBanner code={recognition.error} onDismiss={() => setErrorDismissed(true)} />
          )}

          {substitutes.length > 0 && (
            <SuggestionRail
              suggestions={substitutes}
              onAdd={addSuggestion}
              onDismiss={() => clearSearch()}
              title="Alternatives"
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

          <ShoppingList
            items={items}
            locale={locale}
            voiceSupported={recognition.supported}
            canUndo={undoDepth > 0}
            onToggle={togglePurchased}
            onRemove={removeItem}
            onQuantity={setQuantity}
            onClear={clearList}
            onUndo={undo}
            onTry={runPhrase}
          />

          <SuggestionRail
            suggestions={suggestions}
            onAdd={addSuggestion}
            onDismiss={dismissSuggestion}
            collapsible
          />
        </main>

        <aside className="order-1 min-w-0 lg:order-2 lg:sticky lg:top-20 lg:self-start">
          <VoiceConsole
            status={recognition.status}
            supported={recognition.supported}
            listening={recognition.listening}
            interim={recognition.interim}
            onToggle={recognition.toggle}
            onSubmitText={runPhrase}
            handsFree={handsFree}
            onHandsFree={(value) => {
              setHandsFree(value)
              if (value) speak('Hands free mode on. I am listening.')
            }}
            speakReplies={speakResponses}
            onSpeakReplies={setSpeakResponses}
            feedback={
              voice.pending ? (
                <ConfirmBar
                  command={voice.pending}
                  onConfirm={voice.confirmPending}
                  onReject={voice.rejectPending}
                  onResolveAs={voice.resolvePendingAs}
                />
              ) : voice.lastCommand ? (
                <CommandChip command={voice.lastCommand} />
              ) : null
            }
          />
        </aside>
      </div>

      {helpOpen && (
        <HelpSheet
          locale={locale}
          onClose={() => setHelpOpen(false)}
          onTry={runPhrase}
        />
      )}

      {voice.toast && <ToastBar toast={voice.toast} onDismiss={voice.dismissToast} />}
    </div>
  )
}
