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
/* A short, authored change/observe pair for the *current* experiment.
 * Predict, derivations and mathematical details retain their original homes.
 * In particular do not alter any original equation, control input or plot node.
 */
function activeLesson(){
 let el;
 if(chapter===1){el=document.querySelector('[data-exp].active');return Number(el?.dataset.exp||1)-1}
 if(chapter>=2&&chapter<=4){el=document.querySelector('[data-nav].active');return Number(el?.dataset.nav||0)}
 if(chapter===5){el=document.querySelector('[data-lab].on');const order=['weight','roc','pairs','props','inverse','stability','rc','second'];return Math.max(0,order.indexOf(el?.dataset.lab))}
 if(chapter===6){el=document.querySelector('[data-nav].active');const order=['periodic','pairs','phase','phasor','filter','fft'];return Math.max(0,order.indexOf(el?.dataset.nav))}
 if(chapter===7)return (window.SSChapter7?.currentExperiment||1)-1;
 if(chapter===8)return (window.SSChapter8?.currentExperiment||1)-1;
 return 0;
}
function focusHost(){
 if(chapter===1)return document.querySelector('#controls');
 if(chapter>=2&&chapter<=4)return document.querySelector('#labControls');
 if(chapter===5)return document.querySelector('#page .lab > aside.panel');
 if(chapter===6)return document.querySelector('#content .experiment > aside.controls');
 if(chapter===7)return document.querySelector('.ss7-stage-change');
 if(chapter===8)return document.querySelector('.ss8-stage-change');
 return null;
}
function updateFocusedDirections(){
 const host=focusHost();if(!host)return;
 const directions=window.SSFocusedLessons?.get(chapter,activeLesson());
 if(!directions)return;
 let panel=host.querySelector(':scope > .ss-learning-focus');
 if(!panel){
  panel=document.createElement('section');
  panel.className='ss-learning-focus';panel.setAttribute('aria-label','Focused lab directions');
  panel.innerHTML='<div class="ss-learning-focus-step"><strong></strong><p></p></div><div class="ss-learning-focus-step"><strong></strong><p></p></div>';
  const head=host.querySelector(':scope > .ss7-stage-head,:scope > .ss8-stage-head');
  const ctl=host.querySelector(':scope > .control-grid,:scope > #controls,:scope > .controls,:scope > .panel-head');
  if(chapter===5&&host.querySelector(':scope > .controlgrid'))host.querySelector(':scope > .controlgrid').before(panel);
  else if(head)head.after(panel);else if(ctl)ctl.before(panel);else host.prepend(panel);
 }
 const modeNow=mode(),bilingual=modeNow==='mixed';
 const lines=panel.querySelectorAll('.ss-learning-focus-step');
 const pairs=[[directions[0],directions[1]],[directions[2],directions[3]]];
 lines.forEach((line,i)=>{
  line.querySelector('strong').textContent=i===0?local('Change','변경'):local('Observe','관찰');
  const p=line.querySelector('p');
  // Separate language lines rather than blending duplicate sentences.
  const items=modeNow==='en'?[['en',pairs[i][0]]]:modeNow==='ko'?[['ko',pairs[i][1]]]:[['en',pairs[i][0]],['ko',pairs[i][1]]];
  if(p.dataset.focusSignature===JSON.stringify(items))return;
  p.dataset.focusSignature=JSON.stringify(items);
  p.replaceChildren(...items.map(([lang,body])=>{
   const line=document.createElement('span');line.lang=lang;line.className='ss-learning-focus-lang';line.dataset.focusSource=body;line.textContent=body;return line;
  }));
 });
 // A generic hero hint duplicates this focused task across chapters 2–4.
 if(chapter>=2&&chapter<=4){
  const repeated=document.querySelector('#content .hero-callout > .hint');
  if(repeated&&/Fixed axes.*Change one variable.*Compare the graphs/.test(repeated.textContent||''))repeated.hidden=true;
 }
 // De-duplicate generic directions only when a specific authored instruction is visible.
 for(const el of host.querySelectorAll(':scope > .notice,:scope > .smallnote,:scope > .ss-learning-action-cue')){
  if(el===panel||el.closest('.ss-learning-focus'))continue;
  const t=el.textContent||'';
  if(/Change one variable, compare the graphs|Fixed axes.*Compare the graphs|Change one value, then compare|값 하나만 바꾼 뒤 옆 그래프를 비교/.test(t))el.hidden=true;
 }
}
function apply(){
 eqLabel();expandBackground();noteToDisclosure();moveChapter8Context();closeChapter7Guidance();updateFocusedDirections();
 const change=chapter===7?document.querySelector(".ss7-stage-change"):
  chapter===8?document.querySelector(".ss8-stage-change"):null;
 // The authored, experiment-specific cues replace generic one-size-fits-all text.
 const more=document.querySelector("details.ss-learning-more > summary");
 if(more&&chapter===7)more.textContent=name("Try another comparison","다른 조건도 비교해 보기");
}
let queued=false;
function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;apply()})}
function start(){
 // Some chapters construct the entire shell after DOMContentLoaded.
 // Observe root creation as well as replacement of a lesson inside it.
 new MutationObserver(records=>{
  if(records.some(r=>r.type==="childList"&&(
   r.target.matches?.("#nav,#content,#page,#controls")||
   [...r.addedNodes].some(n=>n.nodeType===1&&
    (n.matches?.("#nav,#content,#page,#controls")||
     n.querySelector?.("#nav,#content,#page,#controls")))
  )))schedule();
 }).observe(document.body,{childList:true,subtree:true});
 document.addEventListener("click",event=>{
  if(event.target.closest?.("[data-exp],[data-nav],[data-lab]"))schedule();
 });
 window.ELSLanguage?.subscribe?.(schedule);
 document.addEventListener("els-language-change",schedule);
 document.addEventListener("ss-ch7-experiment-change",schedule);
 document.addEventListener("ss-ch8-experiment-change",schedule);
 schedule();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});
else start();
})();
