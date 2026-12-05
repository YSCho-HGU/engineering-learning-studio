# FFT 01–06 student journey audit (2026-12-05)

## Scope and status
Reviewed the active shared learning bridge, current curriculum contract, mathematical QA notes, and latest FFT06 two-interval comparison commit. This is a **source-and-regression-evidence audit**, not a claim that every live page was manually operated today.

## P0 — next action
- Verify that prediction precedes reveal for every module.
- Require *relevant native calculation and actual observation* for completion; current shared bridge counts any trusted button click or parameter change, which is weaker than mastery evidence.
- Test FFT06 A/B selections against actual two FFT spectra; preserve new shaded A / outlined B waveform overlays, and invalidate previous answers after data change.
- Confirm dark/light theme cards, graph axes/legend, responsive breakpoints and no horizontal overflow in a new Chromium run.

## P1 — delivered in this branch
- Add a concise bilingual **prior-knowledge transfer statement** to each of the seven existing learning pages. Labs 01–06 now explicitly build samples → resolution → algorithm → DTMF decoding → harmonics → real-world data interpretation. Image FFT (07) receives a one-dimensional-to-two-dimensional transfer note.
- Keep the existing native computational engines, sample data, reset controls, audio, language mode and theme CSS unchanged.
- Strengthen the existing Node contract to require English and Korean transfer statements on all seven pages.

## Prioritized student trial matrix
| Module | Student action | Check for understanding | Highest remaining risk |
| --- | --- | --- | --- |
| 01 | Keep x[n] fixed, toggle known fs | X[k] unchanged; Hz requires fs | Native result stale when fs changes |
| 02 | Increase N, then 4× pad with N fixed | T and grid spacing not conflated | Student cannot tell which variable changed |
| 03 | Direct DFT then butterfly and growth | Complex X[k] matches | Graph complexity obscures main concept |
| 04 | Listen to hidden key, select row + column peaks | Justify key from two bands | Peak revealed before meaningful prediction |
| 05 | Hold f0, compare sound models and harmonic proportions | Distinguish modeled sound from source identification | Sound labels imply genuine instruments |
| 06 | Demo then local data with known/unknown fs, compare intervals A/B | Determine when global FFT obscures time-local change | Two-window state/feedback drift |

## UI checks to run on desktop and mobile
- Five themes, three language modes; user-selection persistence during navigation
- 390px and desktop; graph/card overflows, proper scroll and focus
- Controls near relevant visualization, discoverable reset, valid labels and nonblank plots
- Dynamic equations after changes, KaTeX failures, console/page errors
- Audio-upload CSV permission/validation cases

## Release safety
Do not merge or claim deployment on static checks alone. Run `node tests/ss-fft-learning-contract.mjs`, `node tests/fft-content-invariants.mjs`, `node tests/ss-fft-learning-browser.mjs` and the existing FFT06-specific browser regression; inspect CI statuses and deployed pages separately.
