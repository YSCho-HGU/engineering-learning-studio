# Signals & Systems live authoring source of truth
Updated 2026-11-29

## Public routing
- Public canonical learning pages are **/engineering-learning-studio/signals-systems/chapter1.html** through **chapter8.html**.
- The historical /signals-systems-visual-lab/ pages run `assets/ss-studio-redirect.js` and forward to the live Studio path, keeping query and hash.
- Editing only the historical repository therefore does **not** change the student-facing chapter content. Do not diagnose the deployed Studio using source files from that repository alone.

## Authoring and QA
- Author Changes in `signals-systems/chapter*.html` and `signals-systems/assets/` in this repository.
- The 2026-11-29 synchronization refreshed the eight chapter pages, Signals & Systems overview and their referenced runtime assets from the historical source, including the complete Chapter 8 authored lesson copy.
- For full educational paragraphs, use `SSContentModel.authored(en,ko)` or the plain-text `{en,ko}` model rather than mixing languages in one raw string.
- Mixed mode displays full English then full Korean paragraphs; English and Korean modes display only the selected language.
- Tests live in `signals-systems/tests/` and run from that directory: `npm run qa:guided:i18n-theme`, `npm run qa:guided`, `npm run qa:guided:all`.
- Workflow: `.github/workflows/signals-systems-guided-qa.yml`, with failure screenshots and report artifacts.

## Publishing gate
After modifying a Signals & Systems chapter, confirm the generated integrated Studio page source includes the expected asset version, then inspect the actual Studio route (not the redirected legacy route). The GitHub Actions browser suites validate checked-out site source; they do not, by themselves, prove GitHub Pages has finished deploying the latest commit.
