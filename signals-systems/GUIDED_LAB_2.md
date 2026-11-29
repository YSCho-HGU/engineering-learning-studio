# Guided Lab 2.0 — shared instructional engine

## Pilot and compatibility

Chapter 6.1 is the first adopter. The native `state.periodic`, `renderModule()`, canvas renderer, axis calculations, ResizeObserver, language and theme selectors remain the only sources of truth for the experiment. Guided Lab 2.0 is a thin instructional controller.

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
