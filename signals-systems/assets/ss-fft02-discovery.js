/* FFT 02: staged discovery, paired observations and independent checks.
 * Native SSFFTResolution computation/graphs remain the source of truth.
 */
(function(){
"use strict";
const root=document.querySelector("main[data-fft-path-lesson='resolution']");
if(!root)return;
// Prevent a second instructional path from mounting during deferred script execution.
root.removeAttribute("data-fft-path-lesson");
const $=id=>document.getElementById(id);
const language=()=>window.ELSLanguage?.get?.()||"mixed";
const t=(en,ko)=>language()==="ko"?ko:language()==="en"?en:en+"\n"+ko;
const steps=[
 {title:["01 · Can you distinguish two tones?","01 · 두 정현파를 구별할 수 있을까요?"],
  goal:["Two frequencies are 48 Hz and 52 Hz, sampled at 256 Hz. Compare a short and a longer observation.","256 Hz로 표본화된 48 Hz와 52 Hz 정현파를 짧게 관찰한 경우와 길게 관찰한 경우를 비교합니다."],
  predict:["At fixed fs, what happens to the observation time when N increases from 64 to 128?","fs를 고정하고 N을 64에서 128로 늘리면 관측시간은 어떻게 될까요?"],
  choices:[["It doubles.","두 배가 됩니다."],["It stays the same.","변하지 않습니다."],["It halves.","절반이 됩니다."]],prediction:0,
  baseline:{experiment:"resolution",fs:256,N:64,separation:4,offset:.35,window:"rect",padding:1},
  compare:{experiment:"resolution",fs:256,N:128,separation:4,offset:.35,window:"rect",padding:1},
  compareLabel:["Increase observed N from 64 to 128","관측 표본 N을 64에서 128로 증가"],
  reflect:["Which statement is supported by the TWO measurements?","두 관측 결과가 뒷받침하는 설명은 무엇인가요?"],
  answers:[["T increases from 250 to 500 ms and fs/N decreases from 4 to 2 Hz.","T는 250→500 ms로 증가하고 fs/N은 4→2 Hz로 감소합니다."],["Only the FFT display gets denser; acquired samples stay at 64.","FFT 그림만 촘촘해지고 관측 표본은 64개로 유지됩니다."]],correct:0,
  why:["Longer observation supplies new measurements. Bin spacing fs/N is 4 Hz at N=64 and 2 Hz at N=128; clearer peak separation depends on window and signal conditions, not bin spacing alone.","긴 관측은 새로운 측정값을 제공합니다. fs/N은 N=64에서 4 Hz, N=128에서 2 Hz입니다. 실제 피크 분리 여부는 Bin 간격뿐 아니라 창 함수와 신호 조건에 좌우됩니다."]},
 {title:["02 · Where does leakage come from?","02 · 누설은 왜 생길까요?"],
  goal:["Move a sinusoid off its FFT bin, then compare Rectangular and Hann windows using the same N.","정현파를 FFT Bin 사이로 이동시키고, 동일한 N에서 직사각 창과 Hann 창을 비교합니다."],
  predict:["When a tone lies between FFT bins, will its DFT magnitude generally occupy only one bin?","정현파가 FFT Bin 사이에 있으면 DFT 크기가 일반적으로 한 Bin에만 나타날까요?"],
  choices:[["No, it spreads over several bins.","아니요. 여러 Bin에 분포합니다."],["Yes, FFT rounds it to one bin without leakage.","예. 누설 없이 한 Bin으로 반올림됩니다."]],prediction:0,
  baseline:{experiment:"leakage",fs:256,N:64,separation:4,offset:0,window:"rect",padding:1},
  compare:{experiment:"leakage",fs:256,N:64,separation:4,offset:.35,window:"rect",padding:1},
  compareLabel:["Move the tone off-bin (offset 0 → 0.35)","정현파를 Bin 사이로 이동(0 → 0.35)"],
  third:{experiment:"leakage",fs:256,N:64,separation:4,offset:.35,window:"hann",padding:1},
  thirdLabel:["Apply Hann while keeping the same observations","관측 표본은 유지하고 Hann 창 적용"],
  reflect:["What is the actual trade-off of the Hann window here?","이 상황에서 Hann 창을 사용할 때 나타나는 실제 절충 관계는 무엇인가요?"],
  answers:[["Distant sidelobes generally decrease, but the main lobe widens.","먼 부엽은 대체로 작아지고 주엽은 넓어집니다."],["Leakage disappears entirely and frequency resolution always improves.","누설이 완전히 사라지고 분해능이 항상 개선됩니다."]],correct:0,
  why:["Off-bin tones show leakage because a finite window truncates the waveform. Hann reduces distant sidelobes but broadens the main lobe, so it does not eliminate leakage.","유한 관측창으로 신호를 잘라내면 Bin 사이 주파수에서 누설이 나타납니다. Hann 창은 먼 부엽을 낮추지만 주엽을 넓히며 누설을 완전히 없애지는 않습니다."]},
 {title:["03 · Does zero-padding resolve more?","03 · Zero-padding으로 분해능이 증가할까요?"],
  goal:["Do not collect any new samples. Compare a 64-point record with 64-point and 256-point FFT grids.","새 표본을 측정하지 않고 N=64인 동일한 기록을 M=64와 M=256 FFT 격자로 비교합니다."],
  predict:["If only zero-padding increases M, does the observation time increase?","Zero-padding으로 M만 증가시키면 실제 관측시간도 늘어날까요?"],
  choices:[["No. Only the displayed FFT grid becomes denser.","아니요. FFT 표시 격자만 촘촘해집니다."],["Yes. Padding is identical to acquiring more samples.","예. Zero-padding은 표본을 더 측정하는 것과 같습니다."]],prediction:0,
  baseline:{experiment:"padding",fs:256,N:64,separation:4,offset:.35,window:"rect",padding:1},
  compare:{experiment:"padding",fs:256,N:64,separation:4,offset:.35,window:"rect",padding:4},
  compareLabel:["Add 4× zero-padding (M=64 → 256)","4배 Zero-padding 적용(M=64 → 256)"],
  reflect:["Which pair of values is correct after padding?","Zero-padding 후 수치의 올바른 조합은 무엇인가요?"],
  answers:[["T=250 ms unchanged, fs/N=4 Hz unchanged, displayed fs/M=1 Hz.","T=250 ms 및 fs/N=4 Hz는 그대로이고, 표시 fs/M=1 Hz입니다."],["T=1000 ms, new physical resolution is 1 Hz.","T=1000 ms가 되고 실제 분해능도 1 Hz가 됩니다."]],correct:0,
  why:["Zero-padding samples the same record's DTFT at denser frequency points; it does not add measured information. Do not equate fs/M with the underlying ability to separate two close tones.","Zero-padding은 같은 기록의 DTFT를 더 촘촘한 주파수 격자에서 평가할 뿐 측정 정보를 추가하지 않습니다. fs/M을 실제로 두 정현파를 구별하는 능력과 동일시해서는 안 됩니다."]}
];
let index=0,phase="predict",done=false,lastFeedback="",prediction="",reflection="";
const card=document.createElement("section");card.className="fft02-journey";card.id="fft02-journey";
root.querySelector(".ss-fft-r-intro").after(card);
const controls=$("fft-r-controls-title").closest("aside");
const results=$("fft-r-stats").closest(".ss-fft-r-results");
function setVisibility(show){
 root.classList.toggle("fft02-results-open",show);
 results.setAttribute("aria-hidden",String(!show));
}
function setup(cfg){
 const values={"fft-r-experiment":cfg.experiment,"fft-r-fs":cfg.fs,"fft-r-n":cfg.N,
 "fft-r-separation":cfg.separation,"fft-r-offset":cfg.offset,
 "fft-r-window":cfg.window,"fft-r-padding":cfg.padding};
 for(const [id,v]of Object.entries(values))$(id).value=String(v);
 $("fft-r-experiment").dispatchEvent(new Event("change",{bubbles:true}));
 $("fft-r-n").dispatchEvent(new Event("change",{bubbles:true}));
}
function button(label,onClick,cls=""){
 const b=document.createElement("button");b.type="button";b.className=cls;b.textContent=label;b.addEventListener("click",onClick);return b;
}
function select(options,value,onChange,label){
 const wrap=document.createElement("label");wrap.className="fft02-field";
 const txt=document.createElement("span");txt.textContent=label;
 const el=document.createElement("select");el.className="fft02-choice";
 const placeholder=document.createElement("option");placeholder.value="";placeholder.textContent=t("Choose your answer","답을 선택하세요");el.append(placeholder);
 options.forEach((pair,j)=>{const option=document.createElement("option");option.value=String(j);option.textContent=t(...pair);el.append(option)});
 el.value=value;el.addEventListener("change",()=>onChange(el.value));wrap.append(txt,el);return wrap;
}
function draw(){
 const s=steps[index];card.replaceChildren();
 const heading=document.createElement("div");heading.className="fft02-heading";
 const h=document.createElement("h2");h.textContent=t(...s.title);
 const num=document.createElement("span");num.textContent=t("Discovery "+(index+1)+" / 3","발견 "+(index+1)+" / 3");heading.append(h,num);card.append(heading);
 const goal=document.createElement("p");goal.textContent=t(...s.goal);card.append(goal);
 const status=document.createElement("p");status.className="fft02-status";status.textContent=t("Predict → Compare → Explain","예측 → 비교 → 설명");card.append(status);
 const question=document.createElement("h3");question.textContent=phase==="predict"?t(...s.predict):phase==="explain"?t(...s.reflect):t("Run and compare the two measurements","두 측정을 실행하여 비교하세요");card.append(question);
 if(phase==="predict"){
   card.append(select(s.choices,prediction,v=>{prediction=v;lastFeedback="";draw()},t("Predict before revealing results","결과를 보기 전에 예측하기")));
   card.append(button(t("Submit prediction and reveal graphs","예측 제출 후 그래프 공개"),()=>{
     if(prediction===""){lastFeedback=t("Select a prediction first.","먼저 예측을 선택하세요.");draw();return}
     const wasRight=Number(prediction)===s.prediction;
     phase="observe";setVisibility(true);setup(s.baseline);
     lastFeedback=wasRight?t("Prediction recorded. Now compare actual observations.","예측을 확인했습니다. 이제 실제 측정을 비교하세요."):
      t("Prediction recorded. Compare the two results and reconsider your hypothesis.","예측을 기록했습니다. 두 결과를 비교해 가설을 다시 생각해 보세요.");
     draw();
   },"fft02-primary"));
 }
 if(phase==="observe"){
  const guide=document.createElement("p");guide.textContent=t("First inspect the baseline graph and its values for N, T, and bin spacing. Then run the comparison.","먼저 기준 그래프와 N, T, Bin 간격을 관찰한 뒤 비교 실험을 실행하세요.");card.append(guide);
  const actions=document.createElement("div");actions.className="fft02-actions";
  actions.append(button(t("Show baseline","기준 결과 보기"),()=>{setup(s.baseline);lastFeedback=t("Baseline restored. Observe its values.","기준 결과로 복귀했습니다. 수치를 관찰하세요.");draw()}));
  actions.append(button(t(...s.compareLabel),()=>{setup(s.compare);done=true;lastFeedback=t("Compare the two graphs and four metrics. Then explain the change.","두 그래프와 네 개의 수치를 비교한 뒤 변화를 설명하세요.");draw()},"fft02-primary"));
  if(s.third)actions.append(button(t(...s.thirdLabel),()=>{setup(s.third);done=true;lastFeedback=t("Hann applied. Compare main-lobe width and far sidelobes.","Hann 창을 적용했습니다. 주엽 폭과 먼 부엽을 비교하세요.");draw()}));
  card.append(actions);
  const follow=button(t("I observed both results · Explain","두 결과를 관찰했습니다 · 설명하기"),()=>{if(!done){lastFeedback=t("Run the comparison first.","먼저 비교 실험을 실행하세요.");draw();return}phase="explain";lastFeedback="";draw()},"fft02-primary");
  card.append(follow);
 }
 if(phase==="explain"){
  card.append(select(s.answers,reflection,v=>{reflection=v;lastFeedback="";draw()},t("Select the explanation supported by the evidence","관찰 근거에 맞는 설명 선택")));
  card.append(button(t("Check my explanation","내 설명 확인"),()=>{
    if(reflection===""){lastFeedback=t("Choose an explanation.","설명을 선택하세요.");draw();return}
    if(Number(reflection)!==s.correct){lastFeedback=t("Not yet. Revisit the two graphs and compare T, fs/N, and fs/M.","다시 생각해 보세요. 그래프와 T, fs/N, fs/M을 비교하세요.");draw();return}
    phase="complete";lastFeedback=t(...s.why);draw();
  },"fft02-primary"));
 }
 if(phase==="complete"){
  const complete=document.createElement("strong");complete.textContent=t("Discovery verified","발견 학습 완료");card.append(complete);
  card.append(button(index===2?t("Finish FFT 02","FFT 02 완료"):t("Continue to next discovery","다음 발견으로 이동"),()=>{
   if(index<2){index++;phase="predict";prediction="";reflection="";done=false;lastFeedback="";setVisibility(false);setup(steps[index].baseline);draw();card.scrollIntoView({block:"start",behavior:"smooth"});}
   else{phase="finished";lastFeedback=t("FFT 02 completed: more measurements improve observation, windows reshape leakage, and padding only refines the display grid.","FFT 02 완료: 실제 관측 길이, 누설과 창 함수의 절충, Zero-padding의 한계를 이해했습니다.");draw()}
  },"fft02-primary"));
 }
 if(phase==="finished"){
  const next=document.createElement("a");next.href="./applications-dft-fft.html";next.textContent=t("Continue to FFT 03 · DFT vs FFT","FFT 03 · DFT와 FFT로 이동");card.append(next);
 }
 const feedback=document.createElement("p");feedback.id="fft02-feedback";feedback.setAttribute("role","status");feedback.className="fft02-feedback";feedback.textContent=lastFeedback;card.append(feedback);
}
function init(){
 // Hide native duplicate mission/quiz; preserve its calculation controls and output.
 root.querySelector(".ss-fft-r-challenge")?.setAttribute("hidden","");
 root.querySelector(".ss-fft-r-quiz")?.setAttribute("hidden","");
 setVisibility(false);setup(steps[0].baseline);draw();
 window.ELSLanguage?.subscribe?.(()=>{draw()});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();