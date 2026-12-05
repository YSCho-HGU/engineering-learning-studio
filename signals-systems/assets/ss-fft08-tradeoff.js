/* FFT08 student discovery: only compare measured results after independent prediction. */
(function(global){
"use strict";
const $=id=>document.getElementById(id);
function init(){
 const kind=$("stft-compare-kind"),prediction=$("stft-tradeoff-prediction"),grid=$("stft-tradeoff-results"),evidence=$("stft-tradeoff-evidence"),reason=$("stft-tradeoff-explanation"),insight=$("stft-compare-insight"),status=$("stft-tradeoff-status"),feedback=$("stft-tradeoff-feedback");
 if(!kind||!global.SSChirpSTFT)return;
 const tr=(en,ko)=>{const mode=global.ELSLanguage?.get?.()||"mixed";return mode==="en"?en:mode==="ko"?ko:en+"\n"+ko};
 const txt=(id,en,ko)=>{$(id).textContent=tr(en,ko)};
 const params=()=>({shape:$("stft-shape").value,fs:Number($("stft-fs").value),duration:Number($("stft-duration").value),f0:Number($("stft-start").value),f1:Number($("stft-end").value),L:Number($("stft-window").value),overlap:Number($("stft-overlap").value),window:$("stft-window-type").value,padding:Number($("stft-fft-factor").value)});
 let snapshot=null;
 function reset(){
  snapshot=null;prediction.value="";reason.value="";grid.hidden=true;grid.dataset.awaitingPrediction="true";evidence.hidden=true;insight.hidden=true;
  feedback.textContent="";feedback.removeAttribute("data-result");
  status.textContent=tr("First predict the difference, then reveal the two computed spectra.","먼저 차이를 예측한 뒤 실제 계산한 두 스펙트로그램을 확인하세요.");
  updateQuestion();
 }
 function updateQuestion(){
  txt("stft-tradeoff-question",kind.value==="window"?"Compare L=64 and L=256. What advantage does the SHORTER window have?":"Compare 0% and 75% overlap at the SAME L. Which intrinsic resolution changes?",kind.value==="window"?"L=64와 L=256을 비교하세요. 짧은 창의 장점은 무엇일까요?":"동일한 L에서 Overlap 0%와 75%를 비교하세요. 고유 분해능이 달라질까요?");
 }
 function reveal(){
  if(!prediction.value){status.textContent=tr("Choose a prediction before seeing the results.","결과를 보기 전에 예측을 선택하세요.");prediction.focus();return;}
  const input=params();let pair;
  try{pair=global.SSChirpSTFT.compareAnalyses(input,kind.value)}catch(_){status.textContent=tr("Adjust the sampling settings to a valid combination.","유효한 샘플링 설정으로 변경하세요.");return;}
  snapshot={kind:kind.value,choice:prediction.value,params:JSON.stringify(input),pair};
  grid.hidden=false;grid.dataset.awaitingPrediction="false";evidence.hidden=false;insight.hidden=false;
  const [a,b]=pair,ms=v=>(v*1000).toFixed(1),hz=v=>v.toFixed(2);
  txt("stft-tradeoff-metrics",kind.value==="window"?
    "A: L="+a.L+", "+ms(a.windowTime)+" ms, fs/L="+hz(a.binSpacing)+" Hz  |  B: L="+b.L+", "+ms(b.windowTime)+" ms, fs/L="+hz(b.binSpacing)+" Hz":
    "A: L="+a.L+", H="+a.H+", "+a.frameCount+" frames  |  B: L="+b.L+", H="+b.H+", "+b.frameCount+" frames. Both: "+ms(a.windowTime)+" ms and fs/L="+hz(a.binSpacing)+" Hz",
    kind.value==="window"?
    "A: L="+a.L+", "+ms(a.windowTime)+" ms, fs/L="+hz(a.binSpacing)+" Hz  |  B: L="+b.L+", "+ms(b.windowTime)+" ms, fs/L="+hz(b.binSpacing)+" Hz":
    "A: L="+a.L+", H="+a.H+", "+a.frameCount+"개 구간  |  B: L="+b.L+", H="+b.H+", "+b.frameCount+"개 구간. 두 경우 모두 "+ms(a.windowTime)+" ms, fs/L="+hz(a.binSpacing)+" Hz");
  status.textContent=tr("Observe the temporal smear and frequency sharpness. Then select the reason below.","시간 방향의 번짐과 주파수 방향의 선명도를 비교한 뒤 아래에서 이유를 선택하세요.");
 }
 function verify(){
  if(!snapshot){feedback.textContent=tr("Reveal the measurements first.","먼저 측정 결과를 확인하세요.");return;}
  if(snapshot.kind!==kind.value||snapshot.params!==JSON.stringify(params())){reset();return;}
  if(!reason.value){feedback.textContent=tr("Choose the physical reason before checking.","물리적 이유를 선택한 후 확인하세요.");return;}
  const expectedChoice=snapshot.kind==="window"?"time":"same",expectedReason=snapshot.kind==="window"?"duration":"overlap";
  const correct=reason.value===expectedReason&&snapshot.choice===expectedChoice;
  feedback.dataset.result=correct?"correct":"retry";
  feedback.textContent=correct?tr(
    snapshot.kind==="window"?"Correct: shorter L localizes rapid changes better, longer L improves frequency discrimination. The values fs/L indicate nominal bin spacing, not a universal resolution guarantee.":"Correct: overlap reduces hop H and adds more analysis instants, but L/fs and intrinsic spectral discrimination do not change.",
    snapshot.kind==="window"?"정답입니다. 짧은 L은 빠른 변화를 시간상 더 잘 구분하고 긴 L은 주파수를 더 잘 구분합니다. fs/L은 명목상 bin 간격이며 모든 신호의 실제 분해능을 보장하지는 않습니다.":"정답입니다. Overlap은 Hop H를 줄여 분석 시점을 늘리지만 L/fs와 고유 주파수 구별 능력은 바뀌지 않습니다."
  ):tr("Compare the measured window durations and hop sizes again. Try a new prediction if needed.","측정된 창 길이와 Hop을 비교한 뒤 필요하면 예측을 수정하세요.");
 }
 function localize(){
  txt("stft-tradeoff-sequence","01 · Predict → 02 · Compare → 03 · Explain","01 · 예측 → 02 · 비교 → 03 · 설명");
  txt("stft-tradeoff-explain-label","What physical change explains the result?","어떤 물리적 변화가 결과를 설명할까요?");
  txt("stft-tradeoff-reveal","Reveal the two computed results","두 계산 결과 관찰하기");
  txt("stft-tradeoff-reset","Try another prediction","다시 예측하기");
  txt("stft-tradeoff-check","Verify my reasoning","근거 확인하기");
  const pairs=[["Choose a prediction","예측 선택"],["Shorter window better locates a rapid change in time","짧은 창이 빠른 변화의 시간 위치를 더 잘 구분"],["Shorter window better distinguishes close frequencies","짧은 창이 가까운 주파수를 더 잘 구분"],["Intrinsic time and frequency resolution stay the same","고유 시간·주파수 분해능이 모두 동일"]];
  pairs.forEach((p,i)=>prediction.options[i].textContent=tr(...p));
  [["Choose the cause","이유 선택"],["Changing L changes observation time L/fs","L 변화는 관측 시간 L/fs를 변경"],["Changing overlap changes H, not L/fs","Overlap 변화는 L/fs가 아닌 H를 변경"],["Zero padding creates newly measured information","Zero Padding은 새로운 측정 정보를 생성"]].forEach((p,i)=>reason.options[i].textContent=tr(...p));
  updateQuestion();
  if(!snapshot)status.textContent=tr("First predict, then reveal the computed results.","먼저 예측하고 계산 결과를 확인하세요.");
 }
 kind.addEventListener("change",reset);
 $("stft-tradeoff-reveal").addEventListener("click",reveal);
 $("stft-tradeoff-reset").addEventListener("click",reset);
 $("stft-tradeoff-check").addEventListener("click",verify);
 for(const id of ["stft-shape","stft-fs","stft-duration","stft-start","stft-end","stft-window","stft-overlap","stft-window-type","stft-fft-factor"]){$(id).addEventListener("change",reset)}
 $("stft-reset").addEventListener("click",()=>{queueMicrotask(reset)});
 global.ELSLanguage?.subscribe?.(localize);
 reset();localize();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})(window);
