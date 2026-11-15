# Everyday AI

- Keep the experience as a single illustrated grid with inline interactive demos. Cut taglines, helper text, and secondary labels.
- Preserve the light paper, blue schematics, serif titles, and restrained monospace controls.
- Keep each illustration specific to its everyday subject. Every entry needs a worked lesson and annotated primary references in `dist/lessons.js`; keep the explanation consistent with the actual controls and computation.
- Every catalogue entry must have a working registry factory. Inputs must actually change the computation or visible result.
- Explain the exact model and limitations in “How it works”. Distinguish implemented algorithms, synthetic data, and illustrations from production neural models.
- Keep the app self-contained and browser-local. Do not introduce a model service, analytics, camera/microphone capture, or hosted deployment without a user request.
- Run `npm test` after algorithm changes and check affected interactions in the browser. Preserve keyboard focus, browser history, mobile fit, and audio cleanup.
- Keep README run instructions and findings current. The historical sketches are separate from the application in `dist/`.
- Keep this project synchronized with its existing private GitHub origin. Inspect local changes and fetch before working; commit and push completed, checked task changes before ending the session. Verify local and remote commit IDs match.
- Exclude secrets and local service metadata. Do not force-push, discard unrelated work, change repository visibility, or deploy without explicit authorization.
