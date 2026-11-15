# Everyday AI

- Keep the experience as a single illustrated grid with two-sided interactive example cards. Cut taglines, helper text, and secondary labels.
- Open examples in a focused native dialog without expanding the grid. The front contains the direct interaction; one control at the top turns the whole card over to a visual explanation using the same current inputs, a truthful implementation caveat, and sources. Preserve input state and card dimensions across flips. Do not add introductions, nested explanation modes, preset bars, or duplicate navigation.
- Preserve one warm paper surface, blue schematics, serif titles, and restrained monospace controls. Print controls and diagrams directly on the card; avoid nested result boxes and decorative layers.
- Keep each illustration specific to its everyday subject. Every entry needs a model name, accessible definition, and caveat in `dist/concepts/`, a live renderer in `dist/mechanisms/`, and annotated primary references in `dist/lessons.js`. Show actual computed evidence, including errors. Inspection on the back must not change front-side inputs; asynchronous evidence must refresh an open back. Do not replace missing evidence with invented measurements.
- Every catalogue entry must have a working registry factory. Inputs must actually change the computation or visible result.
- Explain the exact model and limitations in “How it works”. Distinguish implemented algorithms, synthetic data, and illustrations from production neural models.
- Keep the app self-contained and browser-local. Do not introduce a model service, analytics, camera/microphone capture, or hosted deployment without a user request.
- Run `npm test` after algorithm changes and check affected interactions in the browser. Preserve keyboard focus, browser history, mobile fit, and audio cleanup.
- Keep README run instructions and findings current. The historical sketches are separate from the application in `dist/`.
- Keep this project synchronized with its existing private GitHub origin. Inspect local changes and fetch before working; commit and push completed, checked task changes before ending the session. Verify local and remote commit IDs match.
- Exclude secrets and local service metadata. Do not force-push, discard unrelated work, change repository visibility, or deploy without explicit authorization.
