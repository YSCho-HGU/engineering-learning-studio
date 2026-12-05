/* FFT08 mobile guided interaction — additive layer, existing computation retained. */
(function(global){
"use strict";
const $=id=>document.getElementById(id);
function start(){
 const settings=$("stft-settings"),frame=$("stft-frame"),near=$("stft-map-frame");
 if(!settings||!frame||!near)return;
 const narrow=global.matchMedia("(max-width:860px)");
 function adapt(){settings.open=!narrow.matches}
 narrow.addEventListener?.("change",adapt);adapt();
 const tr=(en,ko)=>{const m=global.ELSLanguage?.get?.()||"mixed";return m==="en"?en:m==="ko"?ko:en+" · "+ko};
 let firstPeak=null,firstChoice=null;
 function model(){try{const shape=$("stft-shape").value,f0=Number($("stft-start").value),f1=Number($("stft-end").value),T=Number($("stft-duration").value),fs=Number($("stft-fs").value),L=Number($("stft-window").value),overlap=Number($("stft-overlap").value);return global.SSChirpSTFT?.analyze({shape,f0,f1,duration:T,fs,L,overlap,window:$("stft-window-type").value,padding:Number($("stft-fft-factor").value)})}catch(_){return null}}
 function sync(){const a=model();if(!a)return;near.max=String(a.frameCount-1);near.value=frame.value;const i=Math.min(a.frameCount-1,Number(frame.value));$("stft-map-frame-value").textContent=(i+1)+" / "+a.frameCount+" · "+a.centers[i].toFixed(3)+" s";$("stft-quick-observation").textContent=tr("Current local peak","현재 국소 FFT 피크")+": "+a.peaks[i].toFixed(1)+" Hz";}
 function move(i){frame.value=String(i);frame.dispatchEvent(new Event("input",{bubbles:true}));sync()}
 near.addEventListener("input",()=>move(Number(near.value)));
 document.querySelectorAll("[data-stft-position]").forEach(b=>b.addEventListener("click",()=>{const a=model();if(!a)return;const where=b.dataset.stftPosition;if(where==="start"){firstPeak=a.peaks[0];firstChoice=$("stft-shape").value;}move(where==="start"?0:where==="middle"?Math.floor((a.frameCount-1)/2):a.frameCount-1)}));
 $("stft-prediction-check").addEventListener("click",()=>{const a=model(),el=$("stft-prediction-feedback"),answer=$("stft-prediction").value;if(!a||!answer||firstPeak===null||Number(frame.value)===0||firstChoice!==$("stft-shape").value){el.dataset.result="retry";el.textContent=tr("Predict, tap Start, then End with unchanged settings.","예측 후 설정을 유지하며 시작과 끝을 선택하세요.");return;}const last=a.peaks[Math.min(a.frameCount-1,Number(frame.value))],delta=last-firstPeak,expected=delta>1?"rise":delta< -1?"fall":"same",correct=answer===expected;el.dataset.result=correct?"correct":"retry";el.textContent=tr(correct?"Supported by observed peaks: ":"Reconsider using the peaks: ",correct?"관찰 근거와 일치합니다: ":"피크를 근거로 다시 생각해 보세요: ")+firstPeak.toFixed(1)+" Hz → "+last.toFixed(1)+" Hz.";});
 function localize(){const fields={"stft-mobile-start":["Start experiment · Observe the change ↓","실습 시작 · 변화 관찰 ↓"],"stft-settings-summary":["Additional settings · signal and analysis","추가 설정 · 신호 및 분석"],"stft-step-label":["PREDICT → CHANGE → OBSERVE → EXPLAIN","예측 → 조작 → 관찰 → 설명"],"stft-prediction-title":["Predict before moving the window","창 이동 전에 예측하기"],"stft-prediction-prompt":["How will the local FFT peak move from the first window to the last?","첫 창에서 마지막 창으로 이동하면 국소 FFT 피크는 어떻게 변할까요?"],"stft-prediction-label":["My prediction","나의 예측"],"stft-quick-caption":["Move the analysis window","분석 창 이동"],"stft-map-frame-label":["Choose time here without returning to settings","설정으로 돌아가지 않고 분석 시간 선택"],"stft-prediction-check":["Check prediction with evidence","관찰 근거로 예측 확인"]};for(const [id,t]of Object.entries(fields))$(id).textContent=tr(...t);[["Choose a prediction","예측 선택"],["Higher frequency","높은 주파수"],["Lower frequency","낮은 주파수"]].forEach((pair,i)=>$("stft-prediction").options[i].textContent=tr(...pair));document.querySelectorAll("[data-stft-position]").forEach(b=>b.textContent=tr(...({start:["Start","시작"],middle:["Middle","중간"],end:["End","끝"]}[b.dataset.stftPosition])));}
 frame.addEventListener("input",sync);
 for(const id of ["stft-shape","stft-fs","stft-duration","stft-start","stft-end","stft-window","stft-overlap","stft-window-type","stft-fft-factor","stft-reset"])$(id).addEventListener("input",()=>{firstPeak=null;sync()});
 $("stft-reset").addEventListener("click",()=>{firstPeak=null;sync()});
 global.ELSLanguage?.subscribe?.(localize);localize();sync();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})(window);
