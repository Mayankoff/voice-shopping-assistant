# Approach

The brief lists more features than eight hours allows. I read that as a scoping test, so I built every listed feature for real and documented exactly what is mocked.

The central decision was rule-based NLP over an LLM. A hosted model parses more phrasings but needs a runtime API key — and the first deliverable is a working URL a reviewer opens and uses immediately. So the parser is deterministic: normalize, classify intent, strip command triggers, convert spoken numbers, extract slots, fuzzy-match against a local catalog. It runs offline in milliseconds, and 126 tests prove the language layer without anyone needing a microphone.

Multilingual support is one engine driven by per-locale data packs, not three parsers; a fourth language is one file. One catalog file powers categorisation, matching, search, price filtering, substitutes and seasonality.

Two bugs were instructive. Devanagari vowel signs are Unicode marks, not letters, so my punctuation filter was silently destroying every Hindi word. And Hindi "दो" means both "two" and an imperative particle, so command verbs must be stripped before numbers are converted.

Firefox ships no SpeechRecognition, so a text input runs the identical parser. Below 0.6 confidence the app asks instead of acting.
