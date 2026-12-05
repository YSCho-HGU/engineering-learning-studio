/* FFT 01 guided discovery: one connected learning loop, without changing FFT math. */
(function(){
"use strict";
const root=document.getElementById("ss-fft-root");
if(!root)return;
// The legacy study-path script executes during defer before DOMContentLoaded.
root.removeAttribute("data-fft-path-lesson");
const $=id=>document.getElementById(id);
const lang=()=>window.ELSLanguage?.get?.()||"mixed";
const tr=(en,ko)=>lang()==="en"?en:lang()==="ko"?ko:en+"\n"+ko;
const set=(id,value)=>{const el=$(id);if(el)el.value=String(value)};
const workflow=document.createElement("section");
workflow.className="fft01-journey";
workflow.setAttribute("aria-label","FFT 01 guided discovery");
root.querySelector(".ss-fft-intro").after(workflow);
let step=0,completed=false,observed=false,feedback="";
const one=()=>window.SSFFTFoundations?.analyze(window.SSFFTFoundations.sampleArray("one"),null);
const two=()=>window.SSFFTFoundations?.analyze(window.SSFFTFoundations.sampleArray("two"),null);
const near=(a,b)=>Number.isFinite(a)&&Math.abs(a-b)<0.0001;
const sampling=(preset,fs)=>{
 set("fft-preset",preset);
 set("fft-samples",window.SSFFTFoundations.sampleArray(preset).map(x=>Number(x.toFixed(7))).join(", "));
 $("fft-known").checked=fs!==null;
 $("fft-fs").disabled=fs===null;
 set("fft-fs",fs===null?8000:fs);
 $("fft-run").click();
 observed=true;
};
const steps=[
 {name:["01 · Predict","01 · 예측"],lead:["You have 16 samples of a sinusoid, but no sampling rate. Can an FFT identify its exact frequency in Hz?","정현파 표본 16개가 있지만 샘플링 주파수는 알려져 있지 않습니다. FFT만으로 정확한 Hz 값을 알아낼 수 있을까요?"],choices:[["Yes, FFT automatically finds Hz.","예. FFT가 Hz를 자동으로 알아냅니다."],["No, it identifies bins but needs fs for Hz.","아니요. Bin은 알 수 있지만 Hz에는 fs가 필요합니다."]],answer:"1"},
 {name:["02 · Discover the bin","02 · 주파수 Bin 발견"],lead:["Run the FFT for the 16 samples with unknown fs. Read the tallest non-DC peak. What is its bin index k?","fs가 없는 16개 표본에 FFT를 실행하세요. DC를 제외한 가장 큰 피크의 Bin 번호 k는 얼마인가요?"],numeric:3},
 {name:["03 · Convert to Hz","03 · Hz로 해석"],lead:["Keep the 16 samples unchanged, set fs to 8000 Hz, and run again. What frequency does k=3 represent?","16개 표본을 그대로 두고 fs를 8000 Hz로 설정해 다시 실행하세요. k=3은 몇 Hz인가요?"],numeric:1500},
 {name:["04 · Transfer the idea","04 · 새로운 조건에 적용"],lead:["Keep x[n] unchanged and use fs=16000 Hz. What frequency does the SAME k=3 represent?","x[n]을 유지한 채 fs=16000 Hz로 변경하세요. 같은 k=3은 몇 Hz인가요?"],numeric:3000},
 {name:["05 · Independent challenge","05 · 독립 탐구"],lead:["Now use the 32-sample two-tone record without fs. Find the two dominant FFT bin indices. Enter the smaller and larger k.","이제 fs가 없는 32개 표본의 두 정현파 데이터를 분석하세요. 주요 피크 두 개의 Bin 번호를 작은 것부터 입력하세요."],pair:[3,7]}
];
function restoreStepDefaults(){
 // Reuse the original settings button; the old generic handler is suppressed.
 // A restoration never counts as independent observation or verified evidence.
 const preset=step===4?"two":"one";
 const fs=step===2?8000:step===3?16000:null;
 sampling(preset,fs);
 observed=false;completed=false;
 window.SSFFTProgress?.invalidate("01");feedback=tr(
  "Default settings restored for this step. Previous answer verification was cleared. Run the experiment again to confirm your observation.",
  "현재 단계의 기본 설정을 복원했습니다. 이전 답변 검증도 초기화했습니다. 실험을 다시 실행하여 확인하세요."
 );
 showResults(step>0);
 build();
 const msg=$("fft01-feedback");if(msg)msg.dataset.result="pending";
 root.querySelector(".ss-fft-controls")?.scrollIntoView({behavior:"smooth",block:"start"});
}
function labelReset(){
 const b=$("fft-reset");if(!b)return;
 b.textContent=tr("Restore default settings","기본값 복원");
 b.setAttribute("aria-label",tr("Restore default settings for current FFT 01 step","FFT 01 현재 단계의 기본 설정 복원"));
}
function showResults(visible){
 root.classList.toggle("fft01-revealed",visible);
 // The result data are initially hidden; calculations remain available to the existing engine.
}
function build(){
 const spec=steps[step];
 workflow.replaceChildren();
 const top=document.createElement("div");top.className="fft01-heading";
 const h=document.createElement("h2");h.textContent=tr(...spec.name);
 const progress=document.createElement("span");progress.textContent=tr("Step "+(step+1)+" of 5","5단계 중 "+(step+1)+"단계");
 top.append(h,progress);workflow.append(top);
 const intro=document.createElement("p");intro.textContent=tr(...spec.lead);workflow.append(intro);
 const form=document.createElement("form");form.className="fft01-answer";
 const label=document.createElement("label");label.textContent=tr("Your answer","내 답변");
 let input;
 if(spec.choices){
  input=document.createElement("select");
  const placeholder=document.createElement("option");placeholder.value="";placeholder.textContent=tr("Choose before revealing the FFT","FFT 결과를 보기 전에 선택하세요");input.append(placeholder);
  spec.choices.forEach((p,j)=>{const opt=document.createElement("option");opt.value=String(j);opt.textContent=tr(...p);input.append(opt)});
 }else if(spec.pair){
  input=document.createElement("input");input.type="text";input.placeholder=tr("Example: 2, 5","예: 2, 5");input.autocomplete="off";
 }else{
  input=document.createElement("input");input.type="number";input.step="any";input.placeholder=step===1?"k":tr("Frequency (Hz)","주파수 (Hz)");
 }
 input.required=true;input.id="fft01-answer";label.htmlFor=input.id;label.append(input);form.append(label);
 const actionRow=document.createElement("div");actionRow.className="fft01-actions";
 if(step>0){
  const run=document.createElement("button");run.type="button";run.className="fft01-experiment";run.textContent=tr("Set up and run this experiment","이 단계의 실험 설정·실행");
  run.addEventListener("click",()=>{
   if(step===1)sampling("one",null);
   if(step===2)sampling("one",8000);
   if(step===3)sampling("one",16000);
   if(step===4)sampling("two",null);
   feedback=tr("Experiment ready. Inspect the time samples and FFT graph, then submit your own answer.","실험이 실행됐습니다. 표본과 FFT 그래프를 관찰하고 스스로 답을 제출하세요.");
   updateFeedback();
   $("fft-graphs")?.scrollIntoView({behavior:"smooth",block:"center"});
  });
  actionRow.append(run);
 }
 const check=document.createElement("button");check.type="submit";check.className="fft01-verify";check.textContent=tr("Check my answer","내 답변 확인");actionRow.append(check);
 form.append(actionRow);
 const message=document.createElement("p");message.id="fft01-feedback";message.className="fft01-feedback";message.setAttribute("role","status");message.setAttribute("aria-live","polite");
 form.append(message);workflow.append(form);
 const next=document.createElement("button");next.type="button";next.className="fft01-next";next.hidden=true;next.textContent=step===4?tr("Finish discovery","학습 완료"):tr("Continue to next discovery","다음 발견으로 이동");
 workflow.append(next);
 next.addEventListener("click",()=>{
  if(step===4){
   window.SSFFTProgress?.publish({lesson:"01",level:"transfer-confirmed",evidence:{prediction:true,nativeResult:true,transfer:true,measurement:{completedStages:5}}});
   completed=true;feedback=tr("Completed! You identified FFT bins, converted them to Hz with fs, and applied the idea to new samples.","완료했습니다! FFT Bin을 발견하고 fs로 Hz를 해석한 뒤 새로운 표본에도 적용했습니다.");
   updateFeedback();next.hidden=true;return;
  }
  step++;observed=false;feedback="";build();
  if(step===1){showResults(true);sampling("one",null);}
  workflow.scrollIntoView({behavior:"smooth",block:"start"});
 });
 form.addEventListener("submit",e=>{
  e.preventDefault();
  const raw=input.value.trim();
  let correct=false,validEvidence=true;
  if(step===0)correct=raw===spec.answer;
  else if(step===4){
   const vals=raw.split(/[,; \s]+/).filter(Boolean).map(Number);
   correct=vals.length===2&&vals[0]===3&&vals[1]===7;
   validEvidence=observed&&$("fft-preset").value==="two"&&!$("fft-known").checked;
  }else{
   correct=near(Number(raw),spec.numeric);
   validEvidence=observed&&$("fft-preset").value==="one"&&$("fft-known").checked===(step>1)&&
    (step===1||near(Number($("fft-fs").value),step===2?8000:16000));
  }
  if(!validEvidence)feedback=tr("First run the experiment with this step's settings. Check the graph, not only the target number.","먼저 이 단계의 설정으로 실험을 실행하고 그래프를 살펴보세요. 숫자만 맞히는 과제가 아닙니다.");
  else if(!correct)feedback=tr("Not yet. Compare your answer with the FFT spectrum and f=k·fs/N, then try again.","아직 맞지 않습니다. FFT 스펙트럼과 f=k·fs/N을 비교해 다시 답해 보세요.");
  else{
   feedback=step===0?tr("Correct. Without fs, FFT has no physical Hz scale. You may now reveal the spectrum.","정답입니다. fs가 없으면 FFT 결과에 물리적인 Hz 축을 붙일 수 없습니다. 이제 스펙트럼을 확인해 보세요."):
    step===1?tr("Correct. k=3 and k/N=3/16=0.1875 cycles/sample.","정답입니다. k=3이며 k/N=3/16=0.1875 cycles/sample입니다."):
    step===2?tr("Correct. 3×8000/16 = 1500 Hz.","정답입니다. 3×8000/16 = 1500 Hz입니다."):
    step===3?tr("Correct. The FFT coefficients and k are unchanged; only the physical Hz interpretation doubles.","정답입니다. FFT 계수와 k는 그대로이고 Hz 단위의 해석만 두 배가 됩니다."):
    tr("Correct. Both k=3 and k=7 are identifiable without fs. You do not yet know their Hz values.","정답입니다. fs 없이도 k=3과 k=7을 찾을 수 있지만 Hz 값은 아직 모릅니다.");
   next.hidden=false;
   if(step===0)window.SSFFTProgress?.publish({lesson:"01",level:"exploring",evidence:{prediction:true}});
  }
  message.dataset.result=validEvidence&&correct?"correct":"retry";updateFeedback();
 });
 updateFeedback();
}
function updateFeedback(){const el=$("fft01-feedback");if(el)el.textContent=feedback;}
function init(){
 // The old separate learning bridge and duplicate quizzes must not appear for FFT 01.
 ["fft-practice-title","fft-checkpoint-title"].forEach(id=>$(id)?.closest("section")?.setAttribute("hidden",""));
 const workspace=root.querySelector(".ss-fft-workspace"),graphs=$("fft-graphs"),results=root.querySelector(".ss-fft-results");
 if(workspace&&graphs&&results)results.prepend(graphs);
 // Results are hidden only before the student's first independent prediction.
 // Capture the existing engine reset event so it cannot unexpectedly jump
 // back to the first example or leave step verification in a stale state.
 $("fft-reset").addEventListener("click",e=>{
  e.preventDefault();e.stopImmediatePropagation();restoreStepDefaults();
 },true);
 // Input fires at the actual edit, not on a later textarea blur during a checkbox click.
 root.querySelector(".ss-fft-controls")?.addEventListener("input",event=>{
  if(!event.isTrusted||event.target?.id==="fft-reset")return;
  observed=false;completed=false;
  window.SSFFTProgress?.invalidate("01");
  const next=workflow.querySelector(".fft01-next");if(next)next.hidden=true;
  feedback=tr("Settings changed. Run this step again before confirming your answer.",
              "설정이 변경되었습니다. 답변을 확인하기 전에 현재 단계를 다시 실행하세요.");
  updateFeedback();
 });
 showResults(false);
 build();labelReset();
 window.ELSLanguage?.subscribe?.(()=>{const old=$("fft01-answer")?.value||"";build();if($("fft01-answer"))$("fft01-answer").value=old;labelReset();});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();