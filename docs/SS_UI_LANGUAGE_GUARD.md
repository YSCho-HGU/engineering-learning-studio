# Signals & Systems Chapter 1–8 — bilingual authoring and QA

## 2026-11-29 migration results

- **407 distinct legacy single-language fields** have been translated into complete English/Korean pairs, covering **425 source occurrences**.
- The previous mixed-language detector baseline (106 initial candidates) is now **zero**, and the legacy unpaired authoring baseline is also **zero**.
- Explicit translations live in `tests/ss-legacy-translation-pairs.json`. Math-only labels that are identical in both languages display once in Mixed mode.
- All 407 entries are tested under `en`, `ko` and `mixed` (1,221 validations), including numeric data preservation and no recursive double translation.
- These are source-level and content-model tests; live desktop/mobile browser E2E has not yet been completed.

## Language display contract

Use the global `localStorage["els-language"]`: `en`, `ko`, `mixed`. English mode contains English prose; Korean mode contains Korean prose; Mixed presents English before Korean. Symbols such as `x[n]`, `H(z)`, `ROC`, units and mathematical notation remain unchanged.

For new **model data** that passes through `SSContentModel.model()`, author complete explicit objects:

```js
{
  title: {en:'Convolution output', ko:'컨벌루션 출력'},
  desc: {en:'Move the index and inspect the sum.', ko:'인덱스를 이동하며 합을 관찰하세요.'},
  controls:[{key:'n', label:{en:'Output index n',ko:'출력 인덱스 n'}}]
}
```

For **graph/legend fields** that must already be strings when drawing, use a locale-sensitive getter:

```js
{
  get title(){return window.SSContentModel.pair('Magnitude spectrum','크기 스펙트럼')},
  curves:[{
    fn:x=>Math.sin(x),
    get label(){return window.SSContentModel.pair('Input signal','입력 신호')}
  }]
}
```

The getter resolves each time the field is read. Rerender the plot/header on `els-language-change`, without resetting numerical controls. This is intentionally different from resolving a pair once while initializing an immutable module.

For buttons, render `window.SSContentModel.pair(en,ko)` during each UI update. Do not write `'English / 한국어'` as one content literal. Avoid relying on heuristic fragments when authoring new material.

## Required CI checks

```sh
node tests/ss-ui-language-guard.mjs
node tests/ss-content-locale-smoke.mjs
node tests/ss-all-pairs-smoke.mjs
```

CI fails for new single-language prose fields, newly hard-coded mixed strings in the covered UI selectors, malformed/empty authored pairs, missing migrated pairs, missing content-model integration, and inline JavaScript syntax errors. Both single-quoted and double-quoted new unpaired properties are rejected.

The migration lookup file is a historical audit and regression fixture, not a place to add a new legacy exception. Both baseline files must remain empty.

## Remaining browser checks

For each Chapter 1–8, run ENG / 한국어 / ENG + 한국어 with changing sliders and navigation. Check headings, graph titles, x/y axes, legends, dynamically generated plot annotations, hover hints, guided controls, and mobile layout, preserving the active lesson and numeric state. Review embedded math separately from translated natural language. Record actual browser QA before merging to `main`.

## Educational-language review (2026-11-29)

A second-pass review refined 50 translated entries across Chapters 1–8. The purpose is comprehension by second-year engineering students rather than word-for-word literalism.

| Concept | Preferred Korean classroom usage | Teaching note |
|---|---|---|
| Continuous/discrete time | 연속시간(CT) / 이산시간(DT) | Use *표본 번호 n* for DT index, never suggest n is a physical time axis |
| Convolution | 컨벌루션, 곱 항, 누적 합, 출력 인덱스 | Keep the selected product distinct from the final sum |
| Fourier series | 고조파, 푸리에 계수 aₖ, 부분합 | Explain integer-multiple harmonic frequency rather than vague “harmonic relationship” |
| Fourier transform | 크기 스펙트럼, 부호 있는 스펙트럼, 주파수 영점 | Never conflate signed real X(jω) and nonnegative |X(jω)| |
| Laplace / Z transforms | 극점, 영점, 수렴영역(ROC), 인과성 | The rational expression alone need not identify a unique time signal |
| Sampling | 표본화 주파수, 스펙트럼 반복, 앨리어싱 | Sampling is distinct from amplitude quantization |
| Reconstruction | sinc 보간, 영차 홀드(ZOH) | A finite sinc sum approximates ideal reconstruction; do not claim it is exact |
| Filtering and stability | 이동평균, 임펄스 응답, 절댓값 합, BIBO 안정성 | Relate plots to equations and state the tested condition |
| Windowing | 직사각 윈도, 한 윈도(Hann) | Retain English Hann in parentheses to disambiguate the name |

Prefer short axis and legend labels, with detailed explanations in the nearby learner guidance. Preserve Oppenheim notation and mathematical expressions in both languages. When the same formula is rendered in both modes, do not duplicate it in Mixed mode.

This pass checks the migrated locale catalog, not every English/Korean sentence across supplementary Guided Lab modules. Browser-based visual and pedagogical QA remains required.
