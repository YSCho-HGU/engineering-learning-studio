# FFT 08 deployed mobile student-journey evaluation

**Date:** 2026-12-05
**Production URL:** https://yscho-hgu.github.io/engineering-learning-studio/signals-systems/applications-chirp-stft.html
**Verified published build:** `14940f9dc9aba9cc4fa892a461f9efc7fada97b9`
**Evidence:** GitHub Actions live audit run 47521277846, artifact `fft08-live-mobile-journey` (three screenshots plus `results.json`).
**Protocol:** Chromium Playwright, page viewport height 844 CSS pixels, simulated mobile/touch, three viewport widths and language/theme configurations. Executes forecast → Start/End → verify; frame slider; three comparisons Window/Overlap/Padding → reasoned evidence. Scroll distances are browser-assisted element-in-view adjustments, not literal finger swipe totals.

| Environment | 390 px KO/white | 430 px Mixed/dark | 768 px EN/warm |
| --- | ---: | ---: | ---: |
| Page height (CSS px) | 3891 | 5040 | 3882 |
| Prediction check → time waveform top (CSS px) | 367 | 450 | 258 |
| Prediction check → spectrogram top (CSS px) | 1155 | 1420 | 1400 |
| Top prediction → beginning of comparison section | 1788 | 2216 | 2117 |
| Automated student-journey scroll-displacement sum | 6926 | 8866 | 6700 |
| Scroll from completed evidence back to comparison dropdown, subsequent round | 1040–1048 | 1328–1348 | 963 |
| Graph pair vertical extent from reveal button to bottom of second plot | 724–725 | 948–968 | 993 |
| JS page errors | 0 | 0 | 0 |
| Horizontal overflow | 0 | 0 | 0 |
| Rising chirp prediction, frame sync and all 3 compare assessments | PASS | PASS | PASS |

## Findings by severity

**P0 / high-impact usability:** A learner changes frame near the top, but the spectrogram is 1155–1420 CSS px from the initial check button, so the control and primary evidence are separated. The spectrogram itself has an adjacent slider (a positive change); however the local FFT + waveform + spectrogram are spread over multiple mobile cards.

**P0 / high-impact usability:** When moving from one comparison (after reasoning) to the next type, learners reverse-scroll about 1–1.35k CSS px to find the comparison selector. The reveal/graphs/reason controls form a tall vertical chain. This is repeated three times, making repeated comparisons cumbersome.

**P1 / touch accessibility:** Several apparent button/dropdown targets measure 40 CSS px in height (including prediction, Start/Middle/End, type selector, reveal, reason, verify). The time range element's bounding box measures 16 CSS px high. Actual native slider thumb/hit area may differ; improve effective touch target to >=44 CSS px and test physical drag. Existing no-overflow/legibility checks do not catch this.

**P1 / multilingual height:** Mixed language at 430 px produces a 5040 px document (vs 3891px Korean at 390px). These are not normalized same-language comparisons; height expansion is nevertheless substantial and should be handled by localized control-to-plot layout.

**Positive:** Three independent experiments and live build verification succeed, no JavaScript exceptions, no horizontal overflow, collapsed mobile advanced settings, and synced in-spectrogram frame slider.

## Recommended surgical UI updates (not yet applied to production)

1. Keep the existing numerical engine and prediction gate, but place a compact local FFT/spectrogram evidence preview next to Start/Middle/End controls (or compact mini-spectrum beside prediction); preserve the full four-view explanation below.
2. Move/surface compare-type selection or a compact "Next concept" navigation button adjacent to the final check feedback; scroll to the top of the comparison when moving to the next case. Must not silently reveal next case.
3. Put a succinct computed difference/evidence summary immediately below the reveal action, with both graphs accessible via adjacent controls; keep graphs visible for inspection (avoid auto-hiding outcomes).
4. Fix the root causes of measured 40px controls via late CSS overrides (verify specificity and all 5 themes), and wrap the range control in a 44px or larger touch area while preserving native input accessibility.
5. Extend CI to assert maximum control-to-evidence distance and the cost of round-to-round scrolling, with separate EN, KO and Mixed thresholds. Re-measure baseline and improvements using identical screen sizes and language modes; no overclaim about swipe counts.

## QA status

- Production tested live via CI-hosted Chromium on the verified public Pages build.
- 3/3 student-path scenarios passed and logged measured geometry; screenshots available in associated QA artifact.
- This audit branch includes only tests, documentation and a dedicated QA workflow. **No change to production has been implemented by this audit.**
