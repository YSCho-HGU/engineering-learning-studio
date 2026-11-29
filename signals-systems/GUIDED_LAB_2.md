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
3. **Observe:** one short direction next to the existing graphs.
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
