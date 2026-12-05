# FFT 01–08: Frequency Grid, Zero Padding, Resolution Audit

Audit date: 2026-12-05. Source: `improve/fft08-mobile-guided-flow-20261205` (PR #56). This is a source-level audit, **not a completed live browser QA or production release**.

## Uniform terminology

| Symbol | Definition | Interpretation |
| --- | --- | --- |
| `fs` | samples per second | Physical Hz available only if sample rate is known |
| `N` | number of actually acquired 1D signal samples | Observation time `T=N/fs` |
| `L` | measured samples in each STFT frame | STFT observation duration `Tw=L/fs` |
| `M` | FFT length after zero padding | `M>=N` for a padded single-record DFT; `M>=L` for STFT |
| `fs/N` | unpadded N-point DFT bin interval | Nominal acquired-record grid, not a universal resolving guarantee |
| `fs/L` | unpadded STFT frame bin interval | Frequency grid associated with the measured frame duration |
| `fs/M` | padded FFT display/evaluation grid interval | Not new physical resolution |
| `H` | STFT hop in samples | Analysis-instant spacing `H/fs`; overlap changes density, not `L/fs` |

**Scientific caveat:** two-tone discrimination depends on duration, window main-lobe width, sidelobes/leakage, noise, separation, and analysis method. Do not equate nominal grid spacing `fs/N` or `fs/L` with a guaranteed separation threshold. Zero padding samples the same finite-record DTFT at more frequency coordinates. It can refine a displayed peak estimate, but cannot independently add information or overcome the intrinsic limit of the recorded data. Windowing also affects the measured spectrum and should not be described as merely changing the graph decoration.

## Module-by-module review

| FFT | Exercise | Audit result and required interpretation |
| --- | --- | --- |
| 01 | Sample Data FFT | `k/N` cycles/sample; `k fs/N` Hz only with known `fs`. `fs/N` is unpadded bin spacing. Terminology clarified in common study-path text. |
| 02 | Resolution, Leakage, Zero Padding | Real `N` determines `N/fs`; `M=N*padding` changes only `fs/M`. Two-tone resolvability is not guaranteed by bins. Two distinct grid labels made explicit. Existing independent discovery already makes learners compare unchanged `N` with `M` increased. |
| 03 | DFT vs FFT | DFT and FFT of identical samples and `N` compute the same complex coefficients. Changing only supplied `fs` relabels Hz, not the DFT values. Metric explicitly relabeled `fs/N` to distinguish it from physical resolution. |
| 04 | DTMF | `fs/N` is the FFT grid for a window containing tones that need not coincide with bin centers. A smaller `N` widens the grid. Do not claim that exact bin placement is required to identify a tone. |
| 05 | Sound Fingerprint | `fs/N` describes the grid; harmonic spacing depends on `f0`. Neither a peak's position nor the grid alone uniquely identifies the sound source. |
| 06 | Real-data FFT | If `fs` is unknown, `k` or cycles/sample remains valid; Hz cannot be inferred from sample values alone. Displayed `fs/N` requires verified `fs`. |
| 07 | 2D Image FFT | Image frequency units are cycles/pixel, not Hz. A 2D image mask is distinct from the padded 1D FFT display grid. Spatial convolution equality requires consistent boundary rules. Image *pixel resolution* is not synonymous with spectral frequency resolution. |
| 08 | Chirp / STFT / Spectrogram | Separate `L/fs`, `H/fs`, `fs/L`, and `fs/M`. Three comparison kinds now use the same sampled source: length (`L=64/256`), overlap (`H` changes at `L=128`), padding (`M=128/256` at unchanged `L=128, H`). Dynamic explanations replace hard-coded 512-Hz numbers. |

## Changes included in PR #56

- `ss-app-fft-resolution.js`: precise labels for `fs/N` and `fs/M`.
- `ss-app-dft-fft-simple.js`: DFT/FFT bin spacing explicitly `fs/N`.
- `ss-fft-study-path.js`: avoid interpreting a finer FFT grid as physical separation.
- `ss-app-chirp-stft.js`: computed comparisons, measured values, and context-specific dynamic explanation for any valid selected `fs`.
- `fft08-tradeoff-browser.mjs`: zero-padding invariants, independently checked prediction, and sampling-rate-dependent explanatory text.

## Release gate: required before production

1. Run all FFT 01–08 browser suites, especially `tests/fft08-tradeoff-browser.mjs` and `tests/fft08-mobile-guided-browser.mjs`.
2. Validate 390px/768px/1366px, EN/KO/Mixed, all shared themes, math rendering, and graph visibility.
3. Change `fs` away from defaults and verify displayed `fs/N`, `fs/L`, `fs/M`, time duration, and `H/fs` match the actual computation.
4. For padding, verify identical acquired samples, frame timestamps, `L`, `H` and observation duration while `M` and display-grid intervals change.
5. Verify no false physical-resolution claim is shown in teacher prompts, student hint, computed observation, legend, and feedback.
6. Confirm CI, merge, GitHub Pages publish, then test the deployed URL before declaring deployment complete.

This audit does not certify execution of the tests or mobile browser acceptance.
