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
