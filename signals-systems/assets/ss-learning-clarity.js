/* A presentation-only learning rhythm for native S&S Chapters 1-8.
 * Three responsibilities: keep the key formula separate from prose, make long
 * context optional, and keep parameter controls adjacent to the graphs.
 * Never writes model data, input values, equations, or SVG/canvas internals. */
(function(){
"use strict";
const chapter=Number((location.pathname.match(/chapter([1-8])\.html/)||[])[1]||0);
if(!chapter)return;
const ROOTS={
 1:"#nav",2:"#content",3:"#content",4:"#content",
 5:"#page",6:"#content",7:"#controls",8:"#controls"
};
const mode=()=>window.ELSLanguage?.get?.()||"mixed";
const local=(en,ko)=>mode()==="ko"?ko:mode()==="en"?en:en+" · "+ko;
const name=(en,ko)=>local(en,ko);
const panels={
 1:{heading:".main h2 + p, .ss-ch1-workspace-top + p",formula:"#formula",note:".ss-found-controls .ss-found-action-cue"},
 2:{heading:"#content .heading > p",formula:"#content .hero-callout #formula",note:"#labControls .notice"},
 3:{heading:"#content .heading > p",formula:"#content .hero-callout #formula",note:"#labControls .notice"},
 4:{heading:"#content .heading > p",formula:"#content .hero-callout #formula",note:"#labControls .notice"},
 5:{heading:"#page .heading > p",formula:"#page > .formula #formula",note:"#page .panel > .smallnote"},
 6:{heading:"#content .heading > p",formula:"#content .hero-callout #formula",note:"#content .controls > .notice"},
 7:{heading:".ss7-chapter-lead > #intro",formula:".ss7-key-equation",note:".ss7-sampling-guidance"},
 8:{heading:".ss8-chapter-lead > #intro",formula:".ss8-key-equation",note:".ss8-comparison-context"}
};
function microCue(parent){
 if(!parent)return;
 let cue=parent.querySelector(":scope > .ss-learning-action-cue");
 if(!cue){cue=document.createElement("p");cue.className="ss-learning-action-cue";const head=parent.querySelector(":scope > .ss7-stage-head,:scope > .ss8-stage-head");if(head)head.after(cue);else parent.prepend(cue)}
 cue.textContent=local("Change one value, then compare the adjacent graphs.","값 하나만 바꾼 뒤 옆 그래프를 비교하세요.");
}
function eqLabel(){
 const el=document.querySelector(panels[chapter].formula);
 if(!el)return;
 // Do not insert labels into #formula itself: numerical renderers own it.
 const host=el.closest(".hero-callout")||
   (el.parentElement?.matches(".formula")?el.parentElement:null);
 if(el.closest(".ss7-key-formula,.ss8-key-formula"))return;
 let label=host?.querySelector(":scope > .ss-learning-equation-label")||
   (el.previousElementSibling?.matches(".ss-learning-equation-label")?el.previousElementSibling:null);
 if(!label){
  label=document.createElement("div");label.className="ss-learning-equation-label";
  if(host)host.insertBefore(label,host.firstChild);else el.before(label);
 }
 label.textContent=name("Key relation","핵심 관계식");
}
function expandBackground(){
 const el=document.querySelector(panels[chapter].heading);
 if(!el)return;
 // Do not collapse formulas or small introductory text. Keep the authored
 // paragraph in place: existing chapter-specific translators need its selector.
 const long=(el.textContent||"").trim().length>=190;
 let toggle=el.nextElementSibling?.matches(".ss-learning-expand")?el.nextElementSibling:null;
 if(!long){el.classList.remove("ss-learning-condensed");if(toggle)toggle.remove();return}
 el.classList.add("ss-learning-condensed");
 if(!toggle){toggle=document.createElement("button");toggle.type="button";toggle.className="ss-learning-expand";toggle.setAttribute("aria-expanded","false");toggle.addEventListener("click",()=>{
   const expanded=toggle.getAttribute("aria-expanded")!=="true";
   toggle.setAttribute("aria-expanded",String(expanded));
   el.classList.toggle("ss-learning-expanded",expanded);
   toggle.textContent=local(expanded?"Show less":"Read the concept",expanded?"접기":"개념 설명 펼치기");
 });el.after(toggle)}
 toggle.textContent=local(toggle.getAttribute("aria-expanded")==="true"?"Show less":"Read the concept",toggle.getAttribute("aria-expanded")==="true"?"접기":"개념 설명 펼치기");
}
function noteToDisclosure(){
 const el=document.querySelector(panels[chapter].note);
 if(!el||chapter===7||chapter===8)return;
 // Educational prose stays in its original semantic section; only its
 // presentation becomes a collapsible explanation instead of a long control.
 const wrapper=el.closest("details.ss-learning-more");
 if(wrapper){const summary=wrapper.querySelector(":scope > summary");if(summary)summary.textContent=name("Why this works","왜 그럴까요?");return}
 if((el.textContent||"").trim().length<95)return;
 const details=document.createElement("details");
 details.className="ss-learning-more";
 const summary=document.createElement("summary");
 summary.textContent=name("Why this works","왜 그럴까요?");
 el.before(details);details.append(summary,el);
}
function moveChapter8Context(){
 if(chapter!==8)return;
 const context=document.querySelector("#controls .ss8-comparison-context");
 if(!context)return;
 const target=document.querySelector(".ss8-stage-predict");
 if(!target)return;
 context.classList.add("ss-learning-explainer");
 target.append(context);
}
function closeChapter7Guidance(){
 if(chapter!==7)return;
 const el=document.querySelector(".ss7-sampling-guidance");
 if(!el||el.closest("details.ss-learning-more"))return;
 const wrapper=document.createElement("details");wrapper.className="ss-learning-more";
 const summary=document.createElement("summary");summary.textContent=name("Try another comparison","다른 조건도 비교해 보기");
 el.before(wrapper);wrapper.append(summary,el);
}
function apply(){
 eqLabel();expandBackground();noteToDisclosure();moveChapter8Context();closeChapter7Guidance();
 const change=chapter===7?document.querySelector(".ss7-stage-change"):
  chapter===8?document.querySelector(".ss8-stage-change"):null;
 if(change)microCue(change);
 const more=document.querySelector("details.ss-learning-more > summary");
 if(more&&chapter===7)more.textContent=name("Try another comparison","다른 조건도 비교해 보기");
}
let queued=false;
function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;apply()})}
function start(){
 const root=document.querySelector(ROOTS[chapter]);
 if(root){
  new MutationObserver(records=>{
   if(records.some(r=>r.type==="childList"&&r.target===root))schedule();
  }).observe(root,{childList:true});
 }
 document.addEventListener("els-language-change",schedule);
 document.addEventListener("ss-ch7-experiment-change",schedule);
 document.addEventListener("ss-ch8-experiment-change",schedule);
 schedule();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});
else start();
})();
