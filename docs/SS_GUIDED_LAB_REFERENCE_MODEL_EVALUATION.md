# Guided Lab Reference Model — Evaluation and Rollout Decision

**Date:** 2026-11-30  
**Scope:** Signals & Systems Chapters 1–8, 62 existing lesson-specific action/observation prompts  
**Status:** Design and source-code review. Browser CI and student usability study are release prerequisites, not presumed complete.

## Wave 0 automated verification result — 2026-11-30

**Technical reference gate: PASS** on commit `a98b6e71cc2a96759c92eb236e260bf8ba6d338d`.

Evidence from GitHub Actions:
- S&S Guided Lab Chromium E2E: **success**, run `46344263977`.
  - Existing Chapter 1–8 browser E2E: **48 pages, 54 navigation checks, 0 issues**.
  - Reference Guided Labs: **18 browser cases passed** (3 lessons × 3 locales × 2 viewports).
  - Mobile screenshots of the new Transfer verification panels captured by the workflow artifact.
- Integrated Signals and Systems Guided Lab QA: **success**, run `46344263957`.
- S&S Chapter 1–8 language policy: **success**, run `46344263929`.
- Live Studio Chapters 5–7 Language QA: **success**, run `46344263927`.

A prior selector collision between Concept Check and Transfer radio groups was fixed. Chapter 2 now separates product values on horizontal axis **k** from convolution output on horizontal axis **n**, instead of overlaying different quantities on one axis. The browser suite verifies that original experiment state remains unchanged while using Transfer plots.

**Decision:** Approve the three representative lessons as a **technical and pedagogical reference specification for Wave 1 development**, not as evidence of measured student learning gains. Screenshot artifact collection passed; a human review of the images on real mobile hardware and a student pilot remain recommended before declaring the user experience empirically validated.

**Release caution:** This PR targets PR #19's feature branch and remains Draft. A green Wave 0 suite does not override PR #19's broader Studio CI failures, and production deployment is not authorized by this decision.

---

## 1. Decision

Adopt a **common pedagogical contract, not a rigid identical visual layout**. Preserve each chapter's existing numerical model and control behavior. All Guided Labs should implement the conceptual sequence:

1. **Predict** — Make one falsifiable forecast for one controlled variable.
2. **Change** — Modify one variable, with current setting and unchanged parameters clear.
3. **Observe** — Identify exactly which graph, trace, axis, or numerical result to inspect.
4. **Explain** — Associate observed change with the governing equation and correct units.
5. **Check** — Probe a frequent misconception with informative feedback.
6. **Transfer** — Apply the principle to a genuinely different case and verify the new result.

The interface may group stages if this reduces scrolling; stage labels must remain consistent. A Transfer exercise is **not** complete merely because it has a multiple-choice answer: learners must inspect a computed plot or numerical confirmation and connect it to their prediction.

## 2. Reference-case comparison

| Criterion | Chapter 2: dtflip | Chapter 3: gibbs | Chapter 6: periodic |
| --- | --- | --- | --- |
| Main conceptual target | Individual products vs sum over k at fixed n | Gibbs ringing width vs overshoot height | DT frequency equivalence modulo 2π |
| Appropriate lab type | Procedural/derivation | Visual discovery | Conceptual equivalence |
| Current transfer scenario | x=[1,1], h=[1,-1], evaluate y[1]=0 | Highest odd harmonic 5 vs 25 | Ω1=π/3, Ω2=13π/3 |
| Verification artifact | Computed terms and convolution output | Computed two Fourier partial sums | Two computed complex-exponential sample patterns shown as cosine samples |
| Strongest existing design | Explicit algebra and guided steps | Immediate change in curve | Exact discrete-time identity |
| Primary pedagogical risk | Summation variable k mistaken for output n; transfer plot must distinguish individual products from entire output | Labeling 'number of terms' vs 'highest harmonic'; overshoot height vs width | Conflating DT frequency periodicity with identical analog frequencies |
| Must verify before release | Correct term index, output sequence, and chart legends | Order 5 -> M=3; order 25 -> M=13; correct Gibbs behavior | Ω2−Ω1=4π, n integer; numerical tolerance and real vs complex language |

### Findings and limitations

The source implements all six instructional stages across three reference lessons, with bilingual feedback and additive transfer charts. **No empirical student learning results are available**, so do not claim measured learning improvements. Some reference controls and plots remain visually separated at mobile width; screenshot and keyboard checks are required. The transfer verification charts are separate computations; they intentionally **do not overwrite current lab controls**. This distinction must be stated in the learner interface.

**Chapter 2 clarification:** The transfer output for x=[1,1] and h=[1,-1] is [1,0,-1]. At n=1 the products are -1 and +1. These must not be labeled as the same plot series as the full y[n] without distinguishing horizontal axes (k vs n). A separate pair of plotted panels or explicit axis labels should be used in the next visual refinement.

**Chapter 3 clarification:** A highest included harmonic of 5 means M=3 odd harmonics (1,3,5); 25 means M=13 (1,3,...,25). Both are partial sums; compare at the same time interval and y-scale.

**Chapter 6 clarification:** Ω1=π/3 and Ω2=13π/3 yield equal exp(jΩn) sequences for every integer n. A real-cosine plot verifies the real parts, while the proof verifies the full complex sequences. Do not assert a cosine-only plot proves complex equality by itself.

## 3. Common release rubric (100 points, proposed gates)

| Dimension | Points | Acceptance criteria |
| --- | ---: | --- |
| Mathematical correctness | 25 | Correct formula, domains, indices, axes, units, fixed-varying parameters, boundary cases |
| Predict/Change/Observe coherence | 20 | Falsifiable prompt; one-variable experiment; guidance adjacent to actual control and graph |
| Explanation and misconception treatment | 20 | Visible linkage from graph to equation; one tailored misconception and actionable feedback |
| Transfer and independent verification | 15 | New condition, nontrivial prediction, computed comparison, answer not revealed in advance |
| Accessibility and responsive UX | 10 | No hidden/overlapping content at 390, 768, 1366 px; touch targets >=44px; keyboard and focus |
| Language/theme parity | 10 | en/ko/mixed correct; notation and math stable across white and dark themes |

**Acceptance target:** >=85/100; no critical mathematical or functional defects; mathematical correctness >=23/25; no major accessibility defects. Scores are **evaluation criteria, not scores already assigned**. Evidence must be attached per chapter (test output, images, and reviewed mathematical examples). Do not award points on the basis of implementation alone.

## 4. Lab classification for 59 remaining lessons

Assign every existing lesson to exactly one primary archetype (one secondary if needed):

- **A: Manipulation and transformation:** amplitude/time index transformations, ROC and system placement — show one variable, before/after and fixed reference.
- **B: Derivation and accumulation:** convolution, Fourier coefficients, partial fractions — make individual terms and total distinct.
- **C: Parameter discovery:** Fourier partial sums, sampling, leakage, RC filter — tie parameter to at least two measurable outcomes.
- **D: Equivalence and constraints:** aliasing, frequency periodicity, transform identities, causality/BIBO — include boundary or counterexample.
- **E: Engineering application:** moving average sensor, noise filtering, reconstruction — compare benefit and trade-off in physical units.

For every lesson, specify `targetConcept`, `controlKey`, `heldFixed`, `observeTarget`, `equationLink`, `misconception`, `transferScenario`, `verificationMethod`, and `testEvidence`. Do not manufacture a Transfer question by simply changing the numerical constants of a recall question.

## 5. Proposed rollout waves

**Wave 0 — Reference model gate:** Finish browser CI for Chapters 2, 3 and 6.1; inspect both mobile and desktop screenshots, keyboard navigation, plot scale, locale parity, and answers. Repair any errors before promotion. The parent PR #19 must pass the integrated Studio quality gate before deployment.

**Wave 1 — Conceptual foundation (Chapter 1, remaining Chapter 2, remaining Chapter 3):** Energy/power, CT/DT periodicity, time transforms, convolution support and system relationships, Fourier coefficient meaning and discontinuities. Prioritize index/domain errors and chart-to-formula association.

**Wave 2 — Transform bridges (Chapters 4–5):** CTFT time/frequency properties; Laplace poles/ROC/sidedness; examples where algebraic formula alone is insufficient.

**Wave 3 — Sampling and discrete analysis (remaining Chapter 6, Chapter 7, Chapter 8):** DTFT, aliasing versus periodicity, sampling/reconstruction, Z-transform/ROC, BIBO/causality. Stress cross-chapter concept distinctions.

**Wave 4 — Integration and validation:** all 62 lessons × three languages × desktop/mobile smoke checks; selected manual mobile walkthroughs; light/dark and formula review; student pilot with observation of incorrect predictions, time-to-completion, and transfer-question error patterns.

At the end of each wave, stop and reconcile real defects versus stale test assumptions. Keep the wave's branch isolated until green gates; do not silently merge or deploy.

## 6. Student learning effectiveness validation

For an optional formative pilot, select 6–10 volunteer second-year students. Observe completion without instructor intervention; measure (a) correctly identified manipulated/fixed variables, (b) prediction-to-observation explanation, (c) ability to justify transfer answer, (d) unnecessary navigation/scroll, and (e) persistent confusion. This is a proposed evaluation procedure, **not a study performed**.

## 7. Implementation rules

- Reuse `SSContentModel.pair` and the Studio language key; never bake bilingual strings into English mode.
- Stage UI is progressive enhancement, not source-of-truth numerical computation.
- Preserve keyboard interaction, old lesson state, navigation, theme and main visualizations.
- Avoid duplicate cards and MutationObserver rerender loops.
- Verify actual visible graph data, not merely the presence of a canvas/SVG element.
- When comparison series have different axes (e.g., k vs n), split panels or label them explicitly.
- Add math-specific assertions before promoting the same component to all lessons.
