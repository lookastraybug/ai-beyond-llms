# Everyday AI

Source: [lookastraybug/ai-beyond-llms](https://github.com/lookastraybug/ai-beyond-llms) (private). Hosting remains local.

## Question

Can a minimal interactive canvas help people understand AI beyond LLMs through hands-on everyday examples?

## Run

```sh
cd ai-beyond-llms
npm start
```

Open **http://127.0.0.1:8743/**. Python 3 serves the page; Node is needed only to run the test suite. No dependency installation, model service, API key, build step, microphone, or camera is required.

```sh
npm test
```

The deployable application is entirely inside `dist/`. Its native JavaScript modules, SVG illustrations, and audio samples run in the browser. The host serves the same files without compilation.

## Experience

A single page contains 36 everyday entry points, each with a playable demonstration. Selecting a tile opens its demo immediately beneath that grid row. Changing controls computes a new output. Close or Escape returns focus to the tile; browser Back and Forward work. Choices survive closing and reopening during the current page session. Reloading resets them. A URL fragment, such as `#handwriting`, opens an exhibit directly.

The overview preserves the accepted Making Software–inspired direction: a light paper surface, original blue schematic drawings, serif titles, quiet rules, and six, four, or two columns. There are no promotional sections, taglines, filters, or category labels. Each illustration depicts its everyday subject with original blue linework. An opened exhibit presents its premise, controls, and live evidence together. Three disclosures provide a concrete walkthrough, the exact method and its limits, and annotated primary sources. Related examples link directly to one another. Source-code links point to this private repository.

These are **36 examples, not 36 mutually exclusive kinds of AI**. They cover recognition, recommendation, clustering, acoustic matching, prediction, anomaly detection, search, constraints, reinforcement learning, and non-language image generation. Symbolic methods and learned methods both belong in the collection; ordinary signal processing and authored illustrations are explicitly identified where used.

## Implementation map

| File | Responsibility |
| --- | --- |
| `dist/app.js` | Grid, inline panel, focus, browser history, and session state |
| `dist/catalogue.js` | Current titles, example context, and actual implemented methods |
| `dist/lessons.js` | 36 worked examples, comparisons, implementation paths, and annotated primary references |
| `dist/figures.js` | Original schematic grid drawings |
| `dist/core.js` | Accessible controls and DOM updates that preserve active inputs |
| `dist/models.js` | Search, classification, regression, reinforcement learning, and signal primitives |
| `dist/registry.js` | One demo factory for every catalogue entry |
| `dist/demos/learning.js` | Recommendations, groups, handwriting, spam, visual matching, ranking |
| `dist/demos/signals.js` | Audible examples, forecasts, anomalies, persistent change |
| `dist/demos/planning.js` | Routes, packing, schedules, games, constraints, learned policies |
| `dist/demos/vision.js` | Tracking, segmentation, OCR, occupancy, pose-based control |
| `dist/demos/generative.js` | Conditional repair, iterative generation, example-based enlargement |
| `dist/assets/asset-notes.md` | Audio provenance |
| `tests/models.test.mjs` | Algorithm invariants and catalogue coverage |

To add an exhibit, add its catalogue entry and registry factory, implement the interaction with a `Demo`, and describe the actual computation in its `about` metadata. Add its illustration and a `lessons.js` entry with three concrete steps, a takeaway, a related exhibit, annotated primary references, and the implementation path. References belong in `lessons.js`; their descriptions must distinguish the local model from a broader application. Register cleanup callbacks for audio or any future background activity. Keep pure model logic independently testable.

## Teaching scope

The models calculate locally and use small synthetic datasets or authored examples. They make cause and effect inspectable. They are not replicas of commercial systems.

- Routes use A*, deliveries use exact tour search, layouts and schedules use backtracking constraints, and the game opponent uses minimax.
- Spam learns word counts from labels. Predictions fit a regression to synthetic observations. Digit and acoustic classifiers compare real input features against stored examples.
- The robot, game character, and thermostat learn policies through simulated rewards and Q-learning.
- Image repair and generation use a probability model over eight patterns. They illustrate inference and iterative denoising without downloading a neural network.
- Tracking uses simulated detections. Pose control starts with generated landmarks. Neither runs camera inference.
- Voice filtering has access to the clean recording's average spectrum. Music isolation uses known synthesized stems. These demonstrate an input/output relationship and are explicitly labeled as illustrations, rather than claimed neural inference.
- Recycling policies, purchase histories, water use, travel times, and occupancy scenes are fictional. No real-world operational decisions should be inferred from their outputs.

User-entered text and preferences remain in page memory. There is no analytics, upload, persistence service, or external model call. External reference links open only when selected.

## Verification and findings

The first implemented version was checked on 15 November 2026:

- Every one of the 36 entries opened on desktop and at 390 px width without a demo error or horizontal page overflow. The receipt view also fit at 320 px.
- Browser checks exercised the primary controls across the collection. Additional checks covered digit changes, a game move and reply, blocked routes, audible playback controls, generated output, reconstruction alternatives, and the model disclosure.
- Closing and Escape restored the originating tile's focus. Browser Back reopened the previous exhibit with its state preserved.
- The accepted grid and implemented desktop layout were inspected side by side. The original illustrations, title hierarchy, palette, and grid structure are preserved.
- Fourteen automated checks cover all 36 factory mappings, shortest routes, exact tours, feasible schedules, collision-free packing, an unbeatable full-depth game opponent, valid Sudoku, fitted regression, digit and text recognition, learned navigation, FFT round trips, reconstruction evidence, and acoustic classification.

Browser testing exposed a repeated-control focus issue and excessive noise sensitivity in the sound classifier; both were corrected. Teaching effectiveness has **not** been established by these functional checks.

The next useful evaluation is a short session with someone who knows ChatGPT but is not technical: ask them to explore three exhibits, describe how the approaches differ, and suggest one everyday use for each. Observe whether the examples make sense before opening the explanation.

## Polish review — 15 November 2026

The review found three main weaknesses: reused abstract illustrations made different examples look alike; results often lacked visible evidence; and broad references did not explain their relationship to the local model.

- Replaced the catalogue artwork with 36 distinct subject-specific SVG drawings. Kept the paper surface, blue schematics, serif titles, and single grid.
- Reworked the inline panels with a clear title and premise, grouped controls, a dedicated result surface, and expandable reading. The 36 examples now have 108 concrete walkthrough steps, takeaways, related examples, and 37 annotated citations across 27 primary references.
- Added live feature comparisons for recommendations and visual matching, photo-cluster connections, competing digit templates with mismatch pixels, word-count evidence, image-quality score contributions, repair probabilities, and denoising stages. Charts now show numerical axes, and forecast charts mark the selected time.
- Corrected catalogue descriptions that implied unimplemented features or production neural models. Removed the old unannotated reference list. The actual computation and limitations remain explicit in every exhibit.
- Fixed a mismatch between the tracking wall and the detection interval. Failed audio downloads now clear their cached failure, allowing reopening to retry.
- Browser checks opened all 36 exhibits at 1440, 768, 500, 390, and 320 px, with no page or panel overflow or runtime errors. Controls changed rendered state in all 31 demos with input parameters. Separate checks covered recommendation updates, digit candidates, fully hidden repairs, related-example navigation, browser Back, preserved state, and close/Escape focus. Additional checks verified music, pantry and puzzle controls, denoising stages, all eight repair candidates, audio stop/close cleanup, and a failed-download retry.
- Sixteen automated tests cover the existing algorithms and new evidence integrity: hidden original pixels cannot leak into repair probabilities, and displayed probabilities and distances are valid.

This verifies the implementation and presentation. It does not establish whether a nontechnical reader learns the distinctions; the user study described above remains the next evaluation.

## Design history

`everyday-grid.html` is the approved 36-item concept study. Its description-only panels have been superseded by the demos in `dist/`. `catalogue.json` is the historical concept export; edit `dist/catalogue.js` for the live application.

`concepts.html` and `preview.html` retain the earlier Atlas/Everyday comparison. They are not part of the deployed site. The user chose Everyday, removed the ASCII/dot-matrix restriction, and selected the illustrated grid after reviewing [Making Software](https://www.makingsoftware.com/). All drawings in this project are original.

The workspace tracker is the single source of experiment status. Building the page does not by itself resolve the educational question.
