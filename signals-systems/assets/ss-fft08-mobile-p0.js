/* FFT08 P0: measured local FFT and spectrogram-ridge preview next to
 * Start/Middle/End, plus one-tap next discovery. Source data are the actual
 * SSChirpSTFT.analyze() results. Existing computation and full graphs untouched.
 */
(function(global){
"use strict";
const $=id=>document.getElementById(id);
const esc=v=>String(v).replaceAll("&","&amp;").replaceAll("<","&lt;");
function start(){
 const preview=$("stft-quick-evidence"),spectrum=$("stft-quick-spectrum"),ridge=$("stft-quick-ridge"),choice=$("stft-prediction");
 const next=$("stft-next-concept"),kind=$("stft-compare-kind"),feedback=$("stft-tradeoff-feedback");
 if(!preview||!global.SSChirpSTFT||!next)return;
 const labels=(en,ko)=>{const m=global.ELSLanguage?.get?.()||"mixed";return m==="ko"?ko:m==="en"?en:en+" · "+ko};
 let lastKey=null;
 const plot=(values,xMax,yMax,pointIndex,unit)=>{
  const x0=24,y0=10,w=258,h=73;
  const max=Math.max(1e-8,yMax);
  const points=values.map((v,i)=>[x0+(values.length<=1?0:i/(values.length-1)*w),y0+h-Math.max(0,Math.min(max,v))/max*h]);
  const line=points.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+" "+p[1].toFixed(1)).join(" ");
  const dot=points[Math.max(0,Math.min(values.length-1,pointIndex))]||[x0,y0+h];
  return '<path class="ss-stft-mini-axis" d="M'+x0+' '+y0+' V'+(y0+h)+' H'+(x0+w)+'"/>'+
   '<path class="ss-stft-mini-trace" d="'+line+'"/>'+
   '<circle class="ss-stft-mini-dot" cx="'+dot[0].toFixed(1)+'" cy="'+dot[1].toFixed(1)+'" r="4"/>'+
   '<text class="ss-stft-mini-caption" x="'+x0+'" y="104">0</text>'+
   '<text class="ss-stft-mini-caption" text-anchor="end" x="'+(x0+w)+'" y="104">'+esc(xMax)+" "+esc(unit)+'</text>';
 };
 function model(){
  try{return global.SSChirpSTFT.analyze({
   shape:$("stft-shape").value,fs:Number($("stft-fs").value),duration:Number($("stft-duration").value),
   f0:Number($("stft-start").value),f1:Number($("stft-end").value),
   L:Number($("stft-window").value),overlap:Number($("stft-overlap").value),
   window:$("stft-window-type").value,padding:Number($("stft-fft-factor").value)
  })}catch(_){return null}
 }
 function render(){
  const allowed=choice.value!=="";
  preview.hidden=!allowed;
  $("stft-quick-evidence-help").hidden=!allowed;
  if(!allowed)return;
  const a=model();if(!a)return;
  const frame=Math.max(0,Math.min(a.frameCount-1,Number($("stft-frame").value)));
  const key=[a.fs,a.duration,a.f0,a.f1,a.L,a.overlap,a.window,a.M,a.shape,frame,global.ELSLanguage?.get?.()].join(":");
  if(lastKey===key)return;lastKey=key;
  const row=a.frames[frame],max=Math.max(...row,1e-6);
  spectrum.innerHTML=plot(Array.from(row),a.fs/2,max,Math.round(a.peaks[frame]/a.displaySpacing), "Hz");
  ridge.innerHTML=plot(a.peaks,a.duration,a.fs/2,frame,labels("s","초"));
  $("stft-quick-spectrum-label").textContent=labels("Local FFT · current frame","국소 FFT · 현재 창");
  $("stft-quick-ridge-label").textContent=labels("STFT · peak by time","STFT · 시간별 피크");
  $("stft-quick-evidence-help").textContent=labels(
   "Measured preview: compare the moving dot with the full waveform and spectrogram below.",
   "실제 계산된 미리보기입니다. 이동하는 점을 아래 전체 파형 및 스펙트로그램과 비교하세요.");
 }
 function renderMini(){
  const group=$("stft-tradeoff-mini");if(!group)return;
  const params={
   shape:$("stft-shape").value,fs:Number($("stft-fs").value),duration:Number($("stft-duration").value),
   f0:Number($("stft-start").value),f1:Number($("stft-end").value),L:Number($("stft-window").value),
   overlap:Number($("stft-overlap").value),window:$("stft-window-type").value,
   padding:Number($("stft-fft-factor").value)
  };
  let results;try{results=global.SSChirpSTFT.compareAnalyses(params,kind.value)}catch(_){return}
  const stops=[[19,43,85],[36,107,153],[54,182,174],[244,210,107],[241,122,71]];
  const color=d=>{let scaled=Math.max(0,Math.min(3.999,(d+60)/15)),i=Math.floor(scaled),t=scaled-i;return "rgb("+stops[i].map((v,j)=>Math.round(v+(stops[i+1][j]-v)*t)).join(",")+")"};
  results.forEach((a,i)=>{
   const svg=$("stft-tradeoff-mini-"+(i?"b":"a"));if(!svg)return;
   const cols=Math.min(40,a.frameCount),rows=28,w=150,h=85;let rects="";
   for(let x=0;x<cols;x++){
    const fi=Math.min(a.frameCount-1,Math.floor((x+.5)*a.frameCount/cols));
    for(let y=0;y<rows;y++){
     const bin=Math.min(a.decibels[fi].length-1,Math.floor((1-(y+.5)/rows)*(a.decibels[fi].length-1)));
     rects+='<rect x="'+(x*w/cols).toFixed(2)+'" y="'+(y*h/rows).toFixed(2)+'" width="'+(w/cols+.15).toFixed(2)+'" height="'+(h/rows+.15).toFixed(2)+'" fill="'+color(a.decibels[fi][bin])+'"/>';
    }
   }
   svg.innerHTML=rects+'<path d="M0 0 V85 H150" stroke="var(--els-ink)" fill="none" stroke-width="1"/>';
   $("stft-tradeoff-mini-"+(i?"b":"a")+"-title").textContent=(i?"B":"A")+" · L="+a.L+", M="+a.M+", H="+a.H;
  });
 }
 $("stft-tradeoff-reveal").addEventListener("click",()=>{
  if($("stft-tradeoff-results").hidden)return;
  renderMini();
 });
 function refreshNext(){
  const verified=feedback.dataset.result==="correct";
  const current=kind.value,hasNext=current!=="padding";
  next.hidden=!(verified&&hasNext);
  next.textContent=labels(current==="window"?"Next: Overlap →":"Next: Zero Padding →",current==="window"?"다음: Overlap →":"다음: Zero Padding →");
 }
 next.addEventListener("click",()=>{
  if(feedback.dataset.result!=="correct")return;
  const nextKind=kind.value==="window"?"overlap":kind.value==="overlap"?"padding":null;
  if(!nextKind)return;
  kind.value=nextKind;kind.dispatchEvent(new Event("change",{bubbles:true}));
  // One intentional navigation action, no manual reverse-scrolling required.
  $("stft-tradeoff-guide").scrollIntoView({block:"start",behavior:"instant"});
  $("stft-tradeoff-prediction").focus({preventScroll:true});
  refreshNext();
 });
 const mo=new MutationObserver(refreshNext);
 mo.observe(feedback,{attributes:true,attributeFilter:["data-result"]});
 for(const id of ["stft-frame","stft-map-frame","stft-shape","stft-fs","stft-duration",
   "stft-start","stft-end","stft-window","stft-overlap","stft-window-type","stft-fft-factor"]){
  $(id).addEventListener("input",()=>{lastKey=null;render()});
 }
 for(const button of document.querySelectorAll("[data-stft-position]")){
  button.addEventListener("click",()=>{lastKey=null;render()});
 }
 choice.addEventListener("change",()=>{lastKey=null;render()});
 const lang=$("stft-language");lang?.addEventListener("change",()=>{lastKey=null;render();refreshNext()});
 global.ELSLanguage?.subscribe?.(()=>{lastKey=null;render();refreshNext()});
 render();refreshNext();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})(window);
