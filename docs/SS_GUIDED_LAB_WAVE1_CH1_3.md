# Guided Lab Wave 1 — Chapters 1–3

**Development scope:** 2026-11-30. This is an additive layer built on PR #20, not a production deployment.

## Coverage

- Chapter 1: **9/9 lessons** (CT/DT, elementary signals, time mapping, CT/DT periodicity, energy/power, system properties, even/odd, operations, sensing).
- Chapter 2: **8 new lessons** (impulse decomposition, support, CT overlap, causal exponential, RC, moving average, LTI interconnections, stability); the existing **dtflip** reference lesson remains in its own six-stage implementation.
- Chapter 3: **6 new lessons** (harmonics, pulse train, shift/phase, DTFS, harmonic filter, jump midpoint); the existing **gibbs** reference lesson remains unchanged.

Total: **23 newly augmented lessons**; **25/25 lessons** in Chapters 1–3 now have a six-stage learning model when counted with the two existing reference labs.

## Design policy

For each lesson, show one specific prediction/variable focus before its controls and one explanatory/misconception/transfer card after its actual plots. The latter uses a new numeric or conceptual case, three alternatives and targeted reasoning. The source is deliberately **non-invasive**: controls, plot calculations, saved chapter state, and guided derivation remain intact.

The first-generation Wave 1 transfer cards do **not** render separate computed graphs for every lesson: they explicitly refer learners back to the native plot and governing equation. This is a conscious difference from the three Wave 0 exemplars, whose independent verification plots require more specific visualization.

## Educational QA concerns

1. Mathematical correctness of the 23 item-specific answers and explanation text, particularly domain and index distinction.
2. Chapter 1 currently has native Predict/Change/Observe/Explain step controls. The new prompts must complement rather than duplicate those steps.
3. Chapter 2/3 have existing derivation panels and native Check Yourself. Avoid labeling redundant checks as independent learning outcomes.
4. Verify 390px viewport layout, keyboard radio selections, three language modes and no extra horizontal scrolling.
5. Verify no change to existing slider values, graphs or navigation; do not use the new content to override current numerical state.
6. Rollout acceptance must follow the Wave 0 rubric (>=85/100 per lesson, math >=23/25, no critical failures). **Do not claim this threshold has already been met** without a substantive review.
7. Wave 1 source code and automated checks do not replace a student usability trial.

## Automated regression

`tests/ss-wave1-guided-browser.mjs` covers **23 lessons × 3 language settings × 2 screen widths = 138 scenarios**, checking the correct active lesson, exactly two added cards, multilingual text, three choices, correct answer feedback, retained plot elements and horizontal overflow. Browser failures must be repaired before merging. The broad S&S existing suite and Wave 0 reference model tests continue to run.

## Release

PR #20 is based on the unmerged PR #19 branch. No merge or production deploy is authorized until the relevant CI and parent Studio release gate pass.
