# 2026-11-29 S&S → Engineering Learning Studio synchronization regression audit

**Audit date:** 2026-11-30  
**Scope:** Source differences, not an empirical claim that every old learning interaction has been manually verified.  
**Baseline (before sync):** `04231300a0a3e9c4826addbe1ef490b15b6a9fbe`  
**Post-sync snapshot:** `3555c42a7abee36e5aa9a8c531b599f19a93f244` (`main` before the corrective PRs).  
**Evidence:** [GitHub compare](https://github.com/YSCho-HGU/engineering-learning-studio/compare/04231300a0a3e9c4826addbe1ef490b15b6a9fbe...3555c42a7abee36e5aa9a8c531b599f19a93f244).

The interval contains 84 commits and modifies/adds **55 total files**: **51 under `signals-systems/`** (31 modified, 20 added), plus three new GitHub Actions workflows and one authoring-source document. These are not 55 demonstrated regressions. The comparison includes worthwhile Guided Lab/localization additions; a wholesale rollback would lose those improvements.

## 1. Confirmed source-level regressions

| ID | Severity | Affected files | Before → after, source-grounded behavior | Status |
| --- | --- | --- | --- | --- |
| R-01 | Critical | `chapter1.html`–`chapter8.html`, `index.html`, `assets/ss-common-header.js`, `assets/ss-common-header.css` | `← Studio` changed from `../` to `./index.html#overview`; static four SVG chapter/section arrows removed from all 8 chapter headers; shared `../assets/els-course-header.css` no longer referenced; header controller switched to dynamic text arrows | **Confirmed** from all eight HTML headers. Focused restore in PR #22; 10 browser cases passed in the isolated restoration branch, **not yet deployed**. |
| R-02 | High | `index.html` | The integrated Chapter 1–8 + Applications Learning Map mount `id="ss-learning-journey"` and its page-local references disappeared. The previous functional Applications entry `href="./applications.html"` disappeared; a stale `Applications · planned extension` / `Coming later` card reappeared. | **Confirmed regression; restored in PR #22:** recovered the original integrated Learning Map DOM and renderer, stylesheet, and active Applications overview card; kept Chapter/transform experiments intact and updated Part D links for the two current live labs. Chromium desktop/mobile journeys passed. This PR has not yet been merged or deployed. |
| R-03 | High | `index.html` | `<meta name="feedback-repository">` changed from `YSCho-HGU/engineering-learning-studio` to `YSCho-HGU/signals-systems-visual-lab`. The feedback dialog reads this meta value. | **Confirmed regression; restored in PR #22:** S&S overview meta and Chapter 1 native feedback URL now target `YSCho-HGU/engineering-learning-studio`. Browser test intercepted the generated GitHub Issues link and confirmed its host/path. Changes not yet deployed. |
| R-04 | High | `assets/ss-graph-math.js`, `assets/ss-graph-math.css` | Removed the 60-ish-line `typesetCaptionText` pass from graph titles/legends/axis notes, removed `ss-graph-caption-math` styling (~49 CSS lines), eliminated several label-to-LaTeX mappings (`X[k]`, `|H(e^{jΩ})|`, `f_s`, `Δf` and more). | **Confirmed code capability removed**; graph-by-graph visible failures require focused browser snapshots and checks. Restore only genuinely missing coverage, not indiscriminate global text transforms. |
| R-05 | Medium | `assets/ss-formula-standard.css` | Removed mobile overflow guards for KaTeX in paragraph/list/formula cards and max-width guards from chapter equation cards (~17 lines). | **Confirmed protection rules removed**; re-test 390px/430px formula overflow before deciding replacement style. |
| R-06 | High | `assets/els-language.js`, `assets/els-theme-v2.js`, `assets/els-theme-v2.css`, `assets/design-system.css` under S&S; all 8 chapter HTML files | Integrated pages previously used canonical `../assets/els-language.js` and `../assets/els-theme-v2.js`; sync switched to newly copied `./assets/` mirrors. At the audit snapshot, the language JS mirror's blob SHA differs from the root, as does the theme JS mirror. | **Confirmed duplicate source of truth and divergence**, not automatically a proof of every translation error. PR #21 began canonicalizing; it is unmerged and must not overwrite PR #22's restored header. |

## 2. Important feature-equivalence tests (not yet conclusively diagnosed as student-visible losses)

| ID | Severity | Source change | Required discriminating test |
| --- | --- | --- | --- |
| V-01 | High | Chapter 6 formerly loaded `ss-guided-ch6-1-config.js`, `ss-guided-core.js`, `ss-ch6-guided-lab.js`, `ss-guided-ch6-3-5-config.js`, `ss-guided-ch6-3-5-adapter.js` and guided CSS. Post-sync Chapter 6 no longer loads these scripts; it loads a shared `ss-guided-lab-contract.js` and preserves native learning elements. | Compare Chapter 6.1, 6.3 and 6.5 prediction/checkpoint, graph proximity, parameter synchronization, state preservation and mobile guided navigation against the pre-sync reference. Missing script inclusion is **confirmed**; total loss of educational function is **not yet proven**. |
| V-02 | Medium–High | Chapters 2 and 3 stopped loading `ss-guided-core.js`, `ss-guided-ch2-3-config.js`, `ss-guided-ch2-3-adapter.js`, replacing them with `ss-guided-lab-controller.js` and shared style. | Compare every old Predict/Change/Observe/Explain/Check checkpoint, math derivation, slider proximity and lesson switch, rather than reverting newer controllers. |
| V-03 | Medium | `ss-sidebar-toggle.js` removed mobile lesson title, independent Show/Hide index control and associated language/active-lesson synchronization; new mobile rail starts collapsed at <=650px. `ss-sidebar-layout.css` switched baseline from Chapter 4 to Chapter 5 and introduced overlay layout. | At 390px, 430px, 768px, check accessible lesson selection, active topic, tap behavior, plot width and no empty top region. A deliberate redesign can still be a UX regression; code removal alone is not decisive. |
| V-04 | Medium | `ss-ch5-standalone.css` altered chapter-menu default display and forced `.shell{display:block!important}`; `ss-ch7-standalone.css` removed an explicit <=700px vertical stacking fallback. | Browser viewport comparison for Chapter 5/7 header dropdown, 390px main plot and sidebar overlay. |
| V-05 | Medium | `ss-language.js` changed the recognized mixed-content separator regex from slash OR middle dot to slash-only; `ss-ch6-learning-flow.js` shortened math replacements. | Search for authored mixed labels still using middle dot, verify en mode contains no Korean; verify special symbols/axis labels under all three locales. This can be an intentional stricter policy, so do not simply revert. |

## 3. Changes that should be preserved

- `ss-guided-lab-contract.js`, `ss-guided-lab-controller.js` and `ss-guided-lab-shared.css` introduced consistent chapter contracts.
- Chapter 5–7 authored bilingual backgrounds/predictions/explanations and related controllers, plus the later corrections, add instructional content not present at the audit baseline.
- Chapter 8 native script added complete localization for more navigation chrome and related text.
- The new Chapter 6 math/phase/frequency work includes intentional educational prompts and corrected formulas; do not overwrite it wholesale with a historical file.
- `ss-studio-redirect.js` was added for visits to the *old site path*. Its hostname/path guard prevents redirecting normal integrated Studio pages; **not classified as a regression**.
- The new mobile sidebar rail may reduce page overflow; validate it against real student journeys rather than restoring all old CSS.

## 4. Every changed file accounted for

**8 chapter HTML:** `chapter1.html`, `chapter2.html`, `chapter3.html`, `chapter4.html`, `chapter5.html`, `chapter6.html`, `chapter7.html`, `chapter8.html` — audited for Studio route, arrow markup, shared assets and guided imports.

**Overview HTML:** `index.html` — audited for Studio route, Learning Map mount, Applications link and feedback repository.

**21 modified asset files:** `ss-ch5-standalone.css`, `ss-ch6-frequency-foundations.js`, `ss-ch6-learning-flow.js`, `ss-ch6-math.js`, `ss-ch7-learning-standard.js`, `ss-ch7-math-layout.css`, `ss-ch7-standalone.css`, `ss-ch8-native.js`, `ss-common-header.css`, `ss-common-header.js`, `ss-formula-standard.css`, `ss-foundations-standard.css`, `ss-foundations-standard.js`, `ss-graph-math.css`, `ss-graph-math.js`, `ss-language.js`, `ss-sidebar-layout.css`, `ss-sidebar-toggle.js`, `ss-trace-palette.css`, `ss-ui-standard.css`, `ss-vertical-nav.css` — source-diff screened; focus investigations marked above.

**1 modified support file:** `signals-systems/package.json` — new QA scripts; no direct evidence of a user-facing regression.

**20 added S&S files:** mirrors `design-system.css`, `els-language.js`, `els-theme-v2.css`, `els-theme-v2.js`; learning/math `ss-advanced-live-bridge.css`, `ss-advanced-live-bridge.js`, `ss-advanced-live-equations.js`, `ss-ch567-authored-controller.js`, `ss-ch567-authored.css`, `ss-ch567-authored.js`, `ss-foundations-live-equations.js`, `ss-guided-lab-contract.js`, `ss-guided-lab-controller.js`, `ss-guided-lab-shared.css`, `ss-studio-redirect.js`; tests `ss-ch567-language-e2e.mjs`, `ss-guided-contract-all-chapters.mjs`, `ss-guided-lab-browser-e2e.mjs`, `ss-guided-language-theme-e2e.mjs`, `ss-live-ch8-language-e2e.mjs`.

**4 added repo-wide files:** 3 GitHub Actions S&S workflows and `docs/SIGNALS_SYSTEMS_AUTHORING_SOURCE.md`. The document currently states that synchronization imported files from the historical source; this should be amended to ban overwriting integrated-only header/navigation assets.

## 5. Recommended targeted resolution sequence

1. **Protect and merge a green PR #22** for pre-migration Studio links, SVG header and navigation; it already passed focused 10-case Chromium testing. Do not merge PR #21 after PR #22 without reconciling its older header edits.
2. **R-02 and R-03 restoration is implemented in PR #22:** retain the restored Learning Map, current Applications Part A–D routes and ELS feedback targets. Keep the focused static and Chromium regression tests as release gates.
3. **Fix R-04/R-05** only after a targeted graph-math and 390px formula audit. Test legend/axis typography with representative Ch1, Ch3, Ch6 and Ch8 screens.
4. **Resolve V-01/V-02** by paired student-journey tests against archived pre-sync workflow: Ch2 convolution, Ch3 Gibbs and Ch6.1/6.3/6.5 Guided Lab. Keep recent bilingual authored content.
5. **Verify V-03/V-04** across responsive viewports and all locale/theme variants. Prefer single shared core assets; prune stale local mirrors only with reference/URL checks.
6. Add a synchronization **protected-file manifest + semantic release gate**: header Studio target, 4 SVG controls, Applications menu/overview, `ss-learning-journey`, canonical issue repo, no duplicate ELS language/theme JS, math caption processing or its tested replacement, and Guided Lab checkpoints.

**Release rule:** `main` and the deployed Pages site are authoritative only after required CI and post-deploy browser checks pass. Do not equate source diff review with a completed 51-file functional test.

## 6. Recovery integration record — 2026-11-30 (PR #23, not released)

**Decision:** Preserve the full post-sync Guided Lab and bilingual authored educational content; selectively restore the old Studio integration and mathematical presentation capabilities rather than reset to a historical tree.

**Provenance:**
- Last identified green main scoped CI before the sync: [run 46236197365](https://github.com/YSCho-HGU/engineering-learning-studio/actions/runs/46236197365) at commit `d60a77012e56b22bc6f385af6f389d5c1e27f447`.
- Pre-sync feature reference: `04231300a0a3e9c4826addbe1ef490b15b6a9fbe`, eight commits after that green CI (not a claim that all browser journeys were green).
- Problematic current main: `3555c42a7abee36e5aa9a8c531b599f19a93f244`. GitHub Pages deployment succeeded in run `46263597253`, but production postdeploy QA `46263649696` and scoped CI `46263597251` failed.
- Restore-on-current work: [PR #23](https://github.com/YSCho-HGU/engineering-learning-studio/pull/23), based on PR #22; conflict-prone PR #21 code has not been blindly merged.

**Changes applied on the isolated recovery branch:**
1. Restore original S&S four-arrow SVG header, integrated Studio home navigation, Learning Map and current Applications A–D entry points; keep original newer chapter teaching code.
2. Restore feedback destination to `YSCho-HGU/engineering-learning-studio`.
3. Use the canonical shared ELS language/theme/design assets; remove divergent duplicated S&S copies.
4. Restore mathematical caption/axis label rendering (`ss-graph-math.js` and CSS), including `X[k]`, `|H(e^{jΩ})|`, `f_s`, and `Δf`, and the mobile equation overflow rules from pre-sync CSS. These files concern display, not simulations or numerical algorithms.
5. Fix the C Chapter 19 explicit command-line argument analysis control and retain its detailed student browser test.
6. Reconcile legacy QA selectors with published Chapters 19/21 and the intentionally restored native header/standalone chapter structure. Keep numerical, language/theme and student-interaction assertions instead of silently dropping test categories.
7. Add permanent regression checks for pre-authored SVG arrows, Studio home target, Learning Map, Applications, graph math captions, mobile equation protections, canonical feedback and current Guided Lab assets.

**Unresolved release gates:**
- Full scoped Studio CI must pass, including C student journeys, Chapter 1–8 math and localization, shared header, Part A–D numerical/browser tests, and admin security.
- PR #23 remains a draft until those gates pass and production GitHub Pages postdeploy smoke QA succeeds. A successful Pages publish alone is not evidence of a healthy Studio.
- Outstanding user-visible equivalence checks from V-01 through V-05 remain mandatory; the newer guided controller and authoring enhancements are not to be rolled back merely because older script references disappeared.
