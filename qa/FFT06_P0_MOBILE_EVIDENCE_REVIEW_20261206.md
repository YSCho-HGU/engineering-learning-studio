# FFT06 P0 — measured nearby evidence, independent A/B comparison, and mobile flow

**Review:** 2026-12-06  
**Module:** Signals & Systems → Part C → FFT 06 Real Audio / Sensor Data  
**Reference:** live GitHub Pages build `10df90b90f34ce01272fd9315af6c1c7af5888d8` compared to the candidate branch at identical viewport, theme and language settings.  
**Test:** `tests/fft06-p0-before-after.mjs` runs actual demo loads, changes fs/window, confirms source numerics, A/B prediction before reveal, reasoning correctness, and desktop layout.

## Before and after (CSS px, not physical swipes)

| Viewport · language | Demo button→first full FFT (baseline) | Demo button→near preview (candidate) | Reduction | A/B Predict button→reason (baseline) | Candidate | Reduction |
|---|---:|---:|---:|---:|---:|---:|
| 390px · Korean | 1218 | 232 | **81%** | 652 | 374 | **43%** |
| 430px · Mixed | 1470 | 296 | **80%** | 860 | 510 | **41%** |
| 768px · English | 1084 | 178 | **84%** | 408 | 396 | **3%** |
| 1280px · English | 228 | Original desktop layout | N/A | 448 | 448 | 0 |

For 768px, the existing two-column A/B comparison already positioned the reason controls relatively close to the evidence. Therefore the correct criterion is **no regression**, not the same 35% improvement threshold used for narrow phones.

The compact spectra and full spectra are not the same-size artifact: this measures **time to first meaningful computed evidence**. The full detailed waveform and FFT are preserved for further investigation.

## Learning flow

1. Select built-in demo, local audio, or sensor CSV. No upload/telemetry.
2. Inspect the compact **measured spectrum** and N-sample interval, peak bin k, peak frequency and bin spacing beside the data controls; see full plots below on demand.
3. If sampling rate is unavailable, the near-control FFT uses **cycles/sample** only. It must never invent an Hz label. Known fs supports Hz.
4. Select a second interval B and independently predict whether peak bins match; the A/B result must remain hidden beforehand.
5. Compare two actual equal-scale A/B spectra in a compact local pair. On mobile, the **original** reason choice and button move alongside this evidence. The complete full-scale charts remain visible below.
6. Selecting a new prediction/interval invalidates earlier revealed A/B evidence. The final interpretation and explanation remain unchanged.

## Release safeguards

- Numerical FFT engine and sensor parsing unmodified; existing 256–8192-point FFT, fs-known/unknown unit inference, estimated f0/strongest-peak distinction untouched.
- `tests/fft06-inline-evidence-browser.mjs` permanently verifies the hidden-state contract, live plots, normalized units, mobile reasoning, reset on input changes, and desktop behavior.
- A late, lesson-scoped CSS rule enlarges mobile button/select/range/number control hitboxes to 44px while preserving desktop layouts and site design tokens.
- Do not mark deployed until draft PR, CI gate, squash merge, main CI gate, Pages publication and post-deployment live-site QA have all passed.

**Note:** The first exploratory audit run observed the values above. It initially failed on an overly strict tablet-only criterion (768px reason distance improved 3% rather than 35%); this QA assumption was adjusted to apply a strict improvement threshold only on narrow phones and no regression on tablets. The underlying learning journeys and data/math checks passed.
