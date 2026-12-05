/* Local-only real-world FFT teaching lab. No STFT, upload, telemetry, or server storage. */
(function(global){
"use strict";
const $=id=>document.getElementById(id),PI2=2*Math.PI;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),fmt=(x,d=2)=>Number(x).toFixed(d);
const language=global.ELSLanguage,mode=()=>language?.get?.()||"mixed";
const tr=(en,ko)=>mode()==="en"?en:mode()==="ko"?ko:en+"\n"+ko;
const safe=s=>String(s).replace(/[&<>"]/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[x]));
function fft(real,imag){
 const n=real.length;
 if(n<2||(n&(n-1)))throw Error("FFT size must be a power of two");
 for(let i=1,j=0;i<n;i++){
  let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;
  if(i<j){[real[i],real[j]]=[real[j],real[i]];[imag[i],imag[j]]=[imag[j],imag[i]]}
 }
 for(let size=2;size<=n;size<<=1){
  const half=size>>1;
  for(let start=0;start<n;start+=size){
   for(let k=0;k<half;k++){
    const angle=-PI2*k/size,c=Math.cos(angle),s=Math.sin(angle),a=start+k,b=a+half;
    const re=real[b]*c-imag[b]*s,im=real[b]*s+imag[b]*c;
    real[b]=real[a]-re;imag[b]=imag[a]-im;real[a]+=re;imag[a]+=im;
   }
  }
 }
 return{real,imag};
}
function analyze(samples,{N=1024,position=0,fs=null,window="hann",removeMean=true}={}){
 const data=samples instanceof Float64Array?samples:Float64Array.from(samples);
 N=Number(N);
 if(N<256||N>8192||(N&(N-1)))throw Error("N must be 256–8192 and a power of two");
 if(data.length<N)throw Error("Not enough samples for this FFT length");
 fs=fs===null||fs===undefined||fs===""?null:Number(fs);
 if(fs!==null&&(!Number.isFinite(fs)||fs<=0||fs>1e6))throw Error("Invalid sampling rate");
 const maxStart=data.length-N,start=Math.min(maxStart,Math.max(0,Math.round(clamp(Number(position)||0,0,1)*maxStart)));
 const segment=data.subarray(start,start+N),real=new Float64Array(N),imag=new Float64Array(N);
 let mean=0;for(const v of segment){if(!Number.isFinite(v))throw Error("Non-finite sample");mean+=v}mean/=N;
 let gain=0;
 for(let n=0;n<N;n++){
  const w=window==="hann"?.5-.5*Math.cos(PI2*n/(N-1)):1;
  if(window!=="hann"&&window!=="rect")throw Error("Unknown window");
  real[n]=(segment[n]-(removeMean?mean:0))*w;gain+=w;
 }
 fft(real,imag);
 const spectrum=new Float64Array(N/2+1);
 for(let k=0;k<=N/2;k++){
  const factor=k===0||k===N/2?1:2;
  spectrum[k]=factor*Math.hypot(real[k],imag[k])/gain;
 }
 let peakBin=1;
 for(let k=2;k<spectrum.length;k++)if(spectrum[k]>spectrum[peakBin])peakBin=k;
 const candidates=[];
 for(let k=1;k<spectrum.length-1;k++){
  if(spectrum[k]>=spectrum[k-1]&&spectrum[k]>spectrum[k+1])
   candidates.push({bin:k,amplitude:spectrum[k]});
 }
 candidates.sort((a,b)=>b.amplitude-a.amplitude);
 const topPeaks=[];
 for(const p of candidates){
  if(topPeaks.every(q=>Math.abs(q.bin-p.bin)>2)){
   topPeaks.push({bin:p.bin,amplitude:p.amplitude,frequency:fs===null?p.bin/N:p.bin*fs/N});
   if(topPeaks.length>=5)break;
  }
 }
 const freqUnit=fs===null?"cycles/sample":"Hz";
 const peakFreq=fs===null?peakBin/N:peakBin*fs/N;
 return {N,total:data.length,start,end:start+N,position:maxStart?start/maxStart:0,fs,window,removeMean,mean,
   segment, spectrum,peakBin,peakAmplitude:spectrum[peakBin],peakFreq,freqUnit,topPeaks,
   binSpacing:fs===null?1/N:fs/N,nyquist:fs===null?.5:fs/2,
   duration:fs===null?null:N/fs};
}
function parseCSV(text,{maxSamples=300000,valueColumn=null}={}){
 const lines=String(text).replace(/^\uFEFF/,"").split(/\r?\n/).map(x=>x.trim()).filter(x=>x&&!x.startsWith("#"));
 if(!lines.length)throw Error("Empty CSV");
 const delimiter=lines.slice(0,5).some(x=>x.includes("\t"))?"\t":lines.slice(0,5).some(x=>x.includes(";"))?";":",";
 const tokenize=line=>line.split(delimiter).map(x=>x.trim().replace(/^"|"$/g,""));
 const first=tokenize(lines[0]),header=first.some(x=>x!==""&&!Number.isFinite(Number(x)));
 const names=header?first.map(x=>x.toLowerCase()):first.map((_,i)=>"column"+i);
 const timeIndex=names.findIndex(x=>/^(t|time|time_s|time_sec|time_seconds|timestamp|timestamp_s|timestamp_ms|time_ms)$/i.test(x));
 const timeUnit=timeIndex<0?1:/_ms$/i.test(names[timeIndex])?.001:1;
 const ambiguousTimeUnit=timeIndex>=0&&names[timeIndex]==="timestamp";
 let valueIndex=names.findIndex((x,i)=>i!==timeIndex&&/^(value|signal|amplitude|accel|acceleration|temperature|pressure|sensor|reading|x|y|z|ecg|voltage|current)$/i.test(x));
 if(valueIndex<0)valueIndex=first.length>=2&&timeIndex===0?1:timeIndex<0?0:Math.min(first.length-1,timeIndex+1);
 if(valueColumn!==null){const selected=names.indexOf(String(valueColumn).toLowerCase());if(selected<0||selected===timeIndex)throw Error("Invalid sensor column");valueIndex=selected;}
 const values=[],times=[];
 let rejected=0;
 for(let i=header?1:0;i<lines.length&&values.length<maxSamples;i++){
  const row=tokenize(lines[i]),v=Number(row[valueIndex]);
  if(row[valueIndex]===undefined||row[valueIndex]===""||!Number.isFinite(v)){rejected++;continue}
  values.push(v);
  if(timeIndex>=0){
   const value=Number(row[timeIndex]);
   times.push(row[timeIndex]!==undefined&&row[timeIndex]!==""&&Number.isFinite(value)?value*timeUnit:NaN);
  }
 }
 if(!values.length)throw Error("CSV has no numeric samples");
 let fs=null,reason=ambiguousTimeUnit?"ambiguous-time-unit":"unknown";
 if(!ambiguousTimeUnit&&times.length>=3&&times.every(Number.isFinite)){
  const diffs=[];
  for(let i=1;i<times.length;i++){const dt=times[i]-times[i-1];if(dt<=0){diffs.length=0;break}diffs.push(dt)}
  if(diffs.length){
   const sorted=diffs.slice().sort((a,b)=>a-b),dt=sorted[Math.floor(sorted.length/2)];
   const maxDeviation=Math.max(...diffs.slice(0,Math.min(4000,diffs.length)).map(x=>Math.abs(x-dt)))/dt;
   if(dt>0&&maxDeviation<=.02){fs=1/dt;reason="time-column"}
   else reason="nonuniform-time";
  }
 }
 return {samples:Float64Array.from(values),fs,timeColumn:timeIndex>=0?names[timeIndex]:null,
  columns:names.filter((_,i)=>i!==timeIndex),valueColumn:names[valueIndex],rejected,reason,truncated:values.length>=maxSamples};
}
function axes(w,h,{xMax,yMin,yMax,xLabel,yLabel}){
 const left=57,right=15,top=16,bottom=38,W=w-left-right,H=h-top-bottom,parts=[];
 for(let i=0;i<=4;i++){
  const x=left+i*W/4,y=top+i*H/4;
  parts.push('<line class="ss-fft-upload-grid" x1="'+x+'" y1="'+top+'" x2="'+x+'" y2="'+(top+H)+'"/>');
  parts.push('<line class="ss-fft-upload-grid" x1="'+left+'" y1="'+y+'" x2="'+(left+W)+'" y2="'+y+'"/>');
  parts.push('<text class="ss-fft-upload-tick" x="'+x+'" y="'+(h-18)+'" text-anchor="middle">'+fmt(xMax*i/4,xMax>=10?0:xMax>=1?2:3)+'</text>');
  parts.push('<text class="ss-fft-upload-tick" x="'+(left-7)+'" y="'+(y+4)+'" text-anchor="end">'+fmt(yMax+(yMin-yMax)*i/4,Math.max(Math.abs(yMax),Math.abs(yMin))>=10?0:2)+'</text>');
 }
 parts.push('<line class="ss-fft-upload-axis" x1="'+left+'" y1="'+top+'" x2="'+left+'" y2="'+(top+H)+'"/>');
 parts.push('<line class="ss-fft-upload-axis" x1="'+left+'" y1="'+(top+H)+'" x2="'+(left+W)+'" y2="'+(top+H)+'"/>');
 parts.push('<text class="ss-fft-upload-axis-title" x="'+(left+W/2)+'" y="'+(h-2)+'" text-anchor="middle">'+safe(xLabel)+'</text>');
 parts.push('<text class="ss-fft-upload-axis-title" x="13" y="'+(top+H/2)+'" text-anchor="middle" transform="rotate(-90 13 '+(top+H/2)+')">'+safe(yLabel)+'</text>');
 return {left,top,W,H,markup:parts.join("")};
}
function draw(a,samples){
 const wave=$("fft-upload-wave"),spec=$("fft-upload-spectrum");
 const bins=Math.min(1024,samples.length);
 const lows=new Float64Array(bins),highs=new Float64Array(bins);
 lows.fill(Infinity);highs.fill(-Infinity);
 let yMin=Infinity,yMax=-Infinity;
 for(let i=0;i<samples.length;i++){
  const v=samples[i],b=Math.min(bins-1,Math.floor(i*bins/samples.length));
  if(v<lows[b])lows[b]=v;if(v>highs[b])highs[b]=v;
  if(v<yMin)yMin=v;if(v>yMax)yMax=v;
 }
 if(yMax-yMin<1e-9){yMax+=1;yMin-=1}
 const pad=(yMax-yMin)*.08;yMax+=pad;yMin-=pad;
 const xMax=a.fs===null?samples.length-1:(samples.length-1)/a.fs;
 const g=axes(850,240,{xMax,yMin,yMax,xLabel:a.fs===null?tr("Sample index n","표본 번호 n"):tr("Time (s)","시간 (s)"),yLabel:"x[n]"});
 const x=i=>g.left+i/Math.max(1,samples.length-1)*g.W,y=v=>g.top+(yMax-v)/(yMax-yMin)*g.H;
 const waveform=[];
 for(let b=0;b<bins;b++){
  const px=g.left+(b+.5)*g.W/bins;
  if(samples.length===bins)waveform.push((b?"L":"M")+fmt(px,2)+" "+fmt(y(lows[b]),2));
  else waveform.push("M"+fmt(px,2)+" "+fmt(y(lows[b]),2)+" L"+fmt(px,2)+" "+fmt(y(highs[b]),2));
 }
 const start=x(a.start),end=x(a.end-1);
 wave.innerHTML=g.markup+'<rect class="ss-fft-upload-wave-region" x="'+start+'" y="'+g.top+'" width="'+Math.max(1,end-start)+'" height="'+g.H+'"/>'+'<path class="ss-fft-upload-line" d="'+waveform.join(" ")+'"/>';
 const max=Math.max(...a.spectrum,1e-9),p=axes(850,300,{xMax:a.nyquist,yMin:0,yMax:max*1.08,xLabel:a.fs===null?tr("Normalized frequency (cycles/sample)","정규화 주파수 (cycles/sample)"):tr("Frequency (Hz)","주파수 (Hz)"),yLabel:tr("Amplitude","진폭")});
 const path=[];
 for(let k=0;k<a.spectrum.length;k++){
  const px=p.left+k/(a.spectrum.length-1)*p.W,py=p.top+p.H-(a.spectrum[k]/(max*1.08))*p.H;
  path.push((k?"L":"M")+fmt(px,2)+" "+fmt(py,2));
 }
 const peakX=p.left+a.peakBin/(a.spectrum.length-1)*p.W;
 spec.innerHTML=p.markup+'<path class="ss-fft-upload-line" d="'+path.join(" ")+'"/><circle cx="'+fmt(peakX,2)+'" cy="'+fmt(p.top+p.H-a.peakAmplitude/(max*1.08)*p.H,2)+'" r="4.3" fill="var(--els-link)"/>';
}

function harmonicMode(){
 return $("fft-upload-harmonic-mode").value;
}
function activeHarmonics(){
 if(!analysis||!global.SSFFTHarmonics)return null;
 const manual=harmonicMode()==="manual"?Number($("fft-upload-manual-f0").value):null;
 const h=global.SSFFTHarmonics.analyzeHarmonics(analysis,{manualF0:manual});
 return {...h,selected:harmonicMode()==="manual"?h.manual:h.candidate};
}
function harmonicExplanation(h){
 if(!h)return tr("Harmonic analysis unavailable.","고조파 분석 모듈을 사용할 수 없습니다.");
 if(h.status==="silent")return tr("No substantial FFT energy. Choose a louder or more stable segment.","유의미한 FFT 에너지가 없습니다. 신호가 더 뚜렷한 구간을 선택하세요.");
 if(harmonicMode()==="manual"){
  return h.selected&&h.selected.count>=2?
   tr("Manual f₀ hypothesis: compare the frequencies near integer multiples. This is a test, not proof of musical pitch.","직접 입력한 f₀의 정수배 근처 피크를 비교합니다. 이는 가설 검증이며 실제 음높이의 확정값은 아닙니다."):
   tr("Enter a positive candidate frequency and look for several matching harmonics.","양수 후보 주파수를 입력하고 일치하는 고조파가 여러 개 있는지 확인하세요.");
 }
 if(h.status==="pattern")return tr(
  h.candidate?.hasFundamental?"Several harmonics support an f₀ candidate; even a strong peak can be an overtone.":"Several harmonics suggest a missing/weak fundamental: the strongest peak is not f₀.",
  h.candidate?.hasFundamental?"복수 고조파가 f₀ 후보를 지지합니다. 가장 강한 피크는 배음일 수도 있습니다.":"여러 고조파가 기본주파수의 존재를 시사합니다. 가장 강한 피크가 f₀는 아닙니다.");
 if(h.status==="tentative")return tr("Only a limited pattern matches. Multiple notes, speech noise, or percussion may imitate harmonics; do not claim a definite f₀.","일부 피크만 일치합니다. 다성 음악·음성 잡음·타악기에서도 유사한 패턴이 나타날 수 있으므로 f₀를 확정하지 마세요.");
 return tr("No reliable harmonic series found. A single tone or noisy/unvoiced segment cannot establish a harmonic fundamental.","충분한 고조파 계열이 없습니다. 단일 정현파나 비주기성·무성음 구간에서는 고조파 기반 f₀를 확정할 수 없습니다.");
}
function renderHarmonics(){
 const h=activeHarmonics();if(!h)return;
 const manual=harmonicMode()==="manual";
 $("fft-upload-manual-row").hidden=!manual;
 $("fft-upload-manual-label").textContent=tr("Candidate f₀ ("+analysis.freqUnit+")","후보 f₀ ("+analysis.freqUnit+")");
 const chosen=h.selected;
 const title=chosen?.count>=2 ?
  tr("f₀ candidate: ","f₀ 후보: ")+fmt(chosen.frequency,analysis.fs?2:5)+" "+analysis.freqUnit+
  " · "+chosen.count+tr(" matched orders","개 고조파 일치"):
  tr("No supported f₀ candidate","고조파로 뒷받침되는 f₀ 후보 없음");
 const className=!manual&&h.status==="pattern"?"ss-fft-harmonic-result is-supported":"ss-fft-harmonic-result";
 const result=$("fft-upload-harmonic-result");
 result.className=className;result.textContent=title;
 const titleEl=document.createElement("strong");titleEl.textContent=title;result.replaceChildren(titleEl);
 const observations=chosen?.matches||[];
 const headers=[tr("Order","차수"),tr("Expected","예측 주파수"),tr("Observed","관측 주파수"),tr("Relative A","상대 진폭")];
 const table=$("fft-upload-harmonic-table");
 const rows=['<div class="ss-fft-harmonic-row is-header">'+headers.map(x=>"<span>"+safe(x)+"</span>").join("")+"</div>"];
 for(const m of observations){
  rows.push('<div class="ss-fft-harmonic-row"><span>'+m.order+'f₀</span><span>'+fmt(m.expected,analysis.fs?1:5)+'</span><span>'+fmt(m.observed,analysis.fs?1:5)+'</span><span>'+fmt(m.relativeAmplitude*100,1)+'%</span></div>');
 }
 table.innerHTML=rows.join("");
 $("fft-upload-harmonic-warning").textContent=harmonicExplanation(h)+"\n"+
 tr("Harmonics are near 2f₀, 3f₀, ... ; FFT spacing and Window Length limit accuracy. Polyphonic music and unvoiced speech need additional analysis.",
 "고조파는 2f₀·3f₀ 등 정수배 근처에 나타납니다. FFT 간격과 Window 길이는 정확도를 제한합니다. 다성 음악과 무성음에는 추가 분석이 필요합니다.");
 const svg=$("fft-upload-spectrum");
 svg.querySelectorAll(".ss-fft-harmonic-marker,.ss-fft-harmonic-number,.ss-fft-harmonic-f0").forEach(el=>el.remove());
 if(!chosen||chosen.count<2)return;
 const ns="http://www.w3.org/2000/svg",left=57,W=850-57-15;
 function element(tag,attributes,text){
  const e=document.createElementNS(ns,tag);
  for(const [k,v]of Object.entries(attributes))e.setAttribute(k,String(v));
  if(text!==undefined)e.textContent=text;svg.append(e);return e;
 }
 // The f0 line is drawn even if the fundamental bin itself is absent.
 const base=chosen.frequency;
 for(let order=1;order<=8;order++){
  const frequency=order*base;if(frequency>analysis.nyquist)break;
  const x=left+frequency/analysis.nyquist*W;
  element("line",{class:order===1?"ss-fft-harmonic-f0":"ss-fft-harmonic-marker",x1:x,y1:20,x2:x,y2:260});
  element("text",{class:"ss-fft-harmonic-number",x:x+3,y:30+(order%2)*14},order===1?"f₀":order+"f₀");
 }
}
function harmonicDemo(){
 const fs=4096,N=8192,f0=128;
 // The fundamental is intentionally weak, while orders 2–5 are prominent.
 const samples=Float64Array.from({length:N},(_,n)=>.08*Math.sin(PI2*f0*n/fs)+
   .7*Math.sin(PI2*2*f0*n/fs)+.48*Math.sin(PI2*3*f0*n/fs)+
   .3*Math.sin(PI2*4*f0*n/fs)+.14*Math.sin(PI2*5*f0*n/fs));
 $("fft-upload-harmonic-mode").value="auto";
 $("fft-upload-manual-f0").value="";
 csvText=null;csvFileName="";$("fft-upload-column-row").hidden=true;
 loadSource({samples,fs,name:tr("Harmonics demo · weak fundamental","고조파 예제 · 약한 기본주파수"),kind:"demo",
  metadata:tr("A weak fundamental is intentionally included; identify it from the peaks","약한 기본주파수가 포함되어 있습니다. 피크에서 직접 찾아보세요")});
}

let source=null,analysis=null,csvText=null,csvFileName="",sourceRevision=0,interpretationSignature=null;
function currentRate(){
 const v=$("fft-upload-fs").value.trim();
 if(v==="")return source?.fs??null;
 const parsed=Number(v);
 if(parsed===0)return null;
 return Number.isFinite(parsed)&&parsed>0&&parsed<=1e6?parsed:NaN;
}
function resetInterpretation(){
 $("fft-upload-unit-choice").value="";$("fft-upload-fundamental-choice").value="";
 $("fft-upload-verify-feedback").textContent="";delete $("fft-upload-verify-feedback").dataset.result;
 $("fft-upload-theory").hidden=true;
}
function verifyInterpretation(){
 const feedback=$("fft-upload-verify-feedback");
 if(!analysis){feedback.textContent=tr("Load or generate a signal first.","먼저 신호를 불러오거나 예제를 실행하세요.");return}
 const unit=$("fft-upload-unit-choice").value,fundamental=$("fft-upload-fundamental-choice").value;
 if(!unit||!fundamental){feedback.dataset.result="retry";feedback.textContent=tr("Answer both questions before checking.","두 질문에 모두 답한 다음 검증하세요.");return}
 const unitCorrect=unit===(analysis.fs===null?"normalized":"hz");
 const fundamentalCorrect=fundamental==="no";
 const correct=unitCorrect&&fundamentalCorrect;
 feedback.dataset.result=correct?"correct":"retry";
 feedback.textContent=correct?tr(
 "Correct. "+(analysis.fs===null?"Without fs, only cycles/sample can be stated.":"With fs, the frequency axis can be in Hz.")+" A dominant peak is not necessarily f₀. Examine other peaks to test a harmonic pattern.",
 "맞습니다. "+(analysis.fs===null?"fs를 모르면 cycles/sample 단위로만 해석합니다.":"fs를 알면 Hz 단위로 해석할 수 있습니다.")+" 최대 피크가 반드시 f₀는 아닙니다. 다른 피크도 살펴 고조파 계열을 검증하세요."
 ):tr("Check both ideas: can Hz be determined without fs, and must the strongest peak always equal the fundamental?","두 가지를 다시 판단하세요. fs 없이 Hz를 결정할 수 있나요? 가장 큰 피크가 항상 기본주파수인가요?");
 $("fft-upload-theory").hidden=!correct;
 if(correct)global.SSMathCore?.renderNow?.();
}

let segmentSignature=null;
function resetSegmentComparison({clearPrediction=false}={}){
 if(clearPrediction)$("fft-upload-segment-predict").value="";
 $("fft-upload-segment-results").hidden=true;
 $("fft-upload-segment-feedback").textContent="";
 delete $("fft-upload-segment-feedback").dataset.result;
 $("fft-upload-segment-conclusion").textContent="";
 delete $("fft-upload-segment-conclusion").dataset.result;
 $("fft-upload-segment-reason").value="";
}
function updateSegmentOverlay(){
 const svg=$("fft-upload-wave");
 svg.querySelectorAll(".ss-fft-upload-wave-region-b,.ss-fft-upload-wave-label-b").forEach(el=>el.remove());
 if(!source||!analysis)return;
 const maxStart=Math.max(0,source.samples.length-analysis.N);
 const bStart=Math.round(Number($("fft-upload-segment-b").value)/1000*maxStart);
 const width=850-57-15,lo=57+bStart/Math.max(1,source.samples.length-1)*width;
 const hi=57+(bStart+analysis.N-1)/Math.max(1,source.samples.length-1)*width;
 const ns="http://www.w3.org/2000/svg",rect=document.createElementNS(ns,"rect"),label=document.createElementNS(ns,"text");
 for(const [k,v]of Object.entries({class:"ss-fft-upload-wave-region-b",x:lo,y:16,width:Math.max(1,hi-lo),height:240-16-38}))rect.setAttribute(k,String(v));
 label.setAttribute("class","ss-fft-upload-wave-label-b");label.setAttribute("x",String(lo+4));label.setAttribute("y","29");label.textContent="B";
 svg.append(rect,label);
}
function updateSegmentPosition(){
 if(!source||!analysis){$("fft-upload-segment-b-pos").textContent="";return}
 const b=Math.round(Number($("fft-upload-segment-b").value)/1000*Math.max(0,source.samples.length-analysis.N));
 $("fft-upload-segment-b-pos").textContent=tr("Start sample ","시작 표본 ")+b;
 updateSegmentOverlay();
}
function segmentPlot(svgId,a,maxAmplitude){
 const svg=$(svgId),p=axes(520,220,{xMax:a.nyquist,yMin:0,yMax:maxAmplitude*1.08,
  xLabel:a.fs===null?"cycles/sample":"Hz",yLabel:tr("Magnitude","크기")});
 const path=[];
 for(let k=0;k<a.spectrum.length;k++){
  const x=p.left+k/(a.spectrum.length-1)*p.W,y=p.top+p.H-a.spectrum[k]/(maxAmplitude*1.08)*p.H;
  path.push((k?"L":"M")+fmt(x,2)+" "+fmt(y,2));
 }
 const px=p.left+a.peakBin/(a.spectrum.length-1)*p.W;
 const py=p.top+p.H-a.peakAmplitude/(maxAmplitude*1.08)*p.H;
 svg.innerHTML=p.markup+'<path class="ss-fft-upload-line" d="'+path.join(" ")+'"/><circle cx="'+fmt(px,2)+'" cy="'+fmt(py,2)+'" r="4" fill="var(--els-link)"/>';
}
function compareSegments(){
 const feedback=$("fft-upload-segment-feedback"),prediction=$("fft-upload-segment-predict").value;
 if(!analysis||!source){feedback.textContent=tr("Load a sample file or a demo first.","먼저 예제 또는 데이터 파일을 불러오세요.");return}
 if(!prediction){feedback.textContent=tr("Predict first, before viewing the comparison.","비교 결과를 보기 전에 먼저 예측하세요.");return}
 const a=analysis,N=a.N,maximum=source.samples.length-N;
 if(maximum<N){feedback.textContent=tr("Two nonoverlapping segments need at least 2N samples. Choose a shorter N or longer signal.","겹치지 않는 두 구간을 비교하려면 표본이 2N개 이상 필요합니다. N을 줄이거나 더 긴 데이터를 선택하세요.");return}
 const bPosition=Number($("fft-upload-segment-b").value)/1000;
 const b=analyze(source.samples,{N,fs:a.fs,window:a.window,position:bPosition});
 if(Math.abs(b.start-a.start)<N){
  feedback.textContent=tr("A and B overlap. Move the B slider until the selected N-sample regions do not overlap.","A와 B의 분석 구간이 겹칩니다. B 위치를 조절하여 두 N-표본 구간이 겹치지 않게 하세요.");
  return;
 }
 const largest=Math.max(1e-9,...a.spectrum,...b.spectrum);
 segmentPlot("fft-upload-segment-a-plot",a,largest);
 segmentPlot("fft-upload-segment-b-plot",b,largest);
 const describe=(x,label)=>label+" · n = "+x.start+"–"+(x.end-1)+" · k = "+x.peakBin+" · "+fmt(x.peakFreq,x.fs===null?5:2)+" "+x.freqUnit;
 $("fft-upload-segment-a-value").textContent=describe(a,"A");
 $("fft-upload-segment-b-value").textContent=describe(b,"B");
 $("fft-upload-segment-a-title").textContent=tr("Segment A · Current selection","구간 A · 현재 선택");
 $("fft-upload-segment-b-title").textContent=tr("Segment B · Comparison selection","구간 B · 비교 구간");
 const changed=Math.abs(b.peakBin-a.peakBin)>1;
 const delta=Math.abs(b.peakFreq-a.peakFreq);
 $("fft-upload-segment-delta").textContent=tr("Peak-bin difference: ","최대 피크 Bin 차이: ")+Math.abs(b.peakBin-a.peakBin)+
  " · |Δf| = "+fmt(delta,a.fs===null?5:2)+" "+a.freqUnit;
 const correct=prediction===(changed?"different":"same");
 feedback.dataset.result=correct?"correct":"retry";
 feedback.textContent=(correct?tr("Your prediction matches the observed dominant bins. ","예측이 최대 피크 Bin 관측 결과와 일치합니다. "):
 tr("Compare the dominant bins again. ","최대 피크 Bin을 다시 비교하세요. "))+
 tr("Both plots share the same N, fs, Window and amplitude scale; only the sample interval changes.",
 "두 그래프는 N·fs·Window·진폭 축이 같고, 관측 구간만 다릅니다.");
 $("fft-upload-segment-results").hidden=false;
 $("fft-upload-segment-conclusion").textContent="";
 delete $("fft-upload-segment-conclusion").dataset.result;
 $("fft-upload-segment-reason").value="";
 if(global.matchMedia?.("(max-width: 900px)").matches)$("fft-upload-segment-results").scrollIntoView({block:"start"});
}
function checkSegmentReason(){
 const feedback=$("fft-upload-segment-conclusion"),choice=$("fft-upload-segment-reason").value;
 if($("fft-upload-segment-results").hidden)return;
 feedback.dataset.result=choice==="time"?"correct":"retry";
 feedback.textContent=!choice?tr("Choose an explanation before checking.","먼저 설명을 선택하세요."):
 choice==="time"?tr("Correct. A single FFT only summarizes its selected time interval. Changing the interval can change the spectrum when the signal changes over time. A stationary signal may yield similar spectra. This is not an STFT.","맞습니다. 한 번의 FFT는 선택한 시간 구간만 요약합니다. 신호가 시간에 따라 변하면 구간별 스펙트럼도 달라질 수 있습니다. 정상 신호라면 비슷할 수도 있으며, 이 비교는 STFT가 아닙니다."):
 tr("N, fs and Window were held fixed. Think about which samples were used by each FFT.","N·fs·Window는 동일하게 유지했습니다. 각 FFT에서 실제로 사용한 표본을 생각하세요.");
}
function refresh({preserveInterpretation=false}={}){
 if(!source)return;
 const N=Number($("fft-upload-n").value),fs=currentRate(),position=Number($("fft-upload-location").value)/1000;
 try{
  analysis=analyze(source.samples,{N,fs,position,window:$("fft-upload-window").value});
  const maxStart=source.samples.length-N;
  $("fft-upload-location-value").textContent=analysis.start+" / "+Math.max(0,maxStart);
  $("fft-upload-prev").disabled=analysis.start===0;$("fft-upload-next").disabled=analysis.end===source.samples.length;
  draw(analysis,source.samples);
  const metrics=[
   [tr("Selected samples","선택 표본"),analysis.N],
   [tr("Original bin spacing","원래 Bin 간격"),fmt(analysis.binSpacing,analysis.fs?3:5)+" "+analysis.freqUnit],
   [tr("Peak frequency","최대 피크 주파수"),fmt(analysis.peakFreq,analysis.fs?2:5)+" "+analysis.freqUnit],
   [tr("Peak amplitude","피크 진폭"),fmt(analysis.peakAmplitude,4)],
   [tr("Window duration","관측 구간 길이"),analysis.fs?fmt(analysis.duration*1000,2)+" ms":tr("N samples","N 표본")],
   [tr("FFT bin index","FFT Bin 인덱스"),"k = "+analysis.peakBin]
  ];
  $("fft-upload-stats").innerHTML=metrics.map(([name,value])=>'<div class="ss-fft-upload-stat">'+safe(name)+'<strong>'+safe(value)+'</strong></div>').join("");
  $("fft-upload-peaks").innerHTML=analysis.topPeaks.map((p,i)=>
   '<div class="ss-fft-upload-peak"><strong>#'+(i+1)+'</strong><span>k = '+p.bin+'</span><span>'+fmt(p.frequency,analysis.fs?2:5)+' '+analysis.freqUnit+'</span><span>A = '+fmt(p.amplitude,4)+'</span></div>').join("");
  renderHarmonics();
  $("fft-upload-spectrum-help").textContent=tr("Inspect the peak and the frequency axis. Before reading the theory, decide which unit is justified by the available sampling information.","피크와 주파수 축을 관찰하세요. 원리 설명을 읽기 전에 주어진 샘플링 정보로 정당화되는 단위를 판단하세요.");
  $("fft-upload-unit-label").textContent=analysis.fs===null?
   tr("Sampling rate unknown: which frequency unit can be determined without fs?","fs를 모를 때 어떤 주파수 단위를 결정할 수 있나요?"):
   tr("Sampling rate known: which unit directly expresses physical frequency?","fs를 알 때 물리적 주파수를 직접 나타내는 단위는 무엇인가요?");
  $("fft-upload-explain").textContent=tr(
   "The FFT describes the selected N samples, not the whole file. Move the selection to compare intervals. A Hann window limits leakage, but changes peak shape. Removing the selected segment mean reduces the DC component. No STFT or spectrogram is computed.",
   "FFT는 파일 전체가 아니라 선택한 N개 표본을 분석합니다. 구간을 이동해 결과를 비교하세요. Hann 창은 누설을 줄이지만 피크 형태도 바뀝니다. 선택 구간의 평균을 제거해 DC 성분을 억제합니다. STFT나 Spectrogram은 계산하지 않습니다.");
  $("fft-upload-feedback").textContent="";
  const signature=[sourceRevision,N,analysis.fs===null?"unknown":analysis.fs,analysis.start,analysis.window].join("|");
  if(!preserveInterpretation&&interpretationSignature!==signature)resetInterpretation();
  interpretationSignature=signature;
  if(segmentSignature!==signature){resetSegmentComparison({clearPrediction:true});segmentSignature=signature}
  updateSegmentPosition();
  $("fft-upload-status").textContent=tr("Ready · processed locally in your browser","준비 완료 · 브라우저 내부에서만 처리");
 }catch(error){
  analysis=null;resetSegmentComparison();segmentSignature=null;$("fft-upload-status").textContent=tr("Cannot analyze: ","분석 불가: ")+String(error.message);
  $("fft-upload-spectrum").replaceChildren();$("fft-upload-stats").replaceChildren();$("fft-upload-peaks").replaceChildren();$("fft-upload-harmonic-result").replaceChildren();$("fft-upload-harmonic-table").replaceChildren();
 }
}
function loadSource({samples,fs=null,name="",kind="sensor",metadata=""}){
 if(samples.length<256)throw Error("At least 256 samples are required");
 if(!samples.every(Number.isFinite))throw Error("Data contains non-finite values");
 source={samples,fs,name,kind,metadata};sourceRevision++;interpretationSignature=null;segmentSignature=null;
 $("fft-upload-harmonic-mode").value="auto";$("fft-upload-manual-f0").value="";
 $("fft-upload-fs").value="";
 $("fft-upload-meta").textContent=name+" · "+samples.length+" "+tr("samples","표본")+(fs?" · fs = "+fmt(fs,2)+" Hz":" · fs = ?")+(metadata?" · "+metadata:"");
 const options=[...$("fft-upload-n").options].filter(opt=>Number(opt.value)<=samples.length);
 $("fft-upload-n").value=options.some(x=>x.value==="1024")?"1024":options.at(-1).value;
 $("fft-upload-location").value="0";refresh();
}
function useCsvColumn(){
 if(!csvText)return;
 const chosen=$("fft-upload-column").value;
 const data=parseCSV(csvText,{valueColumn:chosen});
 loadSource({samples:data.samples,fs:data.fs,name:csvFileName,kind:"sensor",
  metadata:(data.timeColumn?"time="+data.timeColumn+", ":"")+"value="+data.valueColumn+
  (data.rejected?" · skipped "+data.rejected:"")+(data.reason==="nonuniform-time"?" · irregular time: fs unknown":data.reason==="ambiguous-time-unit"?" · timestamp unit unspecified: fs unknown":"")});
}
async function ingest(file){
 if(!file)return;
 if(file.size>25*1024*1024)throw Error("Maximum file size is 25 MB");
 const suffix=file.name.toLowerCase();
 if(/\.(csv|txt)$/.test(suffix)||file.type==="text/csv"||file.type==="text/plain"){
  csvText=await file.text();csvFileName=file.name;
  const data=parseCSV(csvText);
  const dropdown=$("fft-upload-column");
  dropdown.replaceChildren(...data.columns.map(name=>{const option=document.createElement("option");option.value=name;option.textContent=name;return option}));
  dropdown.value=data.valueColumn;
  $("fft-upload-column-row").hidden=data.columns.length<=1;
  useCsvColumn();
 }else{
  csvText=null;csvFileName="";$("fft-upload-column-row").hidden=true;
  const bytes=await file.arrayBuffer();
  const ctx=new (global.AudioContext||global.webkitAudioContext)();
  try{
   const buffer=await ctx.decodeAudioData(bytes.slice(0));
   const max=3000000,samples=new Float64Array(Math.min(buffer.length,max));
   const channels=buffer.numberOfChannels;
   for(let c=0;c<channels;c++){
    const values=buffer.getChannelData(c);
    for(let i=0;i<samples.length;i++)samples[i]+=values[i]/channels;
   }
   loadSource({samples,fs:buffer.sampleRate,name:file.name,kind:"audio",metadata:channels+" "+tr("channel(s)","채널")+(buffer.length>max?" · first 3000000 samples":"")});
  }finally{await ctx.close()}
 }
}
function segmentDemo(){
 csvText=null;csvFileName="";$("fft-upload-column-row").hidden=true;
 const fs=512,length=4096;
 const samples=Float64Array.from({length},(_,n)=>{
  const frequency=n<length/2?64:96;
  return .75*Math.sin(PI2*frequency*n/fs);
 });
 loadSource({samples,fs,name:tr("Two-interval mystery signal","두 구간 비밀 신호"),kind:"demo",
  metadata:tr("Two consecutive intervals; discover their frequencies from FFT","연속된 두 구간 · FFT로 주파수를 직접 발견하세요")});
 $("fft-upload-segment-b").value="1000";
 resetSegmentComparison({clearPrediction:true});updateSegmentPosition();
 if(global.matchMedia?.("(max-width: 900px)").matches)moveToStep("fft-upload-segments");
}
function demo(){
 csvText=null;csvFileName="";$("fft-upload-column-row").hidden=true;
 const fs=512,N=4096;
 const samples=Float64Array.from({length:N},(_,n)=>.7*Math.sin(PI2*32*n/fs)+.24*Math.sin(PI2*96*n/fs)+.03*Math.sin(PI2*5*n*n/(fs*N)));
 loadSource({samples,fs,name:tr("Built-in music / sensor example","내장 음향·센서 예제"),kind:"demo"});
}
function localize(){
 const labels={
 "fft-upload-title":["FFT of Real Audio, Music & Sensor Data","실제 음성·음악·센서 데이터 FFT"],
 "fft-upload-intro":["Begin with a built-in demo or choose an audio/sensor file. Run FFT, locate a peak bin, then check whether a known sampling rate lets you label that peak in Hz. Files remain in your browser.","내장 예제 또는 음성·센서 파일로 시작하세요. FFT 피크 Bin을 찾은 뒤 fs를 알 때 그 피크를 Hz로 나타낼 수 있는지 확인하세요. 파일은 브라우저 내부에서만 처리됩니다."],
 "fft-upload-controls-title":["1 · Load & Change","1 · 불러오기와 조절"],
 "fft-upload-file-label":["Audio or sensor file","오디오 또는 센서 파일"],
 "fft-upload-file-help":["Audio: WAV, MP3, OGG and browser-supported codecs. Sensor: CSV/TXT with one value column or time,value columns. Maximum 25 MB. Local only.","오디오: WAV·MP3·OGG 등 브라우저 지원 코덱. 센서: 값 한 열 또는 time,value CSV/TXT. 최대 25 MB. 브라우저에서만 처리."],
 "fft-upload-demo":["Load example signal","예제 신호 사용"],
 "fft-upload-segment-demo":["Demo · Compare two time intervals","예제 · 두 시간 구간 비교"],
 "fft-upload-harmonic-demo":["Demo: strongest peak ≠ f₀","예제: 최대 피크 ≠ 기본주파수"],
 "fft-upload-harmonics-title":["Fundamental vs Harmonics · Investigate","기본주파수와 고조파 · 비교 분석"],
 "fft-upload-harmonics-help":["A harmonic series has components near f₀, 2f₀, 3f₀… Compare the detected candidate with the strongest spectral peak.","고조파 계열은 f₀, 2f₀, 3f₀… 근처에 성분이 나타납니다. 추정된 f₀ 후보와 최대 크기 피크를 비교하세요."],
 "fft-upload-harmonic-mode-label":["f₀ hypothesis","f₀ 가설"],

 "fft-upload-column-label":["Sensor value column","센서 데이터 열 선택"],
 "fft-upload-fs-label":["Sampling rate fs (Hz) · blank = auto, 0 = unknown","샘플링 주파수 fs (Hz) · 공란=자동, 0=모름"],
 "fft-upload-fs-help":["Audio files provide fs. CSV can infer fs from a uniform time column; otherwise enter it manually, or use 0 for unknown.","오디오에는 fs가 기록됩니다. CSV의 일정한 시간 열로 fs를 추정할 수 있으며, 없으면 직접 입력하거나 0으로 설정하세요."],
 "fft-upload-n-label":["FFT observation length N","FFT 관측 표본 수 N"],
 "fft-upload-window-label":["Analysis window","분석 창 함수"],
 "fft-upload-location-label":["Move selected sample segment","선택 구간 이동"],
 "fft-upload-reset-settings":["Restore default settings","설정 기본값 복원"],
 "fft-upload-prev":["← Earlier segment","← 이전 구간"],
 "fft-upload-next":["Later segment →","다음 구간 →"],
 "fft-upload-step1":["2 · Observe the waveform","2 · 시간 파형 관찰"],
 "fft-upload-to-controls":["Change sample or settings","데이터·설정 변경"],
 "fft-upload-to-spectrum":["Next · Inspect FFT","다음 · FFT 확인"],
 "fft-upload-to-interpret":["Next · Check my interpretation","다음 · 해석 검증"],
 "fft-upload-wave-help":["The shaded region is A (current FFT); the dashed outline is B (comparison). Both contain N samples.","음영 영역 A는 현재 FFT 구간이고, 점선 영역 B는 비교 구간입니다. 두 구간은 각각 N개 표본입니다."],
 "fft-upload-step2":["3 · FFT magnitude spectrum","3 · FFT 크기 스펙트럼"],
 "fft-upload-peaks-title":["Strong peaks (not necessarily the fundamental)","주요 피크 (반드시 기본주파수는 아님)"],
 "fft-upload-segments-title":["4 · Discover · Does changing the time interval change its FFT?","4 · 발견 · 분석 구간이 달라지면 FFT도 달라질까요?"],
 "fft-upload-segments-guide":["Choose segment B while A remains the current shaded region. Predict whether their strongest FFT bins will match. Use the same N, fs and Window; compare two nonoverlapping intervals. A changed spectrum is possible, not guaranteed.","A는 현재 음영 구간입니다. B의 위치를 정한 뒤 두 구간의 최대 FFT 피크 Bin이 같을지 예측하세요. N·fs·Window는 같게 유지하고 겹치지 않는 구간을 비교합니다. FFT가 반드시 달라지는 것은 아닙니다."],
 "fft-upload-segment-b-label":["Move segment B within the same recording","같은 데이터에서 구간 B 이동"],
 "fft-upload-segment-predict-label":["Prediction · Will the dominant FFT bins match (within one bin)?","예측 · 최대 FFT 피크 Bin이 같을까요? (±1 Bin 허용)"],
 "fft-upload-segment-predict-empty":["Select before comparing","비교 전에 선택하세요"],
 "fft-upload-segment-predict-same":["Same or neighboring bin","같거나 인접한 Bin"],
 "fft-upload-segment-predict-different":["Different by more than one bin","1 Bin보다 크게 다름"],
 "fft-upload-segment-run":["Compare the two actual FFTs","실제 두 FFT 비교"],
 "fft-upload-segment-reason-label":["What can this comparison tell us?","두 결과에서 무엇을 알 수 있나요?"],
 "fft-upload-segment-reason-empty":["Choose an explanation","설명 선택"],
 "fft-upload-segment-reason-time":["FFT depends on which samples are selected","FFT는 선택한 표본 구간에 따라 달라질 수 있다"],
 "fft-upload-segment-reason-algorithm":["FFT algorithm changes with the interval","구간에 따라 FFT 알고리즘이 바뀐다"],
 "fft-upload-segment-reason-always":["Every interval must have different peaks","모든 구간의 피크는 반드시 달라야 한다"],
 "fft-upload-segment-check":["Check my conclusion","결론 확인"],
 "fft-upload-step3":["5 · Explain the spectrum","5 · 스펙트럼 해석"],
 "fft-upload-question":["Apply · Calculate this peak from k, N and fs","응용 · k, N과 fs로 현재 피크 계산하기"],
 "fft-upload-answer":["Show calculation for this peak","현재 피크의 계산 확인"],
 "fft-upload-interpret-guide":["Think first · Use the current FFT and its sampling information. Answer both questions to unlock the explanation.","먼저 생각하기 · 현재 FFT와 샘플링 정보를 이용하여 두 질문에 답하면 원리 설명이 열립니다."],
 "fft-upload-unit-label":["Which frequency unit is justified for the current data?","현재 데이터에서 사용할 수 있는 주파수 단위는 무엇인가요?"],
 "fft-upload-unit-empty":["Choose a unit","단위 선택"],
 "fft-upload-unit-hz":["Hz · physical frequency","Hz · 물리적 주파수"],
 "fft-upload-unit-norm":["cycles/sample · normalized frequency","cycles/sample · 정규화 주파수"],
 "fft-upload-fundamental-label":["Is the strongest FFT peak always the fundamental frequency f₀?","FFT에서 최대 피크는 항상 기본주파수 f₀인가요?"],
 "fft-upload-fundamental-empty":["Choose your answer","답 선택"],
 "fft-upload-fundamental-yes":["Yes, always","예, 항상 그렇다"],
 "fft-upload-fundamental-no":["No, other harmonics can be larger","아니요, 다른 고조파가 더 클 수 있다"],
 "fft-upload-verify":["Check my reasoning","판단 확인"],
 };
 for(const[id,[en,ko]]of Object.entries(labels)){const el=$(id);if(el)el.textContent=tr(en,ko)}
 const options=$("fft-upload-harmonic-mode").options;
 options[0].textContent=tr("Automatic candidate","자동 후보 추정");
 options[1].textContent=tr("Specify f₀ candidate","f₀ 후보 직접 입력");
 document.documentElement.lang=mode()==="ko"?"ko":"en";
 if(source){refresh({preserveInterpretation:true})}else{$("fft-upload-status").textContent=tr("Choose a file or load the example.","파일을 선택하거나 예제를 불러오세요.")}
}
function moveToStep(id){
 const target=$(id);if(!target)return;
 target.scrollIntoView({behavior:"auto",block:"start"});
 const heading=target.querySelector("h2");
 if(heading){heading.setAttribute("tabindex","-1");heading.focus({preventScroll:true});}
}
function init(){
 language?.bindSelect?.("#fft-upload-language");
 $("fft-upload-file").addEventListener("change",async e=>{
  try{$("fft-upload-status").textContent=tr("Reading local file…","로컬 파일 읽는 중…");await ingest(e.target.files?.[0])}
  catch(error){$("fft-upload-status").textContent=tr("Cannot open file: ","파일을 열 수 없습니다: ")+String(error.message)}
 });
 $("fft-upload-demo").addEventListener("click",()=>{demo();if(global.matchMedia("(max-width: 900px)").matches)queueMicrotask(()=>moveToStep($("fft06-quick-evidence")&&!$("fft06-quick-evidence").hidden?"fft06-quick-evidence":"fft-upload-wave-panel"))});
 $("fft-upload-to-controls").addEventListener("click",()=>moveToStep("fft-upload-controls-panel"));
 $("fft-upload-to-spectrum").addEventListener("click",()=>{if(!analysis){$("fft-upload-status").textContent=tr("Load a signal first.","먼저 신호를 불러오세요.");moveToStep("fft-upload-controls-panel");return}moveToStep("fft-upload-spectrum-panel")});
 $("fft-upload-to-interpret").addEventListener("click",()=>moveToStep("fft-upload-interpret"));
 $("fft-upload-harmonic-demo").addEventListener("click",harmonicDemo);
 $("fft-upload-segment-demo").addEventListener("click",segmentDemo);
 $("fft-upload-harmonic-mode").addEventListener("change",renderHarmonics);
 $("fft-upload-manual-f0").addEventListener("input",renderHarmonics);
 $("fft-upload-column").addEventListener("change",useCsvColumn);
 for(const id of ["fft-upload-fs","fft-upload-n","fft-upload-window","fft-upload-location"]){
  $(id).addEventListener("input",refresh);$(id).addEventListener("change",refresh);
 }
 function move(delta){
  if(!analysis||!source)return;
  const max=source.samples.length-analysis.N;
  $("fft-upload-location").value=String(max?Math.round(clamp((analysis.start+delta*analysis.N/2)/max,0,1)*1000):0);refresh();
 }
 $("fft-upload-prev").addEventListener("click",()=>move(-1));
 $("fft-upload-next").addEventListener("click",()=>move(1));
 $("fft-upload-reset-settings").addEventListener("click",()=>{
  if(!source){$("fft-upload-status").textContent=tr("Load a signal first.","먼저 신호를 불러오세요.");return}
  $("fft-upload-fs").value="";$("fft-upload-n").value=source.samples.length>=1024?"1024":String(2**Math.floor(Math.log2(source.samples.length)));
  $("fft-upload-window").value="hann";$("fft-upload-location").value="0";$("fft-upload-harmonic-mode").value="auto";$("fft-upload-manual-f0").value="";refresh();
 });
 $("fft-upload-segment-b").addEventListener("input",()=>{resetSegmentComparison({clearPrediction:true});updateSegmentPosition()});
 $("fft-upload-segment-predict").addEventListener("change",resetSegmentComparison);
 $("fft-upload-segment-run").addEventListener("click",compareSegments);
 $("fft-upload-segment-check").addEventListener("click",checkSegmentReason);
 $("fft-upload-segment-reason").addEventListener("change",()=>{$("fft-upload-segment-conclusion").textContent=""});
 $("fft-upload-verify").addEventListener("click",verifyInterpretation);
 $("fft-upload-answer").addEventListener("click",()=>{
  $("fft-upload-feedback").textContent=!analysis?tr("Load samples first.","먼저 표본을 불러오세요."):
   analysis.fs===null?tr("Without fs, the peak is "+fmt(analysis.peakFreq,5)+" cycles/sample. Its position is known in normalized units, but not in Hz.","fs가 없을 때 피크는 "+fmt(analysis.peakFreq,5)+" cycles/sample입니다. 정규화 주파수는 알 수 있지만 Hz 단위는 알 수 없습니다."):
   tr("Bin k="+analysis.peakBin+", fs="+fmt(analysis.fs,2)+" Hz, N="+analysis.N+": the peak is "+fmt(analysis.peakFreq,2)+" Hz.","k="+analysis.peakBin+", fs="+fmt(analysis.fs,2)+" Hz, N="+analysis.N+"이므로 피크는 "+fmt(analysis.peakFreq,2)+" Hz입니다.");
 });
 language?.subscribe?.(localize);
 localize();
 global.SSMathCore?.renderNow?.();
}
global.SSRealFFT=Object.freeze({fft,analyze,parseCSV,ingest,loadSource,get analysis(){return analysis}});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})(window);
