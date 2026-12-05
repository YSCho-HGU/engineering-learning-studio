# FFT 05 P0 · Mobile evidence accessibility and education QA
**Date:** 2026-12-05  
**Module:** Signals & Systems / Part C / FFT 05 Sound Fingerprint  
**Evaluation method:** Live published GitHub Pages as baseline vs Playwright-served PR candidate, same viewport/language/theme, Chromium. Reference run: 47528750252 (8/8 pages, zero page errors or horizontal overflow).

## Student-centered design change
- Before revealing sound identity, learners listen to mystery sounds A/B/C, select a hypothesis and save it. The new near-control harmonic visualization remains hidden until this independent prediction.
- At the same sound selection context, a small graphic of **actual FFT-measured normalized harmonic shares h=1…10** appears (no dominant-order answer and no source identity).
- On mobile, the existing harmonic range selection, *Verify spectral evidence* button and gated *Reveal* button are moved alongside the preview. These DOM nodes are moved, not recreated, and use the identical evaluation callbacks.
- The full waveform, original frequency graph, A/B/C harmonic comparison, explanations, and final reflection remain available. A button scrolls to the full graph. On desktop, the previous learning layout is preserved.
- Uploaded recordings are processed by the existing browser-local pipeline; the reference f0 for uploads remains an assumption, not an automatic pitch estimate.

## Measured distances (CSS pixels, not swipes)

| Viewport, language | Hypothesis→first FFT: baseline | candidate | % improvement | Hypothesis→harmonic reason selector: baseline | candidate | % improvement |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 390px, KO | 643 | 268 | 58% | 2303 | 622 | 73% |
| 430px, Mixed | 865 | 370 | 57% | 3093 | 851 | 72% |
| 768px, EN | 610 | 187 | 69% | 2007 | 517 | 74% |

**Interpretation:** Comparing the first available meaningful FFT evidence rather than the exact same-size graph. The original full-resolution chart remains lower in the document. A predicted-versus-true A/B/C identity comparison is not revealed until the student verifies a measured harmonic-range answer.

## Quality gates
- Before/after browser QA: tested 390/430/768, plus 1280 desktop. Verifies gated preview, 10 computed bars, changed values under parameter changes, evidence correctness, reveal, full comparison, no overflow/errors, and mobile 44px touch targets.
- Permanent CI browser test: `tests/fft05-inline-evidence-browser.mjs`, includes independent prediction gate, original reasoning and desktop preservation.
- Existing `tests/ss-sound-fingerprint-browser.mjs`, FFT01–06 student journeys and shared Studio CI continue to apply.
- Do not mark deployed before full PR CI, squash merge, main release gate, Pages publish and live postdeployment smoke.

## Next iteration
A/B/C playback buttons and relative amplitude legend can be assessed under 200% browser text zoom, reduced motion, and real tactile testing. Keep source reveal and harmonic order answer behind appropriate learner actions, and avoid changing the FFT mathematical engine.
