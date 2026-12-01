# Signals & Systems bilingual rendering contract

This document records the Chapter 1–8 localization audit and the incremental
migration path. The shared runtime already loads `SSContentModel` in **all eight**
chapter pages, so a new language engine or a second translation dictionary is
not necessary.

## Current responsibilities

| Code | Responsibility |
|---|---|
| `assets/ss-content-model.js` | Common source localization; `pair`, `authored`, and `authoredMarkup` for explicitly authored bilingual content |
| `assets/ss-native-copy-localization.js` | **Legacy fallback only** (Chapters 1–7); translates unmigrated text nodes, skipping `[data-ss-authored]`, KaTeX, SVG, and editable controls |
| `assets/ss-foundations-standard.js` | Native learning stages and mathematical typography (Chapters 1–4) |
| `assets/ss-ch567-authored-controller.js` | Authored explanatory cards (Chapters 5–7); uses common `SSContentModel.authored` |
| `assets/ss-ch8-authored-lessons.js` and native Chapter 8 controllers | Chapter 8 authored text and equation presentation |
| `assets/ss-ch6-learning-flow.js` | Chapter 6 layout and lesson data only; delegates EN/KO rendering to common `SSContentModel.authoredMarkup` |

## Rendering invariants

1. A bilingual sentence is written in complete **English** and **Korean**
   variants. Never translate a fragment obtained by splitting HTML or rendered
   math. For each language change, regenerate authored text from source values.
2. Render `lang="en"` and `lang="ko"` in independent elements with
   `data-ss-authored`. Mixed mode uses English first, Korean second.
   In English or Korean mode only the corresponding element exists.
3. A title's section number is separate from translatable text and appears
   exactly once. Use inline variants for short labels and block variants for
   explanations. Only CSS controls layout; JavaScript must not inject CSS.
4. In numeric labels and math expressions, use the existing KaTeX/MathML path.
   Never translate the rendered math DOM. For trusted authored lesson markup
   containing `<sub>` or `<em>`, use `SSContentModel.authoredMarkup` rather
   than reparsing the string with the legacy text-node translator.
5. The legacy localizer is retained only to protect unmigrated Chapters 1–7;
   its existing `[data-ss-authored]` skip rule is authoritative. Do not add
   new phrase substitutions to mask mistakes in newly authored lessons.

## Coverage by chapter

- Chapters 1–4: common learning stages, formula renderer, legacy fallback.
- Chapters 5–7: authored explanations use the common content model; the
  native layout may retain pre-existing non-authored labels.
- Chapter 6: overview, theory introduction, and A/B/C cards now use
  explicitly authored text blocks rather than a mixed-language string.
- Chapter 8: separate Z-transform authored content; the same common content
  model remains available for future incremental migration.

## Regression checks

`tests/ss-bilingual-content-browser.mjs` samples Chapters 1–8 in
Mixed/English/Korean (24 combinations), detects duplicated math tokens and
language leaks, and checks the Chapter 6 introduction and theory cards in
detail. Existing full QA additionally exercises navigation, mathematical
rendering and responsive layout. The Studio release gate blocks production
deployment when any required check fails.

The audit does **not** justify a bulk rewrite of unmigrated Chapter 1–8
content. Further migrations must be per-chapter and supported by browser
checks before deleting fallback logic.
