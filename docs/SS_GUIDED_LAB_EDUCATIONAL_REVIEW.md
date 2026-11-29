# Signals & Systems Guided Lab — educational review of Chapters 1–8

## Scope and learner perspective

Audience: second-year engineering students who have basic calculus and introductory signals experience. Review date: 2026-11-29. Keep experiments self-directed, short, and mathematically grounded, without requiring a student to infer which control affects which graph.

The review uses a five-stage learning sequence:

1. **Predict:** Form a specific hypothesis before touching the controls. Do not reveal a final answer in the prediction prompt.
2. **Change:** Vary exactly one factor first, while identifying which other factors remain fixed.
3. **Observe:** Read the graph labels, compare appropriate traces, and distinguish the selected contribution from a total or reference curve.
4. **Explain:** Link the observed result to a specific mathematical term, constraint or transform property, rather than describing only its appearance.
5. **Check:** Answer a related question or test a second setting to determine whether the explanation generalizes.

## Changes implemented

- Added 62 lesson-specific **Try this / 이렇게 조절해 보세요** prompts, one for every experiment in Chapters 1–8.
- Added 62 paired **Look for / 여기를 관찰하세요** prompts, with English, Korean and English-first Mixed presentation, placed immediately after the current controls and associated graph region.
- The new helper is progressive enhancement. It does **not** alter parameters, numeric samples, current experiment, charts, math rendering, grading or localStorage.
- Chapter 2–4 guided derivations now use the current localized control labels directly, show why settings must match the graph, and provide an explicit interpretation checkpoint. Step playback and navigation labels follow the selected language.
- Refined existing Chapter 5 and 7 explanatory copy: continuous-time sided signals are not “sequences”; an ADC anti-aliasing example explicitly separates 25 Hz desired and 140 Hz interfering components; ZOH is compared to sinc interpolation in the time domain without implying an unshown spectrum.

## Chapter-specific conceptual priorities

| Chapter | Distinction students should articulate |
|---|---|
| 1 | Physical time t versus sample index n; finite observation versus energy/power classification |
| 2 | A single convolution product versus its running sum and full output; finite support versus output length |
| 3 | Fourier coefficient magnitude versus coefficient sign and phase; Gibbs overshoot height versus width |
| 4 | Signed X(jω) versus nonnegative |X(jω)|; temporal compression versus spectral broadening |
| 5 | Algebraic Laplace expression versus ROC and sidedness; pole location versus stability condition |
| 6 | DT frequency 2π periodicity versus analog aliasing; window leakage versus zero-padding display density |
| 7 | Sampling versus quantization; original analog waveform versus matching sample values and finite sinc approximation |
| 8 | Algebraic Z transform versus its ROC; time-domain impulse-response absolute sum versus pole/ROC clues |

## QA completed and not yet completed

Source-level verified:
- Exactly 62 authored bilingual action/observation pairs across 8 chapters.
- No missing script references in Chapter 1–8.
- Shared Guided controller and coaching script syntax compiles.
- Existing locale guard and 407×3 locale pair tests pass.

Browser QA still required:
- Each experiment: verify the correct prompt follows navigation or selecting a new lesson.
- Check prompts are adjacent to controls/plots at desktop and mobile widths, without increasing graph containers or obscuring interactive controls.
- Switch ENG / 한국어 / Mixed mid-experiment without resetting sliders or play state.
- Confirm MathML/LaTeX, graphs, axes, tooltip/legend state and step play/pause are unchanged.
- Test light and dark themes and keyboard focus.

The unused legacy independent repository remains untouched. Changes are isolated in the integrated Studio PR branch until release gates pass.
