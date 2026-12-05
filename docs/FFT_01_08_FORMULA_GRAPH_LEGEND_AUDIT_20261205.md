# FFT 01–08: Formula, Chart-Axis and Legend Consistency Audit

Scope: FFT 01–08 pages and their JS computational/plot helpers on branch `improve/fft08-mobile-guided-flow-20261205`. Source-level review completed 2026-12-05. This is **not** confirmation of visually passing all browser/OS/language permutations.

## Audit rules

1. **Units**: a frequency axis uses `Hz` only when `fs` is known. Otherwise show `k` or `cycles/sample`. Image frequency is `cycles/pixel` or FFT spatial-bin indices (cycles/image).
2. **Axes versus formulas**: `f_k=k fs/N` for N-point FFT, `fs/L` original STFT frame-bin grid, `fs/M` padded FFT evaluation-grid, `H/fs` STFT hop interval, `L/fs` observation time. A plotted peak location must not be mistaken for a guaranteed resolved analog frequency.
3. **Amplitude versus power**: normalized one-sided amplitude must not be labeled raw `|X[k]|`. The FFT08 heatmap uses relative magnitude `20 log10(|X|/max|X|)` dB; it is **not** a calibrated power spectral density.
4. **Plots and explanatory text**: signal settings must drive descriptions, axes, numbers and markers. The FFT08 comparison now derives all displayed duration/grid/hop metrics from computed analyses, never from a fixed 512 Hz story.
5. **Independent evaluation**: predicted answers precede reveal; changing a controlled parameter invalidates old evidence. English, Korean and Mixed should preserve the same numerical meaning.

## Module review

| Module | Plot / equation interpretation | Finding / implementation |
| --- | --- | --- |
| FFT01 | Time `n`, normalized `k/N` cycles/sample, optional known `k fs/N` Hz; one-sided amplitude versus raw DFT magnitude | Formula and conditional units checked; no change to core |
| FFT02 | Acquired `N`, observation `N/fs`, unpadded grid `fs/N`, padded display grid `fs/M`; one-sided amplitude | FFT02 graph-axis labels localized; previous bin-grid terminology clarified |
| FFT03 | DFT and FFT identical complex `X[k]`; Hz labels only relabel with specified `fs`; `fs/N` | Explicit bin spacing `fs/N` already corrected in previous Q3 |
| FFT04 | Two DTMF peaks in Hz, sampling `fs=8000`, `fs/N` | A misleading statement equating finer bins with guaranteed discrimination was changed; peak resolution depends on acquired record, window and leakage |
| FFT05 | Synthesized harmonic peaks in Hz, harmonic index `h`, relative amplitudes/share; same `f0` need not imply same timbre | Time/frequency/harmonic bar-chart axes localized EN/KO/Mixed |
| FFT06 | Unknown `fs`: dimensionless normalized frequency `cycles/sample`, known `fs`: `Hz`; time index versus seconds | Waveform and spectrum axis localization corrected; the unknown-`fs` branch remains dimensionless |
| FFT07 | Spatial frequency indices (`u,v`) versus cycles/pixel; symmetric peaks for real image, full complex filter versus displayed log magnitude | Checked pipeline stage notes, symmetry and normalized kernel-magnitude semantics; maintained existing code |
| FFT08 | `L/fs`, `H/fs`, `fs/L`, `fs/M`; full FFT, local FFT, relative STFT dB spectrogram; rising/falling/step pattern | Graph time/frequency/amplitude axes localized; relabeled power-vs-magnitude formula; all comparison labels derive from live numeric analysis |

## Source corrections in this audit pass

- `ss-app-chirp-stft.js`: dynamic EN/KO/Mixed axis labels on waveform, spectra, spectrogram, and comparison; formula #4 caption describes *relative STFT magnitude (dB)*, not unqualified power.
- `ss-app-fft-resolution.js`: localized both plot axes while keeping Hz and `n` units explicit.
- `ss-fft-upload.js`: localized time/frequency plot axes, preserving Hz-only-if-known.
- `ss-sound-fingerprint.js`: localized waveform and harmonic fingerprint plots.
- `ss-fft-study-path.js`: separated bin-spacing arithmetic from strong statements about intrinsic frequency resolution in the FFT04 transfer answer.
- `tests/fft-01-08-formula-axis-contract.mjs`: static cross-module contracts plus numerical FFT08 invariants at fs=512/1024.
- `tests/fft08-tradeoff-browser.mjs`: expanded with graph axis language and magnitude-dB caption assertions.

## Release gate

Run `node tests/fft-01-08-formula-axis-contract.mjs`, then the FFT01–08 Playwright suites including `tests/fft08-tradeoff-browser.mjs` in CI. Inspect desktop (1366px) and mobile (390px), all language modes, all theme modes, KaTeX rendering, axis clipping/overflow, scroll distance and graph redraw after changing settings. Compare the complete numerical traces with canonical FFT implementations. Only mark deployment complete after PR merge, CI success, Pages deployment and testing the deployed URL.

**Status:** Source patches and regression test authoring complete. Browser execution, full render QA, merge, and production deployment are **not complete**.
