# FFT 01–06 Learning Dashboard — evidence-based design v1
Engineering Learning Studio / Signals & Systems · 2026-12-05

## Purpose
Give students a private, comprehensible answer to three questions: **What did I actually discover? Which concept needs more work? What is my best next experiment?**

Do not present control clicks as understanding, do not infer a grade from text length, and do not invent completion records. A blank dashboard is an honest "not yet recorded" state, not failure.

## Student-facing structure
1. **My FFT learning journey** — six modules, each showing one of: Not started / Exploring / Evidence recorded / Transfer demonstrated / Revisit recommended. Never display fabricated percentages.
2. **Concept mastery evidence** — six concept tiles: sampled frequency units, observation time vs padding, equivalence and complexity, two-tone decoding, harmonic structure, and real-data interpretation. Each tile shows its **source activity**, last evidence/checkpoint, and confidence tier: Not evaluated / Emerging / Supported by this exercise / Transfer confirmed. No single automatic percentage is a grade.
3. **My next discovery** — one recommended next experiment chosen from the earliest missing prerequisite or a failed transfer check. Button deep-links to the exact lab and relevant experiment controls; preserve theme and language.
4. **Reflection history** — the student's previous prediction, measured result summary, explanation, and whether the *specific* rubric criteria were met. Offer optional self-comparison, not punitive streaks.
5. **Privacy and control** — progress is initially session-only, with an explicit opt-in to persist locally on the device. Controls: clear this lesson, clear all progress, download my own record. No text is uploaded by the dashboard.

## Existing modules and adapters
The modules already use different state machines. Treat them as separate evidence providers:
| Lab | Source of evidence | Minimum legitimate completion evidence | Concept |
| --- | --- | --- | --- |
| 01 | fft01-journey native steps | successfully verified prediction / actual bin and Hz conversion transfer | frequency-units |
| 02 | fft02-journey native comparison | observed N vs padding and correctly explained transfer | observation-vs-padding |
| 03 | SSFFTStudyPath + reflection | predicted, ran matching transforms, recorded error, explained, passed transfer | algorithm-equivalence |
| 04 | DTMF native hypothesis/evidence/key answer | correct low and high tone evidence plus keypad answer | dual-tone-decoding |
| 05 | Sound Fingerprint native gated spectrum + reflection | exposed real FFT, cited f0/harmonics, reasoned about timbre | harmonic-timbre |
| 06 | Real FFT upload native statistics + reflection | cited actual peak/bin and correct physical unit, passed transfer | real-data-interpretation |

**Important**: FFT 01,02,04 do not currently emit a common mastery event. Adapter implementation and a real state-machine regression are mandatory before the dashboard displays them as completed.

## Versioned evidence schema
All evidence writes must be deterministic and traceable to native activity. Proposed JSON shape (not yet active):
```json
{
  "schema": 1,
  "lesson": "03",
  "concept": "algorithm-equivalence",
  "event": "reflection-assessed",
  "at": "ISO8601",
  "attempt": "ephemeral-session-id",
  "rubric_version": "fft-reflection-v2",
  "evidence": {
    "prediction_made": true,
    "native_result_observed": true,
    "measurement": {"max_difference": 0.000000000001},
    "criteria": {"observation": true, "grounded": true, "relation": true, "reason": true},
    "transfer_correct": true
  },
  "confidence": "supported-by-exercise"
}
```
This is an **illustrative schema**, not real student data.

Only store measurements and criterion flags by default; full free-text student answers require an additional explicit choice. Identifiers should not include name, account, email, grade or telemetry IDs.

## Computation rules
- Statuses follow confirmed evidence and prerequisites; not manual page visits or time-on-site.
- Supported by this exercise: one genuine experimental result + all contextual criteria (or verified native equivalent).
- Transfer confirmed: additional distinct-parameter problem answered with valid evidence; never equate with broad mastery.
- Revisit recommended: an observable misconception, stale evidence, or failed independent transfer check.
- A new experiment invalidates the *current* supported result without erasing prior historical evidence.
- Unavailable evidence and unverified integration must remain "not recorded", never "0/100".

## UX / UI specification
- One quiet progress header, six compact lesson rows, and one prioritized action. No large hero graphics or congratulatory popups.
- Each row opens "Why this status?" showing evidence, criteria and any limitations.
- Side-by-side native settings/graphs remain the central learning activity: Dashboard is a review destination, not another duplicate explanation card inside experiments.
- WCAG 2.2 AA target: keyboard access, accessible status names (not color alone), 4.5:1 text contrast, 390 px viewport with no horizontal overflow and no motion dependency.
- Language choices: Mixed / English / Korean, preserving the selected page and scroll. Reuse existing theme tokens for White Clean, Warm Neutral, Warm Dark, Navy Dark, Neutral Dark.
- Route proposal: `signals-systems/applications-fft-progress.html`, accessible from Part C's FFT navigation and optional end-of-lesson link.

## Integration boundaries
**Phase A**: implement pure reducer, event schema validator, synthetic fixtures and privacy controls; show "not recorded" everywhere until sources are wired.
**Phase B**: instrument 03,05,06 at the verified learning callback with rubric version and the minimal measured evidence; regression verify changing samples retracts current mastery.
**Phase C**: add strictly isolated native adapters for 01,02,04. Each adapter must verify actual native progress flags, not infer them from DOM clicks.
**Phase D**: test six-module end-to-end journey across three languages, five themes, desktop and mobile, including local storage disabled, clear/export, stale-results and data migration.

## Acceptance criteria
- No unearned green statuses for an untouched lab.
- A generic 100-character reflection and button click cannot create "Supported".
- An incorrect fs/Hz inference cannot pass module 06.
- Reset and re-run cannot leave an outdated completed state.
- A student can identify their next specific experiment in one click.
- No direct storage of raw student answers without separate opt-in.
- No fabricated cross-device synchronization or instructor gradebook.
- The dashboard is **designed here but is not yet implemented/deployed**.
