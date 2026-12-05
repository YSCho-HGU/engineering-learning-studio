# FFT 01–07 mobile UX comparative evaluation against FFT 08

**Evaluation date:** 2026-12-05  
**Live baseline:** https://yscho-hgu.github.io/engineering-learning-studio/  
**Production release at evaluation:** `8b64fd26c689576bd607aa98f0e55e2348325e67` (previously verified by Pages postdeploy QA)  
**Evidence:** Chromium Playwright, published HTML/JS, 390px KO / 430px Mixed / 768px EN, student prediction reveal performed where applicable. Repeatable test: `tests/fft01-08-live-mobile-ux-audit.mjs`; successful final 24-case audit run 47526914957 (and preliminary run 47526435559).

## Comparison and limitations

The positions are **document-coordinate differences in CSS pixels**, not counts of physical finger swipes. "First evidence" means nearest available *measured* graph after the first independent prediction gate. FFT08's nearest evidence is its deliberately compact inline preview; full spectrogram remains farther down. Other FFT modules often measure the original full chart; comparison is intentional *time to first observational feedback* rather than equivalence of graph sizes. Language and width both change in the two columns, so their height ratio is not a controlled language-only effect.

| FFT | 390px KO page height | 430px Mixed page height | First observation from chosen control (390px KO / 430px Mixed) | First graph → selected evidence/check (390px KO / 430px Mixed) | Educational / UI finding |
| --- | ---: | ---: | ---: | ---: | --- |
| 01 · Sample Data | 3457 | 4439 | 539 / 664 | 799 / 1005 | Strong 5-step prediction gate; current controls and original time/frequency plots separated |
| 02 · Resolution | 3244 | 4277 | 988 / 1306 (guide panel → revealed comparison) | 625 / 776 (comparison → phase action) | Phase-sensitive predict→compare→explain flow; compact local paired plots can reduce vertical navigation |
| 03 · DFT vs FFT | 3476 | 4634 | 324 / 393 | 1656 / 2165 | Three tabs with different aims; local evidence check far from original plots |
| 04 · DTMF | 3102 | 3831 | 407 / 447 | 1159 / 1522 | Good correct prediction→decode gate; move low/high peak evidence toward keypad |
| 05 · Sound Fingerprint | 4688 | 6305 | 1408 / 1841 | 1846 / 2424 | Longest control→visual distance; keep audible A/B/C and compact spectra together |
| 06 · Real Data | 4792 | 6466 | 836 / 1005 | 2484 / 3307 | File/demo→plot→unit/meaning verification spans a tall page; segment evidence should be local |
| 07 · 2D Image | 4108 | 4953 | 873 / 1137 | 2072 / 2449 | Image, spectrum, mask and reconstruction conceptually rich; show stage-specific key pair in the near-action panel |
| 08 · STFT reference | 4111 | 4943 | **156 / 157** | **183 / 239** | Inline computed FFT/ridge and adjacent reasoning; verified mobile-first baseline |

**FFT02 measurement note:** The dynamic prediction selector is replaced after the student's prediction, so the analysis uses the persistent guide-card top. Its revealed A/B comparison starts 988px below it at 390px KO, and 1306px below at 430px Mixed. These are panel-top-to-evidence distances, not individual-button distances. All 24 live page/width/language cases passed in the final audit run 47526914957.

## Touch-target review

Visible primary controls should offer at least **44 × 44 CSS px effective hit areas** (a project usability target, not a claim that WCAG 2.2 AA requires exactly this size). Existing controls frequently measure only 40px high; several raw range inputs measure 16–30px. FFT08 already passes this target for its lesson-specific controls, with an occasional 40px shared path summary outside the lesson.

Examples measured after the appropriate reveal (390px KO): FFT01 six undersized main controls, FFT03 fourteen, FFT04 twenty-four, FFT05 nineteen, FFT06 twenty-three, FFT07 seventeen; FFT08 one shared summary. Counts include multiple content stages and may vary with open/closed details and language; only currently displayed controls are counted in the latest script.

Across the completed live QA checks, no horizontal overflow or JavaScript page exceptions were observed for any of the seven module types measured.

## Recommended redesign order

**P0 · FFT05 (Sound Fingerprint)**

- Keep A/B/C playback, prediction, selected sound and short calculated harmonic evidence in one compact learner region.
- Small spectrum/harmonic signature should reflect actual current sound and parameters; retain full-size graphs farther down.
- Do not reveal identification before independent guess. After verification offer one-tap *next sound*.
- Target first evidence within 350–450px and explanation choice near the evidence.

**P0 · FFT06 (Real Data)**

- Group input origin, `fs` known/unknown interpretation and active segment selector with a compact spectrum preview.
- When switching segment A/B, show the paired spectra close to the selection controls; preserve full graphs and detailed tables.
- Keep upload privacy and numeric semantics; do not infer Hz when `fs` unknown.
- Add one-tap *next interpretation* after successful reasoning; avoid auto-revealing solutions.

**P0 · FFT07 (2D Image)**

- Stage 1: original image + 2D FFT, stage 4: spectrum mask + reconstructed image close to controls.
- Stages 2/3: display only the pair relevant to the current hypothesis; leave complete pipeline as optional detailed proof.
- Add guided next-stage scroll correction, and 44px stage/tab/slider targets.
- Preserve orientation symmetry, convolution kernel equivalence and independently verified predictions.

**P1 · FFT03 and FFT04**

- FFT03: Keep three tabs but localize one simple DFT/FFT difference metric and selected butterfly evidence immediately beside each step; do not conflate DFT=FFT numerical equality with runtime speed.
- FFT04: Combine the two measured frequency peaks with low/high evidence selectors, then keypad and correctness feedback. Ensure decoding is a two-step student inference, not an automatic answer reveal.
- Apply scoped 44px touch-target CSS and verify desktop nonregression.

**P2 · FFT01 and FFT02**

- FFT01: Retain the strong 5-step prediction sequence and unknown/known fs distinction. Use a tiny current bin/value evidence card near the changing sample and verification controls and improve tap sizes.
- FFT02: Keep three independent discoveries with actual same-source comparisons. Prefer a two-graph compact evidence summary, immediate `N,T,fs/N,fs/M` values and nearby rationale; do not redundantly add another guided flow.
- Ensure a reset invalidates stale evidence, and language/theme changes preserve the current stage.

## Common QA/release acceptance

1. Independent prediction and withheld evidence preserved before reveal; no premature answers.
2. Original numerical FFT/2D FFT core unchanged and existing regression suites pass.
3. 390/430/768 desktop/mobile test and EN/KO/Mixed, 5 themes.
4. Main controls and native range input *effective* boxes >=44px; keyboard focus retained.
5. Control→first meaningful result target <=450px **where a concise near-control preview makes pedagogical sense**. Keep full-resolution graph, with local next action adjacent to verification.
6. No graph title, axis, legend, math clipping, horizontal overflow, or stale values after setting changes.
7. Measure paired baseline→candidate in identical language, viewport, theme; store screenshots and output JSON.
8. Full Studio CI, main release gate, Pages deployment, postdeploy live-site QA before marking *deployed*.

## Status

This is a **comparative evaluation**, not an implementation or production release. Changes to FFT01–07 are recommendations only; the published FFT01–08 modules have not been altered by this audit branch. Follow-up should implement P0 by module, rerun actual learner paths, and then roll out a compact shared touch/accessibility style with protected desktop behavior.
