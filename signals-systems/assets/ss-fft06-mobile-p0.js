/* FFT06 P0 · view-only evidence derived directly from SSRealFFT.analysis
 * and the original revealed segment A/B plots. Never infer Hz when fs is unknown.
 */
(function(W){
"use strict";
const $=id=>document.getElementById(id);
const t=(en,ko)=>{const m=W.ELSLanguage?.get?.()||"mixed";return m==="en"?en:m==="ko"?ko:en+" · "+ko};
const f=(n,d=2)=>Number(n).toFixed(d);
function plotSpectrum(){
 const box=$("fft06-quick-evidence"),a=W.SSRealFFT?.analysis;
 if(!box)return;
 box.hidden=!a;
 if(!a){$("fft06-quick-fft").replaceChildren();$("fft06-quick-stats").replaceChildren();return}
 const arr=a.spectrum,svg=$("fft06-quick-fft"),n=Math.min(256,arr.length),max=Math.max(1e-12,...arr);
 const p=[];for(let i=0;i<n;i++){
  const k=Math.min(arr.length-1,Math.round(i*(arr.length-1)/(n-1)));
  const x=25+i*302/(n-1),y=10+93*(1-arr[k]/max);
  p.push((i?"L":"M")+x.toFixed(1)+" "+y.toFixed(1));
 }
 const px=25+(a.peakBin/(arr.length-1))*302,py=10+93*(1-a.peakAmplitude/max);
 const axis=a.fs===null?"cycles/sample":"Hz";
 svg.innerHTML='<path class="ss-fft06-mini-axis" d="M25 10 V103 H327"/><path class="ss-fft06-miniline" d="'+p.join(" ")+'"/>'+
 '<circle class="ss-fft06-minidot" cx="'+px.toFixed(1)+'" cy="'+py.toFixed(1)+'" r="4"/>'+
 '<text class="ss-fft06-mini-label" x="25" y="121">0</text><text class="ss-fft06-mini-label" text-anchor="end" x="327" y="121">'+f(a.nyquist,a.fs===null?2:0)+' '+axis+'</text>';
 $("fft06-quick-title").textContent=t("Measured FFT · current N-sample interval","실제 FFT · 현재 N개 표본 구간");
 $("fft06-quick-stats").replaceChildren();
 const values=[
  [t("Window","관측 창"),"n = "+a.start+"–"+(a.end-1)],
  [t("Peak bin","최대 피크 Bin"),"k = "+a.peakBin],
  [t("Peak position","피크 위치"),f(a.peakFreq,a.fs===null?5:2)+" "+axis],
  [t("Bin spacing","Bin 간격"),f(a.binSpacing,a.fs===null?5:2)+" "+axis]
 ];
 for(const [name,value]of values){const e=document.createElement("span");e.textContent=name+": "+value;$("fft06-quick-stats").append(e)}
 $("fft06-quick-note").textContent=a.fs===null?
  t("fs is unknown. The FFT cannot determine physical frequency in Hz.","fs가 없으므로 FFT만으로 Hz 단위의 주파수는 결정할 수 없습니다."):
  t("fs is provided. Compare peak k/N with k·fs/N.","fs가 주어졌습니다. k/N과 k·fs/N을 비교해 보세요.");
 $("fft06-open-full").textContent=t("Inspect full waveform & FFT ↓","전체 파형과 FFT 자세히 보기 ↓");
}
function compactSegments(){
 const results=$("fft-upload-segment-results"),mini=$("fft06-segment-quick");
 if(!results||!mini)return;
 const ready=!results.hidden;
 mini.hidden=!ready;
 if(!ready)return;
 const a=$("fft-upload-segment-a-plot"),b=$("fft-upload-segment-b-plot");
 if(!a||!b||!a.querySelector("path.ss-fft-upload-line")||!b.querySelector("path.ss-fft-upload-line"))return;
 for(const [src,dst]of [[a,$("fft06-segment-mini-a")],[b,$("fft06-segment-mini-b")]]){
  const path=src.querySelector("path.ss-fft-upload-line");
  const d=path.getAttribute("d");
  dst.innerHTML='<path class="ss-fft06-mini-axis" d="M57 16 V182 H505"/><path class="ss-fft06-miniline" d="'+d+'"/>';
 }
 $("fft06-segment-quick-title").textContent=t("A/B · actual FFT comparison","구간 A/B · 실제 FFT 비교");
 $("fft06-segment-quick-info").textContent=$("fft-upload-segment-delta").textContent;
 $("fft06-open-segment-detail").textContent=t("Inspect full A/B spectra ↓","전체 A/B 스펙트럼 자세히 보기 ↓");
}
function reasonLayout(){
 const slot=$("fft06-reason-slot"),result=$("fft-upload-segment-results"),details=$("fft06-segment-details");
 const original=result?.querySelector(".ss-fft-segments-controls");
 if(!slot||!result||!details)return;
 const el=slot.querySelector(".ss-fft-segments-controls")||original;
 if(!el)return;
 const mobile=W.matchMedia("(max-width: 900px)").matches;
 if(mobile&&el.parentElement!==slot)slot.append(el);
 if(!mobile&&el.parentElement===slot)result.insertBefore(el,$("fft-upload-segment-conclusion"));
}
function start(){
 if(!$("fft06-quick-fft")||!W.SSRealFFT)return;
 $("fft06-open-full").addEventListener("click",()=>$("fft-upload-wave-panel").scrollIntoView({block:"start",behavior:"smooth"}));
 $("fft06-open-segment-detail").addEventListener("click",()=>$("fft06-segment-details").scrollIntoView({block:"start",behavior:"smooth"}));
 const stats=$("fft-upload-stats");
 const update=()=>{plotSpectrum();reasonLayout()};
 new MutationObserver(update).observe(stats,{subtree:true,childList:true,characterData:true});
 // The original computation and reveal gate remains authoritative.
 const result=$("fft-upload-segment-results");
 new MutationObserver(()=>{reasonLayout();compactSegments()}).observe(result,{attributes:true,attributeFilter:["hidden"]});
 for(const id of ["fft-upload-segment-run","fft-upload-segment-predict","fft-upload-segment-b"]){
  $(id).addEventListener("click",()=>{W.requestAnimationFrame(compactSegments)});
  $(id).addEventListener("input",()=>{W.requestAnimationFrame(compactSegments)});
 }
 W.addEventListener("resize",reasonLayout);
 W.ELSLanguage?.subscribe?.(()=>{plotSpectrum();compactSegments()});
 reasonLayout();plotSpectrum();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})(window);
