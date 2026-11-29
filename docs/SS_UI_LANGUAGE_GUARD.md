# Signals & Systems Chapter 1–8 — multilingual authoring and QA

## Result of the 2026-11-29 static audit

The original 106 findings from the first audit have been migrated to language-specific model properties or locally rendered controls. The source-level mixed UI detector now finds zero within its scope. This is **not** a claim that every visible label or every chart state has been verified in a browser.

## Mandatory authoring format

For all *new* learning content fields `title`, `label`, `desc`, `subtitle`, `short`, `caption` and `tooltip`, write a complete English/Korean pair:

```js
{
  title: {en:'Convolution output', ko:'컨벌루션 출력'},
  desc: {en:'Move the index and inspect the sum.', ko:'인덱스를 이동하며 합을 관찰하세요.'},
  controls:[{key:'n', label:{en:'Output index n',ko:'출력 인덱스 n'}}]
}
```

Pass data through `SSContentModel.model(data)` before inserting text. For dynamically generated standalone buttons, call `SSContentModel.pair(en,ko)` while rendering. In mixed mode the model shows English first then Korean. English mode must not contain Korean; Korean mode must not contain untranslated English explanatory prose. Preserve symbols such as x[n], H(z), ROC, and units without translation.

Do not encode bilingual content in a single `'English / 한국어'` literal. Avoid runtime fallback translation for new authored sentences.

## Mandatory test

```sh
node tests/ss-ui-language-guard.mjs
node tests/ss-ui-language-guard.mjs --json
```

The CI gate checks: no new hard-coded Korean/English mixture in selected UI properties/buttons, no newly created unpaired authoring fields, well-formed {en,ko} pairs, chapter integration with SSContentModel, and inline JavaScript syntax.

The 407 **distinct** legacy unpaired fields tracked in `tests/ss-unpaired-authoring-baseline.json` are migration debt, not approved examples. Delete baseline entries as they are migrated; never add new entries just to make CI pass. The zero-finding mixed UI baseline is in `tests/ss-ui-language-baseline.json`.

## Manual and browser release verification still needed

For each Chapter 1–8 in ENG, 한국어, and ENG + 한국어, inspect the chart title, x/y-axis, legend, tooltip/hover hint, auxiliary buttons, guided-step controls, and accessibility labels at desktop and mobile widths. Exercise controls while switching languages and check the current experiment state remains unchanged. Run live browser E2E tests before stating production QA is complete.
