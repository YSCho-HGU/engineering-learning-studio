/* Guided Lab 2.0 bridge for the native Chapter 2 and Chapter 3 labs.
   This adapter adds only instructions and checkpoints; numerical models,
   native controls, graph canvases and the original guided derivation remain unchanged. */
(function(){
"use strict";
const chapter=document.documentElement.dataset.ssFoundationChapter;
const key=chapter==="2"?"ch2-dtflip":chapter==="3"?"ch3-gibbs":null;
const config=window.SSGuidedLessons?.[key];
const core=window.SSGuidedLabCore;
if(!config||!core)return;
const native=()=>MODULES[lab.active];
const isActive=()=>native()?.id===config.native;
const source=()=>lab.state[config.native];
const getControl=k=>document.getElementById("ctl_"+k);
const controls=MODULES.find(m=>m.id===config.native).controls;
function ensureUI(){
 if(!isActive())return false;
 const host=document.querySelector("#content .experiment");
 if(!host)return false;
 host.classList.add("ss6-guided-embedded","ss-foundation-guided");
 const aside=host.querySelector(".controls"),grid=aside?.querySelector(".control-grid"),charts=host.querySelector(".body-col .charts");
 if(!aside||!grid||!charts)return false;
 for(const ctrl of grid.querySelectorAll(".ctrl")){
  const input=ctrl.querySelector("[data-key]");
  if(input)ctrl.id="wrap_"+input.dataset.key;
 }
 if(!document.getElementById("ss6-guided-root")){
  const root=document.createElement("section");root.id="ss6-guided-root";
  root.setAttribute("aria-label","Guided Lab prediction and experiment steps");
  grid.before(root);
 }
 if(!document.getElementById("ss6-control-more")){
  const more=document.createElement("div");more.id="ss6-control-more";more.setAttribute("aria-label","Additional experiment parameters");
  grid.after(more);
 }
 if(!document.getElementById("ss6-guided-check")){
  const check=document.createElement("section");check.id="ss6-guided-check";
  check.setAttribute("aria-label","Observation and understanding checkpoint");
  charts.after(check);
 }
 return true;
}
const adapter={
 dom:{root:"ss6-guided-root",check:"ss6-guided-check",more:"ss6-control-more",host:".ss-foundation-guided"},
 isActive,controlKeys:controls.map(c=>c.key),
 controlLabels:Object.fromEntries(controls.map(c=>[c.key,({n:"n",b:"b",M:"M"}[c.key]||c.key)])),
 controlUnits:Object.fromEntries(controls.filter(c=>c.unit).map(c=>[c.key,c.unit])),
 controlWrap:k=>document.getElementById("wrap_"+k),
 controlInput:getControl,
 isControlInput:el=>!!el?.closest?.(".ss-foundation-guided .control-grid")&&controls.some(c=>c.key===el.dataset.key),
 read:()=>({...source()}),
 matches:preset=>Object.entries(preset).every(([k,v])=>source()[k]===v),
 apply:preset=>{
  if(!isActive())return;
  for(const [key,value] of Object.entries(preset)){
   const input=getControl(key);
   if(!input)continue;
   input.value=String(value);
   input.dispatchEvent(new Event("input",{bubbles:true}));
  }
 },
 annotate:()=>{},onPaint:()=>{}
};
const controller=core.create(config,adapter);
window.SSFoundationGuided={
 mount(){if(ensureUI())controller.mount();},
 inspect:()=>controller.inspect(),controller
};
window.SSFoundationGuided.mount();
})();