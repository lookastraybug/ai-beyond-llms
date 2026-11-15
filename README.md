# Everyday AI

Source: [lookastraybug/ai-beyond-llms](https://github.com/lookastraybug/ai-beyond-llms) (private). Preview runs locally.

## Question

Can a minimal interactive canvas help people understand AI beyond LLMs through everyday examples?

## Run

```sh
cd ai-beyond-llms
npm start
```

Open **http://127.0.0.1:8743/**. Python 3 serves the page; Node runs the tests. No dependency installation, API key, model service, or build step is required.

```sh
npm test
```

The application lives in `dist/`. Its JavaScript modules, original SVG illustrations, and audio samples run in the browser.

## Experience

The page is a connected grid of 36 illustrated examples. Selecting a tile opens a focused, two-sided card over the grid. Its front is the working example; the **How it works** control at the top turns it over. The back draws the actual calculation using the same inputs: pixel matches, feature distances, word counts, fitted contributions, search choices, or learned action values. Selecting a digit, candidate, or search step reveals its evidence without changing the example. A short limitation and primary references sit below the diagram. Turning back preserves the current inputs.

The open card is one warm paper surface with a fine edge, subtle grain, and cast shadow. Examples and diagrams sit directly on it, without nested result panels. Blue schematic drawings, serif titles, and restrained monospace controls carry through both faces. Grid rules connect across six, four, or two columns. Native controls provide keyboard access; range tracks show their current values. Drawing and wall painting follow a continuous pointer stroke. Keyboard undo restores a previous edit; Reset restores the initial example.

The native dialog keeps focus inside the card. Close, Escape, or a click outside returns to the originating tile without moving the grid. Browser Back and Forward preserve example inputs during the page session. A fragment such as `#handwriting` opens an example directly. Reloading starts fresh. Closing or flipping stops playback and timers.

Pointer-triggered opening, closing, and flipping use short transitions. Keyboard actions and reduced-motion preferences skip the movement. The whole card turns, including its title and controls; its dimensions remain stable. The hidden face is inert and excluded from accessibility navigation. Diagram labels describe the computation, with the concept definition available to assistive technology. Small screens retain internal scrolling when the example or available viewport requires it.

The collection has **36 examples, not 36 mutually exclusive kinds of AI**. It covers recognition, recommendation, clustering, acoustic matching, prediction, anomaly detection, search, constraints, reinforcement learning, and non-language image generation. Signal-processing illustrations and authored demonstrations are identified in their explanations.

## Implementation

| File | Responsibility |
| --- | --- |
| `dist/app.js` | Connected grid, native dialog, card flip, focus, history, session state |
| `dist/catalogue.js` | Overview titles, artwork, and registry identifiers |
| `dist/concepts/` | Model names, accessible definitions, and implementation caveats |
| `dist/mechanisms/` | Live calculation diagrams drawn from each demo’s current state and computed evidence |
| `dist/paper.css` | Single-surface card material and whole-card geometry |
| `dist/lessons.js` | Primary references, source annotations, and implementation paths |
| `dist/figures.js` | Original subject-specific schematic drawings |
| `dist/core.js` | Controls, DOM reconciliation, pointer drawing, undo, reset, cleanup |
| `dist/models.js` | Independently testable model and search primitives |
| `dist/demos/` | Learning, planning, signals, vision, and generative examples and their styles |
| `dist/registry.js` | Factory for every catalogue entry |
| `dist/assets/asset-notes.md` | Audio provenance |
| `tests/` | Algorithm correctness and evidence integrity |

An exhibit needs a catalogue entry, registry factory, illustration, concept, live mechanism renderer, and lesson references. Implement its controls with `Demo` and describe the exact local computation in `about.text` and `about.limitation`. The mechanism receives the current `Demo` instance and a separate inspection selection; it must reuse the actual model outputs or reproduce the identical computation. It must not mutate front-side input state. `Demo.onRender` refreshes an open back when asynchronous evidence arrives. Never invent measurements while audio is loading. Keep source annotations precise about how the reference relates to this small demonstration. Pure computation should remain independently testable. Audio and timers need cleanup callbacks.

## Teaching scope

All calculations run locally on small synthetic datasets or authored examples. The demonstrations are inspectable teaching models, not replicas of commercial systems.

- Routes use A*, deliveries use exact tour search, packing and scheduling use constraints, and the game opponent uses minimax. These can search without learning from training data.
- Spam learns word counts from labeled examples. Forecasts fit regressions to synthetic observations. Digit and acoustic classifiers compare input features with stored examples.
- Robot, game-character, and thermostat policies learn through simulated rewards and Q-learning.
- Image repair and generation use a probability model over eight patterns. They illustrate inference and iterative denoising without downloading a neural network. A plausible repair can disagree with the withheld original.
- Tracking uses simulated detections. Pose control begins with generated landmarks. Neither runs camera inference.
- Voice filtering uses the clean recording’s average spectrum; music isolation uses known synthesized stems. These advantages are disclosed rather than claimed as learned source separation.
- Recycling policies, purchases, water use, travel times, and occupancy scenes are fictional.

Text and preferences stay in page memory. There is no analytics, upload, persistence service, camera capture, or microphone capture. Reference links open only when selected.

## Findings and verification

The review on 15 November 2026 found that adding a separate control for every layer made the experience harder to understand. Repeated introductions, model descriptions, scenario strips, and view switches competed with the examples. The current structure removes those layers. The example and its explanation occupy opposite faces of one card, without expanding the grid or adding a second navigation system. A second review found the static three-step backs too text-heavy and the nested result boxes too digital. The current backs instead expose the same computation visually on a single paper surface.

The demos now expose useful cause and effect: teaching spam labels changes a separate message’s classification; different preference weights change rankings; restoration can produce a plausible wrong answer; forecasts respond to their measured inputs; an observation gap leaves tracking dependent on prediction; planning examples show constraints and choices.

Automated checks cover shortest paths, tours, schedules, packing, game search, Sudoku, classification, regressions, learned policies, audio processing, and the integrity of displayed evidence. All **50 tests pass**. New checks verify that displayed word factors reconstruct the model weights, a denoising diagram matches its selected step, thermostat values choose the displayed action, acoustic alignment matches the classifier, and receipt inspection preserves recognition errors and downstream arithmetic.

Browser checks cover all 36 cards on both faces at 1440, 768, 390, and 320 px, with no horizontal overflow or runtime errors. All backs fit at 390 × 844; narrow 320 × 700 screens retain internal scrolling, up to about 170 px. Additional checks cover preserved inputs, non-mutating diagram inspection, keyboard flipping and focus, reset and undo, browser Back, rapid flip reversal, reduced motion, asynchronous audio diagrams, and playback cleanup. Testing caught and fixed an input bug: a playback-stop render could restore the old control value before the new value was captured. The interaction checks use installed Chromium through Playwright; physical-device Safari was not available.

The motion audit also corrected close-during-entry snapping, stale interactions during exit, reduced-motion hover, keyboard press animation, and toggle-color flashes. Batched drawing updates reduced a four-cell learned-policy stroke from 33.6 ms to a 21.5 ms median under 4× CPU slowdown, with one render per pointer movement. Phone laundry targets now transpose into person columns rather than squeeze ten hours across the screen.

Functional correctness does not establish teaching effectiveness. The next evaluation is a short session with someone who knows ChatGPT but is not technical: let them explore three exhibits, explain how each works, and name a different use for the same idea. Observe whether the example is understandable on its own and whether flipping helps explain the underlying idea.

## Design history

`everyday-grid.html` is the approved 36-item concept study. `catalogue.json`, `concepts.html`, and `preview.html` retain earlier studies; the live app is in `dist/`. The illustrated grid was selected after reviewing [Making Software](https://www.makingsoftware.com/). All drawings in this project are original.

The workspace tracker remains the source of experiment status. A passing build alone does not answer the educational question.
