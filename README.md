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

The page is a connected grid of 36 illustrated examples. Selecting a tile opens a focused, two-sided card over the grid. Its front is the working example; **How it works** turns it over to a guided visual walkthrough. Each step shows one operation on the same input, highlights the relevant evidence, and explains it in one plain sentence. Previous and Next control the pace; the final step can restart the sequence. There is no autoplay or separate technical mode.

The receipt, for example, begins with the current damaged picture, isolates one digit, compares stored shapes, selects a reading, and shows its effect on the total. Other walkthroughs show learned examples, rejected choices, practice, and outcomes as appropriate. The model name and short limitation appear at the end. Primary sources remain available throughout.

Turning back preserves the input. Returning to the walkthrough resumes the current step; changing an input or resetting starts its explanation again. Asynchronous audio loading updates the current step without moving it or losing keyboard focus.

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
| `dist/walkthroughs/` | Plain-language steps, current-input visuals, and independently testable evidence |
| `dist/walkthrough-player.js` | Persistent step controls, progress, accessible transitions, and interruption cleanup |
| `dist/paper.css` | Single-surface card material and whole-card geometry |
| `dist/lessons.js` | Primary references, source annotations, and implementation paths |
| `dist/figures.js` | Original subject-specific schematic drawings |
| `dist/core.js` | Controls, DOM reconciliation, pointer drawing, undo, reset, cleanup |
| `dist/models.js` | Independently testable model and search primitives |
| `dist/demos/` | Learning, planning, signals, vision, and generative examples and their styles |
| `dist/registry.js` | Factory for every catalogue entry |
| `dist/assets/asset-notes.md` | Audio provenance |
| `tests/` | Algorithm correctness and evidence integrity |

An exhibit needs a catalogue entry, registry factory, illustration, concept, walkthrough, and lesson references. Implement its controls with `Demo` and describe the exact local computation in `about.text` and `about.limitation`.

A walkthrough receives the current `Demo` and returns `{steps: [{title, text, visual}], caveat}`. Use three to five focused steps, plain action titles, and a short sentence per step. Reuse the front’s artwork and actual calculations; never mutate its input state or invent missing measurements. The shared player owns all navigation. `Demo.onRender` invalidates cached visuals and refreshes an open back when asynchronous evidence arrives. Pure computation should remain independently testable. Audio and timers need cleanup callbacks.

Step transitions move the diagram and its caption together. Navigation, card edges, and source links stay fixed, keeping the controls easy to find. Keyboard and reduced-motion changes are immediate.

| Element | Role | Starts | Duration | Motion | Relationship |
| --- | --- | --- | --- | --- | --- |
| Current visual and sentence | Lead | 0 ms | 180 ms | 8 px directional fade | Together |
| Previous visual and sentence | Support | 0 ms | 120 ms | Opposite 8 px fade | Overlaps; inert and hidden from assistive technology |
| Step controls, card, references | Static | — | — | None | Anchors the changing explanation |

Rapid navigation cancels unfinished transitions before drawing the next step. The midpoint was inspected in Chromium; the visual handoff and the unchanged controls are the moments to recheck when changing this motion.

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

The review on 15 November 2026 found that adding a separate control for every layer made the experience harder to understand. Repeated introductions, model descriptions, scenario strips, and view switches competed with the examples. The current structure removes those layers. The example and its explanation occupy opposite faces of one card, without expanding the grid or adding a second navigation system. A second review found the static three-step backs too text-heavy and the nested result boxes too digital. A further review found that showing every calculation at once still asked too much of beginners. The current backs guide the reader through one visual action at a time on the same paper surface. The old technical renderers have been removed, so there is one presentation to maintain.

The demos now expose useful cause and effect: teaching spam labels changes a separate message’s classification; different preference weights change rankings; restoration can produce a plausible wrong answer; forecasts respond to their measured inputs; an observation gap leaves tracking dependent on prediction; planning examples show constraints and choices.

Automated checks cover shortest paths, tours, schedules, packing, game search, Sudoku, classification, regressions, learned policies, audio processing, and the integrity of displayed evidence. All **55 tests pass**. Walkthrough checks verify current inputs, real recognition errors, exact training examples, denoising steps, learned decisions, manual schedules, loading states, and honest failure cases.

Browser checks exercised all **129 walkthrough steps** across 1440, 768, 390, and 320 px, with no horizontal overflow or runtime errors. All default walkthroughs fit at 390 × 844. The narrow-phone pass tightened a few captions and stage gaps to fit at 320 × 700. Additional checks cover forward/backward steps, restarting, input changes, unchanged-input resuming, reset and undo, browser Back, keyboard focus, interrupted transitions, reduced motion, asynchronous loading, and playback cleanup. The interaction checks use installed Chromium through Playwright; physical-device Safari was not available.

The motion audit also corrected close-during-entry snapping, stale interactions during exit, reduced-motion hover, keyboard press animation, and toggle-color flashes. Batched drawing updates reduced a four-cell learned-policy stroke from 33.6 ms to a 21.5 ms median under 4× CPU slowdown, with one render per pointer movement. Phone laundry targets now transpose into person columns rather than squeeze ten hours across the screen.

Functional correctness does not establish teaching effectiveness. The next evaluation is a short session with someone who knows ChatGPT but is not technical: let them explore three exhibits, explain how each works, and name a different use for the same idea. Observe whether the example is understandable on its own and whether flipping helps explain the underlying idea.

## Design history

`everyday-grid.html` is the approved 36-item concept study. `catalogue.json`, `concepts.html`, and `preview.html` retain earlier studies; the live app is in `dist/`. The illustrated grid was selected after reviewing [Making Software](https://www.makingsoftware.com/). All drawings in this project are original.

The workspace tracker remains the source of experiment status. A passing build alone does not answer the educational question.
