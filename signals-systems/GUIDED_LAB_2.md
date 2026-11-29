# Guided Lab 2.0 — shared instructional engine

## Pilot and compatibility

Chapter 6.1 is the first adopter, followed by Chapter 6.3 (Time Shift & Phase) and Chapter 6.5 (Digital Filtering). The native `state.periodic`, `renderModule()`, canvas renderer, axis calculations, ResizeObserver, language and theme selectors remain the only sources of truth for the experiment. Guided Lab 2.0 is a thin instructional controller.

Files:
- `assets/ss-guided-core.js` — reusable state/interaction model (Predict → Change → Observe → Check).
- `assets/ss-guided-ch6-1-config.js` — four Chapter 6.1 scenarios, bilingual directions, answers and checkpoints.
- `assets/ss-ch6-guided-lab.js` — native Chapter 6.1 adapter and marker coordinates (no canvas drawing).
- `assets/ss-ch6-guided-lab.css` — Chapter 6.1 layout/theme styling; graph size and native axis geometry untouched.
- `../tests/ss-ch6-guided-visual.mjs` — baseline parity plus new checkpoint assertions.

## Teaching flow

Each scenario has a learning goal and a native configuration:
1. **Predict:** one question, optional personal observation note.
2. **Change:** one prioritized real slider (additional existing controls may be disclosed), and optional example-setting button.
3. **Observe:** students view and manipulate the original graphs before reaching the checkpoint; one short observation direction is retained with the checkpoint.
4. **Check:** one three-choice checkpoint with feedback and optionally revealed explanation. The original chapter derivation remains available.

A new step applies its reference settings so students can reproduce expected plots. The student can then adjust the native controls; the engine does not own numerical signals or create duplicate sliders.

## Chapter adapter contract

```js
const controller = window.SSGuidedLabCore.create(config, {
  dom:{root:"guided-root-id",check:"checkpoint-id",host:".experiment",more:"extras-id"},
  controlKeys:["paramA","paramB"],
  controlLabels:{paramA:"A",paramB:"B"},
  controlWrap:key=>document.getElementById("wrap_"+key),
  controlInput:key=>document.getElementById("ctrl_"+key),
  isControlInput:element=>element?.matches?.("#ctrl_paramA,#ctrl_paramB"),
  read:()=>({paramA:0,paramB:1}),
  matches:preset=>/* compare current native state to expected preset */,
  apply:preset=>/* update existing native model and redraw */,
  onPaint:()=>/* request native redraw, not a new plotting implementation */,
  annotate:({mode,index,values})=>/* optional noninteractive plot marker */
});
controller.mount();
```

Configuration schema per step:
```js
{
 id:"unique-scenario-id",
 values:{/* native control model */},
 focus:["paramA"],
 en:{title:"",ask:"",answer:""},
 ko:{title:"",ask:"",answer:""},
 change:{en:"",ko:""},
 look:{en:"",ko:""},
 checkpoint:{
  correct:"yes",
  options:[{id:"yes",en:"",ko:""},{id:"no1",en:"",ko:""},{id:"no2",en:"",ko:""}]
 }
}
```

`mount()` is safe to call when a chapter rerenders its experiment DOM; delegated event listeners are registered only once. The native adapter remains the owner of redraw and measurement coordinates.

## Baseline parity / QA gates

- Four existing 6.1 scenario settings and mode transitions unchanged.
- All original Canvas plots, math labels, graph focus markers, theme and free-exploration behavior preserved.
- New prediction field and choice-check feedback verified.
- Desktop 1366px and mobile 390px; graph visibility, no horizontal overflow, stable page height after scrolling and content settling.
- Other 6.2–6.6 math/plot regression tests remain in the same workflow.

## Expansion to Chapters 1–8

For each section, author the configuration first, then a lightweight adapter referencing its existing real controls and plot model. Prefer data-coordinate focus APIs; avoid duplicating graph renderers and avoid hard-coded pixel margins. Keep section layouts and bilingual/theme infrastructure independent from the shared controller. A chapter does not become an adopter until its checkpoint content and regression tests are complete.

## Validated reuse in Chapter 6.3 and 6.5

- `assets/ss-guided-ch6-3-5-config.js`: four learning scenarios each for delay/phase and moving-average filtering. Each includes bilingual prediction, a single focus control, a real plot observation, and a three-choice checkpoint.
- `assets/ss-guided-ch6-3-5-adapter.js`: binds the shared engine to native `state.phase` and `state.filter`. Values are applied through the original `input` event handlers, without new input elements or a second canvas renderer.
- `window.SS6GuidedRegistry`: maps `periodic`, `phase`, and `filter` to their corresponding controller. Every adapter supplies `isActive` so inactive sections cannot intercept current section events.
- The reference experiment values are initialized when a section first mounts. Returning to a section preserves its existing controller state rather than repeatedly resetting it.
- `tests/ss-ch6-guided-reuse.mjs`: validates four scenarios per section, the corresponding native control values, prediction/choice feedback, Canvas visibility, free exploration, and document-height stability on desktop and mobile.
- The existing `tests/ss-ch6-guided-visual.mjs` and `tests/ss-ch6-math-all-sections.mjs` continue to run in the same workflow.

**Instructional distinction:** 6.3 demonstrates that changing delay adds linear phase without changing magnitude, whereas changing pulse width changes spectral magnitude. 6.5 compares filter length M, tone-dependent gain, group delay, and the effect of assumed zero prehistory at startup. Do not teach that attenuation at every high frequency changes monotonically as M increases.

When extending to additional chapters, ensure the focus controls and their options exist in the native DOM, and test only currently visible plots/controls. In Guided mode auxiliary controls are intentionally collapsed, while Free Exploration retains the native controls.

## Final student-facing UI standard — 2026-11-29

The three pilot sections were compared by the number of concepts a student must coordinate, not by forcing the same numerical model everywhere.

| Pilot | Learning mode | Primary native controls | Essential evidence | Common misconception |
| --- | --- | --- | --- | --- |
| 6.1 Digital Frequency | Concept discovery | signal frequency `f`, sampling frequency `fs` | CT waveform versus DT samples | believing a continuous curve and its sampled sequence are the same representation |
| 6.3 Time Shift & Phase | Mathematical relationship | delay `n0`, pulse width `M` | delayed stems, unchanged magnitude and linear phase difference | assuming equal magnitude spectra mean identical temporal signals |
| 6.5 Digital Filtering | Engineering tradeoff | moving-average length `M`, startup mode | input/output traces, gains at useful/noise frequencies, group delay | assuming longer averages suppress every high frequency monotonically |

**Required DOM and visual reading order (including mobile):**

1. **Predict + Change:** a single prediction question with optional one-line answer, one concise change instruction, and only the currently relevant real native controls. A Guided/Explore toggle and experiment 1–4 tabs remain at the top.
2. **Observe:** use the native charts in their existing responsive layout. Do not duplicate graphs or add more instructional graph cards.
3. **Checkpoint:** after the charts in DOM (never before the graphs on mobile), show one concise observation direction, three answer choices, feedback and optional explanation.
4. **Explain:** original metrics and collapsible mathematical derivations remain available after the checkpoint.

**Reduce duplications:** Hide the native Change overlabel, redundant Reset/Play buttons, and repeated observe-bridge text only while Guided is active. The native buttons and all controls must return in Free Exploration. Avoid another full-size explanation card or duplicating graph captions. Preserve the native section plots, titles, legends, control identifiers and formula renderer.

**Text and units:** Use short, student-facing action verbs (“Predict”, “Change”, “Observe”, “Check”), small controls, and fixed parameters in compact mathematical shorthand. Do not append `Hz` to every numeric value: sample count, delay, filter length and startup state have different units. In Mixed mode, English remains before Korean.

**Test requirements:** Both `tests/ss-ch6-guided-visual.mjs` and `tests/ss-ch6-guided-reuse.mjs` assert the DOM reading order. They also verify original graphs, focused native controls, checkpoint feedback, Free Exploration recovery, absence of horizontal overflow and document-height stability at desktop 1366px and mobile 390px. `tests/ss-ch6-math-all-sections.mjs` continues verifying other Chapter 6 experiments.

This is an **implementation and automated UI review**, not proof of improved student learning outcomes. A student usability pilot should separately measure number of completed steps, errors in Checkpoints, whether students can explain the corresponding formula, and the amount of scrolling required to compare controls and evidence.

## Chapter 2 and Chapter 3 first cross-chapter adapters

The next expansion uses the unchanged native labs rather than porting numerical code to the shared controller:

- Chapter **2.2**, `dtflip` (Discrete Convolution: 4 Steps): four reference configurations `(n,b)=(0,0.5),(1,0.5),(2,0.5),(2,1)`; observe how the support overlap evolves and how changing `b` changes the selected output sample. Confirm each statement in the original flip/shift, product and output graphs. The original five-phase flip/shift animation stays available.
- Chapter **3**, `gibbs` (Fourier Partial Sums & Gibbs): four configurations `M=1,3,8,24`. Students distinguish approximation quality from ringing near a jump, and separate convergence to the midpoint at the discontinuity from persistent Gibbs overshoot beside the jump.
- `assets/ss-guided-ch2-3-config.js` contains 8 experiment descriptions and their bilingual one-question checkpoints.
- `assets/ss-guided-ch2-3-adapter.js` hooks into the existing `lab.state`, `ctl_*` inputs, `updateModule()`, and existing Canvas. It mounts after the native render and every subsequent Section navigation.
- `assets/ss-guided-foundations.css` provides a scoped mobile/desktop presentation without altering the graph sizing model.
- `tests/ss-guided-ch2-3.mjs` audits both chapters and both breakpoints, existing Canvas pixels, reference values, native focused controls, checkpoint feedback, Free Exploration and scroll-height stability.

All other modules in Chapters 2 and 3 retain their existing controls and presentation. Checkpoint content should be reviewed for learning impact separately from automated functional QA.
