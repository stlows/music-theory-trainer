# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

A static, dependency-free web app (PWA) for music theory and instrument practice (piano and guitar). Hosted as a demo at https://vbeaulieu.com/music-theory-trainer. There's no build step, bundler, package.json or test runner: open `index.html` through any static file server to run it. Code and comments are mostly in French, and the UI is bilingual fr/en.

## Commands

- **Run locally:** serve the repo root with any static server (e.g. `npx serve .` or `python -m http.server`), then open `index.html`. The `start_url` in `manifest.json` is `/music-theory-trainer`.
- **Cache-busting before deploy:** `node versioning.js` rewrites every `?v=` query string on the `<script>`/`<link>` tags in `index.html` to a new timestamp. It also updates the `version:[...]` date string. Run it whenever JS/CSS changes are shipped.
- **Smoke tests (browser console):** `js/dev/tests.js` is loaded in the page. Run `testSample(n)` in the devtools console: it temporarily enables all roots/chords/scales and runs every question generator `n` times, skipping the audio-based ones `intervalByEar`, `progressionByEar` and `chordQualityByEar`. To test specific questions with a fixed seed, run `tests(["chord", "gamme"], count, seed)`.
- **Reproduce one question:** `chord(new SeededRandom(12345))` in the console, or open `?question=<funcName>&seed=<n>` in the URL. When a generator throws, `question()` logs this exact repro line.

## Architecture

**Global-script model.** No modules. `index.html` loads ~50 `<script>` tags in a fixed order, and every function, `const` and `let` is a global shared across files. Inline `onclick="..."` handlers in `index.html` call these globals directly. When adding a JS file, add its `<script>` tag to `index.html` and run `node versioning.js`.

**Load order matters only for code that runs at load time.** Calls made later (on click, or inside a question) can use anything. These files run code at load and constrain the order:
- `core/settings.js` builds the settings UI from `possibleQuestions`, `accords`, `gammes` and `possibleTiming`. It also calls `trad()`, which renders the documentation panels. So `questions/*` and `ui/documentation.js` must load **before** `settings.js`.
- `t()` reads `settings.lang`, so any load-time code that translates text (`stats.js`, `history.js`, `practiceTimers.js`, `printAllStrumming()`) must load **after** `settings.js`. Load-time calls that don't fit anywhere else go in `bootstrap.js`, which loads last.

**Layout of `js/`:**
- `core/`: the registry (`constants.js`), rng, utils, DOM helpers (`dom.js`), i18n, notifications, settings and presets, history, stats.
- `theory/`:
  - `music.js`: notes, chords, scales and their helpers.
  - `keys.js`: random key/chord pickers (`getRandomChord`, `getRandomEnharmonicKey`), MIDI helpers (`noteToMidiNumber`, `startMidiForKey`, `midiToDisplayNote`) and `keyOffset`.
  - `tts-parser.js`.
- `audio/`:
  - The sample maps and `instruments.js`.
  - `audioEngine.js`: the single shared `AudioContext` (`getAudioCtx`). Every sound is decoded once into an `AudioBuffer` (`loadBuffer`, `loadMidi`/`loadMidis`) and played or scheduled on the audio clock (`playBuffer(buffer, when, { volume, fadeOutAt })`, `playSound(src)`, `waitUntil`). Don't use `new Audio` for app sounds: anything rhythmic must be scheduled with `when`, not with `sleep`.
  - `player.js`: `playChord`, `playNotes`, `playPianoNotes`, `playProgression`, `speak` (TTS) and the shared sound effects `klack`/`pling`/`slap` (paths, played with `playSound`).
  - `metronome.js` (lookahead scheduler on the audio clock) and `midi.js`.
- `render/`: SVG piano (`piano.js`), guitar fretboard (`guitar.js`) and abcjs staff (`staff.js`).
- `ui/`:
  - `questionEngine.js`: `question()`, `createQuestion`, `createGuitarQuestion`, the timer, correction and continuous mode.
  - `answerVisuals.js`: `appendNoteVisuals` (guitar/piano/staff based on `settings.showNotes`).
  - `buttons.js`: `gameButton`, `replayButton`, `soundToggle`.
  - `documentation.js`: the "Doc" panels.
  - `settingsTabs.js`: turns the settings modal into tabs (called from `bootstrap.js`). Each direct child of `#settingsBody` in `index.html` needs a `data-section` (a block or a `<details>`); its label key is in `settingsSectionLabels`. A new setting goes in an existing section or gets a new `data-section` plus a label.
  - The practice timers, encouragement and review prompts.
- `questions/`: **one file per question, named after its function** (e.g. `questions/chord.js` defines `chord`). Helpers used by only one question live in its file: the dictée engine is in `melodyByEar.js`, and the MIDI note checking (`handleMIDIMessage` → `checkNote`) is in `pratiquezLecturePiano.js`.
- `dev/tests.js`: console test helpers.

**Question system (the core loop).**
- `possibleQuestions` in `js/core/constants.js` is the registry. Each entry is `{ func, t, continuous? }`, where `func` is the **name of a global function** that is called via `window[func]`.
- `question()` picks one of the enabled `settings.questions` and creates a `SeededRandom`. It calls the generator, records history and sends a gtag event.
- Every generator has the signature `fn(seededRandom)` and **must use `seededRandom` for all randomness**, never `chooseOne`/`random`/`Math.random`. This lets a question be replayed from history or a URL seed. It renders into `#game` (usually through `createQuestion(...)`) and **must return `{ questionText, key }`** for the history.
- To add a question:
  1. Create `js/questions/<func>.js`.
  2. Add its `<script>` tag with the other questions.
  3. Add an entry to `possibleQuestions`.
  4. Add a `<func>Description` translation key in `lang.js`.

  The settings UI builds its toggle buttons from `possibleQuestions` automatically.
- `continuous: true` questions can chain automatically: when `settings.continuousQuestions == "true"` and a timer is set, `checkContinuousQuestion()` fires the next one.

**Music theory data** (`js/theory/music.js`):
- `notes` is a table keyed by root, mapping interval names (`m3`, `P5`, `M13`…) to spelled note names.
- It also holds `chromatic`, `enharmonicKeys`, `accords` (chords) and `gammes` (scales).
- Note spelling uses the Unicode `♯`/`♭`, not `#`/`b`.

**Settings** (`js/core/settings.js`, `js/core/settings_presets.js`):
- `settings` is a mutable global persisted to `localStorage["settings"]`. `loadSettings()` back-fills keys that are missing or have the wrong type from the default preset (`settingsPresets.default`). A new setting therefore has to be added there; the goal presets in `settingsPresets.goals` spread it.
- Boolean-like settings are stored as the **strings** `"true"`/`"false"` (built with `createOuiNonOptions`), so compare them with `== "true"`.
- Applying a preset writes it to localStorage and calls `location.reload()`.
- Settings can be shared in the URL as `?settings=<base64>` through `encodeSettings`/`decodeSettings`, which escape `♯`/`♭`. `bootstrap.js` imports them on load.

**i18n:** `js/core/lang.js` holds a `res` object of `{ key: { fr, en } }`. Look strings up with `t(key)`. Static HTML uses `data-t="key"` attributes.

**Audio/MIDI:** `grand_piano_sounds.js` and `acoustic_guitar_sounds.js` are large base64 ogg sample maps keyed by note+octave (e.g. `"A0"`). Don't read them whole. Web MIDI input (`audio/midi.js`) is only used to grade piano sight-reading. Without a MIDI device, that question shows a clickable on-screen piano instead.

**Rendering:** `js/core/dom.js` provides small element helpers (`div`, `h4`, `p`, `button`…). Staff notation comes from `vendor/abc.js` (abcjs).

**Persistence:** everything is client-side in `localStorage`, under the keys `settings`, `savedSettings`, `history`, `stats`, `pianoStats` and `dontShowWelcomeMessage`.

`fretboard-test/` and `ressources/` are standalone side experiments and aren't loaded by the main app.

## Conventions

2-space indentation, LF line endings and UTF-8 (per `.editorconfig`). The code style has no semicolons and uses double quotes.
