# Audio samples

These clips were synthesized locally with the installed macOS Samantha (English (US)) voice. No recording of a real speaker, remote service, downloaded asset, or installed dependency was used.

Each WAV is mono, 16 kHz, signed 16-bit PCM. Long leading/trailing silence was trimmed and peaks normalized to 0.82. See `audio-manifest.json` for text and exact durations.

The four word clips are samples for a small-vocabulary acoustic matching demonstration, not evidence of a general speech recognizer. `voice-phrase.wav` provides a clean source for mixing with generated noise; subtracting known synthetic noise or applying a filter must not be described as neural speech enhancement.

Local generation required permission to access the system speech service; playback of the resulting files needs no service or permission.
