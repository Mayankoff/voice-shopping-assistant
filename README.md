# Voice Command Shopping Assistant

A voice-controlled shopping list with smart suggestions, multilingual commands and voice-driven catalog search. Speak or type — every feature works both ways.

**Live app:** _add your deployment URL here after the first deploy_

> **Reviewers:** if voice is inconvenient, or you are on Firefox, use the text box under the microphone. It runs the exact same parser — nothing is voice-only. Tap **Commands** in the header for a list of phrases you can run with one tap.

---

## What it does

| Feature | How it works |
|---|---|
| **Voice commands** | Web Speech API transcription, parsed into typed commands |
| **Natural language** | "add milk", "I need apples", "we're out of coffee" and "running low on rice" all reach the same intent |
| **Multilingual** | English, Hindi (हिन्दी) and Spanish, including Devanagari and romanised Hindi |
| **Add / remove / update** | "add 2 litres of milk", "remove milk from my list", "change eggs to 3" |
| **Multi-item** | "add milk, eggs and bread" becomes three list entries in one breath |
| **Auto-categorisation** | Catalog lookup, then keyword heuristics, then `Other` — items land in store-aisle order |
| **Quantities & units** | kg, litres, packs, bottles, cans, dozens, in every supported language |
| **Smart suggestions** | Replenishment from purchase history, seasonal and on-sale picks, substitutes, complements |
| **Voice search** | "find organic apples", "toothpaste under $5", "find chocolate between 2 and 6" |
| **Voice-only mode** | Hands-free continuous listening with spoken confirmations and "read my list" |
| **Undo** | Ten-step undo, reachable by voice ("undo", "never mind") |

---

## Approach

### Rule-based NLP, not an LLM

The central decision. A hosted LLM would parse more phrasings, but it needs a runtime API key, adds 300–1500 ms of latency, fails offline, and cannot be tested without mocking a network. The brief's first deliverable is *a working application URL* — a reviewer must be able to open the link and use it immediately, which a key-gated app cannot deliver.

So the parser is deterministic:

```
transcript
  → normalize        lowercase, fold Latin diacritics, expand contractions
  → classify intent  ordered per-locale patterns
  → strip triggers   remove command scaffolding
  → words to digits  "two" / "दो" / "dos" → 2
  → extract slots    price → quantity → unit → fillers → attributes → brand
  → resolve item     fuzzy match against the catalog
  → Command          typed, with a confidence score
```

The payoff is a **126-case test suite** that proves the language layer works without anyone needing a microphone. That is the strongest evidence of correctness available in a project this size.

An `LLM_FALLBACK` path for `UNKNOWN` intents is a deliberate future extension, described under [Extending](#extending) — it is not wired up, so nothing in the deployed app depends on a third party.

### One engine, three locale packs

There are not three parsers. There is one engine driven by data files in [`src/nlp/locales/`](src/nlp/locales/). Each pack holds intent patterns, number words, unit words, fillers, command triggers, attribute surface forms, price grammar and conjunctions. Item aliases live on the catalog and map every language's surface form back to a single canonical product id.

**Adding a fourth language is one file plus one line in the registry.**

### One catalog, six features

[`src/data/catalog.ts`](src/data/catalog.ts) holds ~140 products and is the single source of truth for categorisation, fuzzy matching, search, price filtering, substitutes and seasonality. One dataset, six features.

### Confidence gating

Every command carries a 0–1 confidence combining the intent match, the product match quality and the recogniser's own score. Below `0.6` the app **asks instead of acting**, showing its best guess plus the runners-up as one-tap corrections. Acting on a bad guess is worse than asking: an unwanted item stays invisible until checkout, whereas a confirmation costs one tap.

---

## Two bugs worth reading about

Both are the kind that only surface with real multilingual input.

**Devanagari was being destroyed by the punctuation filter.** The normaliser stripped everything outside `\p{L}\p{N}`. Devanagari vowel signs (मात्रा) are Unicode *marks*, not *letters*, so `दूध` ("milk") was silently reduced to `दध` and every Hindi command failed. The filter needs `\p{M}`. Latin diacritic folding is done separately via `NFD` + `U+0300–U+036F`, a range that deliberately excludes Devanagari.

**Hindi `दो` is both "two" and an imperative particle.** `हटा दो` means "remove it", but converting number words to digits first turned it into `हटा 2`, so "remove milk" parsed as "add 2 milk". Fixed by reordering the pipeline: command triggers are stripped *before* spoken numbers are converted.

---

## Browser support

Speech recognition is a draft API with uneven support. This is handled, not ignored.

| Browser | Voice input | Notes |
|---|---|---|
| Chrome (desktop & Android) | ✅ | Best support; audio is processed by Google's servers |
| Edge | ✅ | |
| Safari (macOS & iOS) | ✅ | `webkit` prefixed |
| **Firefox** | ❌ | **No `SpeechRecognition` at all** |

**The text input is always visible and runs the identical parser.** On Firefox, or when microphone permission is denied, the app explains what happened and focuses the text field. The app is fully usable without a microphone — please try it that way if voice is inconvenient.

Voice input also requires **HTTPS** (or `localhost`); browsers block microphone access on plain HTTP.

### Error handling

| Condition | What the user sees |
|---|---|
| No `SpeechRecognition` | Banner naming Firefox; text input auto-focused |
| Permission denied | Instructions to re-enable from the padlock icon |
| `no-speech` | Soft prompt, returns to idle |
| `audio-capture` | "No microphone found", text fallback |
| `network` | Offline notice; the list stays fully usable |
| Confidence < 0.6 | "Did you mean **X**?" with alternatives |
| Unrecognised item | Kept as free text and categorised by keyword |
| `localStorage` blocked | In-memory fallback plus a warning that the list will not survive a refresh |

Mobile Chrome ends recognition after every utterance even with `continuous` set, so hands-free mode restarts the session itself with an exponential backoff (250 ms → 2 s), reset on each successful result.

---

## Running locally

```bash
npm install
```

```bash
npm run dev
```

```bash
npm test
```

`npm run typecheck` and `npm run build` are also available. There is no `.env` and no API key.

---

## Deploying

Any static host works; the build output is a plain SPA in `dist/`. HTTPS is required for microphone access, which every option below provides.

```bash
npx vercel --prod
```

`vercel.json` is committed. Firebase Hosting (named in the brief) works equally well — `firebase init hosting` with `dist` as the public directory and rewrites to `/index.html`. Vercel was chosen only because it needs no project setup for a static SPA; nothing in the app depends on either platform.

---

## Project structure

```
src/
├── nlp/
│   ├── normalize.ts     text cleanup, diacritic folding, number words
│   ├── intents.ts       ordered intent classification
│   ├── slots.ts         quantity, unit, price, brand, attribute extraction
│   ├── fuzzy.ts         Dice + Levenshtein product resolution
│   ├── parser.ts        pipeline orchestration and confidence
│   └── locales/         en.ts · hi.ts · es.ts — the only per-language files
├── data/catalog.ts      ~140 products: aliases, prices, seasons, substitutes
├── services/            suggestions · search · categorize
├── store/               Zustand store, command application, undo, persistence
├── hooks/               useSpeechRecognition · useSpeechSynthesis · useVoiceCommands
└── components/          UI
tests/                   126 cases: parser corpus, services, store integration
```

---

## What is mocked, and why

Honesty matters more than the appearance of completeness. Under an eight-hour cap these were deliberate trades:

- **The product catalog is a local file, not a retail API.** Prices, brands and stock are static. Swapping in a real API means replacing `searchCatalog` — every consumer already goes through it.
- **Purchase history is seeded** with a plausible eight-week backlog. A recommender with no history has nothing to show and demos as broken. The replenishment engine runs the same median-interval maths it would on real data, and every item you check off is appended to the same history.
- **`onSale` is a static flag** rather than a live promotions feed.
- **No accounts or sync.** State is per-browser in `localStorage`. Firebase Auth plus Firestore would be the natural upgrade and would not change the store's shape.

## Known limitations

- Fuzzy matching requires the first character to match, so a recogniser error on the opening sound ("mail" for "milk") is not repaired. Loosening this pulls in genuinely unrelated words; the confidence gate catches the resulting misses instead.
- The command chip shows the first command when one utterance contains several items.
- The Hindi and Spanish packs cover common phrasings, not the full grammar. Both are noticeably smaller than the English pack.

## Extending

**A fourth language:** copy a file in `src/nlp/locales/`, translate the pattern lists, add item aliases to the catalog, register it in `locales/index.ts` and `LOCALE_TAGS`.

**LLM fallback:** route `UNKNOWN` intents from `parseUtterance` to a free-tier model, ask it to return the same `Command` shape, and merge. Keep it behind a flag so the app still works with no key present — that property is the reason the deployed URL needs nothing from a reviewer.

---

## Licence

MIT
