# Engineering Learning Studio — release guardrails

## Verified reference release (2026-12-01)

The reference production release is **`da951ec363b5c8fda8fb7fe6f15a146e632511d4`**.
Its evidence is recorded in [`.github/release-baseline.json`](../.github/release-baseline.json):
Studio CI 10/10, GitHub Pages success, postdeployment QA success and published
screen smoke 54/54. This reference is an audit point, **not** an instruction to
reset the learning materials to an older revision.

## Mandatory release flow

1. All PRs targeting `main` and all pushes to `main` run the **full** Studio CI
   suite (C, S&S Chapters 1–8, Applications, shared header, admin and Guided Lab).
2. The final **Studio release gate** runs even after a preceding test failure. It
   fails if a required job failed, was cancelled, was missing, or was skipped,
   and verifies regression-coverage integrity.
3. Pages deploys **only the exact successful `main` CI commit**. It additionally
   queries the triggering CI run to verify the `Studio release gate` succeeded.
4. After Pages deploys, postdeployment QA checks the public release identity,
   54 responsive chapter/route combinations, both course headers, old URL
   redirects, and persistent language/theme state.
5. A release is declared **verified** only when *both* Pages and postdeploy QA
   succeed for the **same SHA**. Successful deployment alone is insufficient.

Do not edit the baseline SHA to a new release before verifying Steps 1–5.

## Required GitHub repository rule — administrator configuration

GitHub's branch protection / rulesets API is not writable with the current
integration. To prevent manual merge or direct push bypass, the repository
owner must set a branch rule on `main`:

- Require a pull request before merging (include administrators; do not allow
  bypass exceptions for ordinary contributors).
- Require status checks to pass: **Studio release gate**.
- Require branches to be up to date before merging, if supported by repository
  plan. Do not allow force pushes or deletion of `main`.
- Optionally require review approval for changes to `.github/workflows/`,
  `tests/` or the reference baseline manifest.

The workflow gate **already prevents production deployment** when required
tests fail. Repository branch rules are the separate enforcement layer that
prevents a failing PR from being merged into `main`.

## How to diagnose

- Missing/scoped-out checks: inspect the `Detect changed learning areas` and
  `Studio release gate` jobs; every PR now runs the full matrix.
- A failed release gate: open its log and resolve the *underlying* QA job.
  Do not rename or disable the required gate.
- A Pages deployment failure: first verify that the triggering CI run has a
  successful `Studio release gate`; then inspect Pages artifacts/deploy logs.
- A postdeploy QA failure: compare the embedded `build-info.json` SHA, failed
  browser smoke case, and the public site; do not mark the release as verified.
