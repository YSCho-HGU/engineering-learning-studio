/* Chapter 7 authored UI labels. Preserve controls, values and plot DOM. */
(function(){
"use strict";
const TERMS={"Analog tone f (Hz)":"아날로그 신호 주파수 f (Hz)","Sampling fₛ (Hz)":"표본화 주파수 fₛ (Hz)","Signal band B (Hz)":"신호 대역폭 B (Hz)","Tone f (Hz)":"신호 주파수 f (Hz)","Interference rejection (%)":"간섭 제거율 (%)","ADC bits":"ADC 비트 수","DAC sample rate (Hz)":"DAC 표본화 주파수 (Hz)"};
const STAGES=[["predict","Predict","예측","Think before changing parameters","변수를 바꾸기 전에 생각해 보세요"],["change","Change","변경","Adjust parameters","변수를 조절하세요"],["observe","Observe","관찰","Read the graphs","그래프를 관찰하세요"],["explain","Explain","설명","Guided derivation and interpretation","단계별 유도와 해석"]];
const mode=()=>window.ELSLanguage?.get?.()||"mixed";
const pair=(en,ko)=>mode()==="en"?en:mode()==="ko"?ko:en+" · "+ko;
function update(){
 for(const [id,en,ko,detail,detailKo] of STAGES){
  const head=document.querySelector(".ss7-stage-"+id+" .ss7-stage-head > span:last-child");
  if(!head)continue;
  let label=[...head.childNodes].find(n=>n.nodeType===Node.TEXT_NODE);
  if(label&&label.nodeValue!==pair(en,ko)+" ")label.nodeValue=pair(en,ko)+" ";
  const small=head.querySelector("small");
  if(small&&small.textContent!==pair(detail,detailKo))small.textContent=pair(detail,detailKo);
 }
 document.querySelectorAll("#controls .control > label").forEach(el=>{
   const current=el.textContent.trim();
   const original=Object.hasOwn(TERMS,current)?current:el.dataset.ssCanonicalLabel;
   if(!original||!Object.hasOwn(TERMS,original))return;
   if(!el.dataset.ssCanonicalLabel)el.dataset.ssCanonicalLabel=original;
   const value=pair(original,TERMS[original]);
   if(el.textContent!==value)el.textContent=value;
 });
}
let pending=false;
function queue(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;update()})}
function init(){
 const controls=document.getElementById("controls");if(!controls)return;
 new MutationObserver(records=>{if(records.some(r=>r.addedNodes.length||r.removedNodes.length))queue()}).observe(controls,{childList:true});
 document.addEventListener("els-language-change",queue);
 document.addEventListener("ss-ch7-experiment-change",queue);
 window.ELSLanguage?.subscribe?.(queue);
 queue();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
