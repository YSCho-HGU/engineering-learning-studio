# S&S Chapter 1-8 graph/UI language regression gate

Run `node tests/ss-ui-language-guard.mjs` from the repository root. Add `--json` for a machine-readable audit.

Scope: chart/axis/legend metadata property names, shared UI title/label/caption properties, button text, SVG/figure captions and accessibility attributes in `signals-systems/chapter1.html` through `chapter8.html`.

The baseline tracks **existing**, source-visible bilingual strings; it is technical debt, **not** an approved translation catalog. New mixed Korean/English strings fail CI. Fix by authoring distinct `en` and `ko` strings in the canonical `SSContentModel` path, with `mixed` presentation as English then Korean. Preserve `localStorage["els-language"]`, MathML and signal/math symbols. Never add new content by manually concatenating `English / 한국어` in plot labels.

Limitation: the static checker does not prove the rendered English-only or Korean-only mode is visually clean, nor does it catch Korean-only labels or dynamically concatenated strings. Keep browser QA of all three modes and desktop/mobile in the release gate. The historical baseline requires content migration before a zero-finding target is claimed.

Current source baseline: 106 distinct findings across 8 chapters.
