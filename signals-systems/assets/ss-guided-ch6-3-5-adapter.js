/* 6.3 and 6.5 native adapters. The original state and Canvas remain authoritative. */
(function(){
"use strict";
const core=window.SSGuidedLabCore,lessons=window.SSGuidedLessons||{};
if(!core)return;
const registry=window.SS6GuidedRegistry=window.SS6GuidedRegistry||{};
if(window.SS6GuidedLab)registry.periodic=window.SS6GuidedLab;
for(const id of ["phase","filter"]){
 const config=lessons[id==="phase"?"ch6-3":"ch6-5"];
 if(!config)continue;
 const specs=MODULES.find(m=>m.id===id)?.controls||[];
 const keys=specs.map(s=>s.key);
 const labels=id==="phase"?{m:"M",n0:"n₀"}:{m:"M",fu:"fᵤ",fn:"fₙ",an:"Aₙ",startup:"Interval"};
 const units=id==="phase"?{n0:" samples"}:{fu:" Hz",fn:" Hz"};
 const read=()=>({...state[id]});
 const adapter={
  dom:{root:"ss6-guided-root",check:"ss6-guided-check",more:"ss6-control-more",host:".ss6-guided-embedded"},
  isActive:()=>active===id,
  controlKeys:keys,
  controlLabels:labels,
  controlUnits:units,
  controlWrap:key=>document.getElementById("wrap_"+key),
  controlInput:key=>document.getElementById("ctrl_"+key),
  isControlInput:el=>active===id&&keys.includes(el?.dataset?.ctrl),
  read,
  matches:preset=>Object.entries(preset).every(([k,v])=>state[id][k]===v),
  apply:preset=>{
   if(active!==id)return;
   for(const [key,value] of Object.entries(preset)){
    const el=document.getElementById("ctrl_"+key);
    if(!el)continue;
    el.value=String(value);
    el.dispatchEvent(new Event("input",{bubbles:true}));
   }
  },
  annotate:()=>{}, // native plots provide grounded data; no fabricated pixel rings
  onPaint:()=>{} // native requestUpdate is already bound to actual sliders
 };
 registry[id]=core.create(config,adapter);
}
})();