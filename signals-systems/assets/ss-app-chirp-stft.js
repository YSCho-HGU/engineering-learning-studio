/* Interactive time-frequency analysis: computed radix-2 FFT, windowed STFT and spectrogram. */
(function(global){
"use strict";
const $=id=>document.getElementById(id);
const TWO_PI=2*Math.PI;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const fmt=(v,d=1)=>Number(v).toFixed(d);
const modes=global.ELSLanguage;
const lang=()=>modes?.get?.()||"mixed";
const tr=(en,ko,short=false)=>lang()==="en"?en:lang()==="ko"?ko:short?en+" · "+ko:en+"\n"+ko;
const plotLabel=(en,ko)=>lang()==="ko"?ko:lang()==="mixed"?en+" · "+ko:en;
function fft(re,im){
 const n=re.length;if(!n||(n&(n-1)))throw Error("FFT length must be a power of 2");
 for(let i=1,j=0;i<n;i++){
  let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;
  if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}
 }
 for(let size=2;size<=n;size*=2){
  const half=size>>1,alpha=-TWO_PI/size;
  for(let offset=0;offset<n;offset+=size){
   for(let j=0;j<half;j++){
    const angle=alpha*j,wr=Math.cos(angle),wi=Math.sin(angle),a=offset+j,b=a+half;
    const vr=wr*re[b]-wi*im[b],vi=wr*im[b]+wi*re[b];
    re[b]=re[a]-vr;im[b]=im[a]-vi;re[a]+=vr;im[a]+=vi;
   }
  }
 }
 return {re,im};
}
function fftMagnitudes(samples,windowKind="rect",size=samples.length){
 const len=samples.length;
 if(size<len||(size&(size-1)))throw Error("FFT length must be a power of 2, >= window length");
 const re=new Float64Array(size),im=new Float64Array(size);
 let gain=0;
 for(let r=0;r<len;r++){
  const w=windowKind==="hann"?(len===1?1:.5-.5*Math.cos(TWO_PI*r/(len-1))):1;
  re[r]=samples[r]*w;gain+=w;
 }
 fft(re,im);
 const amplitudes=new Float64Array(size/2+1);
 for(let k=0;k<amplitudes.length;k++)
  amplitudes[k]=Math.hypot(re[k],im[k])*(k===0||k===size/2?1:2)/gain;
 return amplitudes;
}
function frequencyAt(t,{duration,f0,f1,shape="rising"}){
 const u=clamp(t/duration,0,1);
 if(shape==="falling")return f1+(f0-f1)*u;
 if(shape==="step")return t<duration/2?f0:f1;
 return f0+(f1-f0)*u;
}
function signalPhase(t,{duration,f0,f1,shape="rising"}){
 if(shape==="step")return t<=duration/2?f0*t:f0*duration/2+f1*(t-duration/2);
 if(shape==="falling")return f1*t+(f0-f1)*t*t/(2*duration);
 return f0*t+(f1-f0)*t*t/(2*duration);
}
function analyze({fs=512,duration=2,f0=20,f1=180,L=128,overlap=75,window="hann",padding=1,shape="rising"}={}){
 fs=Number(fs);duration=Number(duration);f0=Number(f0);f1=Number(f1);
 L=Number(L);overlap=Number(overlap);padding=Number(padding);
 if(!["rising","falling","step"].includes(shape))throw Error("Unsupported frequency pattern");
 const N=Math.round(fs*duration),M=L*padding,H=Math.max(1,Math.round(L*(1-overlap/100)));
 if(fs<=0||duration<=0||N<L||N>8192||f0<0||f1<0||Math.max(f0,f1)>=fs/2||overlap<0||overlap>=100)throw Error("Invalid chirp range or sampling rate");
 const params={duration,f0,f1,shape};
 const samples=Float64Array.from({length:N},(_,n)=>{
  const t=n/fs;return Math.sin(TWO_PI*signalPhase(t,params));
 });
 const globalFft=fftMagnitudes(samples,"rect",N);
 const starts=[];
 for(let a=0;a+L<=N;a+=H)starts.push(a);
 const frames=starts.map(a=>fftMagnitudes(samples.subarray(a,a+L),window,M));
 const centers=starts.map(a=>(a+(L-1)/2)/fs);
 const peaks=frames.map(row=>{
  let best=1;for(let k=2;k<row.length;k++)if(row[k]>row[best])best=k;
  return best*fs/M;
 });
 let max=0;for(const row of frames)for(const value of row)if(value>max)max=value;
 const decibels=frames.map(row=>Float64Array.from(row,value=>clamp(20*Math.log10(Math.max(value,1e-12)/Math.max(max,1e-12)),-60,0)));
 return {fs,duration,N,L,M,H,overlap,window,f0,f1,shape,samples,globalFft,starts,frames,centers,peaks,decibels,
  windowTime:L/fs,hopTime:H/fs,binSpacing:fs/L,displaySpacing:fs/M,frameCount:frames.length,
  instantaneousFrequency:t=>frequencyAt(t,params)};
}
const colors=[[19,43,85],[36,107,153],[54,182,174],[244,210,107],[241,122,71]];
function palette(db){
 const p=clamp((db+60)/60,0,1)*4,i=Math.min(3,Math.floor(p)),f=p-i;
 return "rgb("+colors[i].map((v,k)=>Math.round(v+(colors[i+1][k]-v)*f)).join(",")+")";
}
function attrs(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");}
function graphBase(w,h,{left=55,right=14,top=17,bottom=36}={}){
 return {left,right,top,bottom,W:w-left-right,H:h-top-bottom,w,h};
}
function axes(p,{labelX="Time (s)",labelY="",xMax=2,yMin=0,yMax=1}={}){
 const t=[];
 for(let i=0;i<=4;i++){
  const x=p.left+i*p.W/4,y=p.top+i*p.H/4;
  t.push('<line class="ss-stft-grid" x1="'+x+'" y1="'+p.top+'" x2="'+x+'" y2="'+(p.top+p.H)+'"/>');
  t.push('<line class="ss-stft-grid" x1="'+p.left+'" y1="'+y+'" x2="'+(p.left+p.W)+'" y2="'+y+'"/>');
  t.push('<text class="ss-stft-tick" x="'+x+'" y="'+(p.h-15)+'" text-anchor="middle">'+fmt(xMax*i/4,xMax>=10?0:2)+'</text>');
  t.push('<text class="ss-stft-tick" x="'+(p.left-7)+'" y="'+(y+4)+'" text-anchor="end">'+fmt(yMax+(yMin-yMax)*i/4,Math.max(Math.abs(yMax),Math.abs(yMin))>=10?0:1)+'</text>');
 }
 t.push('<line class="ss-stft-axis" x1="'+p.left+'" y1="'+p.top+'" x2="'+p.left+'" y2="'+(p.top+p.H)+'"/>');
 t.push('<line class="ss-stft-axis" x1="'+p.left+'" y1="'+(p.top+p.H)+'" x2="'+(p.left+p.W)+'" y2="'+(p.top+p.H)+'"/>');
 t.push('<text class="ss-stft-axis-label" text-anchor="middle" x="'+(p.left+p.W/2)+'" y="'+(p.h-1)+'">'+attrs(labelX)+'</text>');
 t.push('<text class="ss-stft-axis-label" x="12" y="'+(p.top+p.H/2)+'" text-anchor="middle" transform="rotate(-90 12 '+(p.top+p.H/2)+')">'+attrs(labelY)+'</text>');
 return t.join("");
}
function linePath(values,x0,y0,xStep,yScale,skip=1){
 let d="";for(let i=0;i<values.length;i+=skip){const val=values[i];if(!Number.isFinite(val))continue;d+=(d?"L":"M")+fmt(x0+i*xStep,2)+" "+fmt(y0-val*yScale,2)+" ";}
 return d;
}
function drawTime(a,frame){
 const svg=$("stft-time-plot"),p=graphBase(900,225,{left:58,right:16,top:16,bottom:37}),b=p.top+p.H;
 const x=n=>p.left+n/(a.N-1)*p.W,y=v=>p.top+p.H/2-v*(p.H/2-8);
 const start=a.starts[frame],end=start+a.L-1;
 let markup=axes(p,{xMax:a.duration,yMin:-1,yMax:1,labelX:plotLabel("Time (s)","시간 (s)"),labelY:plotLabel("x[n] (sampled)","x[n] (표본)")});
 markup+='<rect class="ss-stft-window-region" x="'+x(start)+'" y="'+p.top+'" width="'+Math.max(1,x(end)-x(start))+'" height="'+p.H+'"/>';
 markup+='<path class="ss-stft-trace" d="'+linePath(a.samples,x(0),p.top+p.H/2,p.W/(a.N-1),p.H/2-8,Math.max(1,Math.floor(a.N/1600)))+'"/>';
 markup+='<line class="ss-stft-window-edge" x1="'+x(start)+'" y1="'+p.top+'" x2="'+x(start)+'" y2="'+b+'"/>';
 markup+='<line class="ss-stft-window-edge" x1="'+x(end)+'" y1="'+p.top+'" x2="'+x(end)+'" y2="'+b+'"/>';
 svg.innerHTML=markup;
}
function drawSpectrum(svgId,bins,fs,size,maxPlot,highlight){
 const svg=$(svgId),p=graphBase(580,260,{left:50,right:18,top:18,bottom:38}),h=p.top+p.H;
 const fmax=fs/2,peak=Math.max(0.01,maxPlot||Math.max(...bins));
 let markup=axes(p,{xMax:fmax,yMax:peak,labelX:plotLabel("Frequency (Hz)","주파수 (Hz)"),labelY:plotLabel("Amplitude","진폭")});
 let d="";
 for(let k=0;k<bins.length;k++){
  const x=p.left+k/(bins.length-1)*p.W,y=h-clamp(bins[k]/peak,0,1)*p.H;
  d+=(k?"L":"M")+fmt(x,2)+" "+fmt(y,2)+" ";
 }
 markup+='<path class="ss-stft-trace" d="'+d+'"/>';
 if(Number.isFinite(highlight))markup+='<line class="ss-stft-current" x1="'+(p.left+highlight/fmax*p.W)+'" x2="'+(p.left+highlight/fmax*p.W)+'" y1="'+p.top+'" y2="'+h+'" stroke-dasharray="5 5"/>';
 svg.innerHTML=markup;
}
function drawMap(a,frame){
 const svg=$("stft-spectrogram"),p=graphBase(900,325,{left:57,right:16,top:18,bottom:38});
 const x=t=>p.left+clamp(t/a.duration,0,1)*p.W,y=f=>p.top+p.H-clamp(f/(a.fs/2),0,1)*p.H;
 let markup=axes(p,{xMax:a.duration,yMax:a.fs/2,labelX:plotLabel("Time (s)","시간 (s)"),labelY:plotLabel("Frequency (Hz)","주파수 (Hz)")});
 const halfHop=a.hopTime/2;
 for(let i=0;i<a.frameCount;i++){
  const cx=a.centers[i],startX=x(Math.max(0,cx-halfHop)),endX=x(Math.min(a.duration,cx+halfHop));
  const width=Math.max(1,endX-startX+0.35),row=a.decibels[i];
  for(let k=0;k<row.length;k++){
   const hi=Math.min(a.fs/2,(k+.5)*a.fs/a.M);
   const lo=Math.max(0,(k-.5)*a.fs/a.M);
   const yy=y(hi),height=Math.max(1,y(lo)-yy+.3);
   markup+='<rect x="'+fmt(startX,2)+'" y="'+fmt(yy,2)+'" width="'+fmt(width,2)+'" height="'+fmt(height,2)+'" fill="'+palette(row[k])+'"/>';
  }
 }
 const center=x(a.centers[frame]);
 markup+='<line class="ss-stft-current" x1="'+center+'" y1="'+p.top+'" x2="'+center+'" y2="'+(p.top+p.H)+'" stroke="#ffffff" stroke-width="2"/>';
 // Redraw labels after raster cells so axes stay readable.
 markup+=axes(p,{xMax:a.duration,yMax:a.fs/2,labelX:plotLabel("Time (s)","시간 (s)"),labelY:plotLabel("Frequency (Hz)","주파수 (Hz)")});
 svg.innerHTML=markup;
}

/* Fair experiment: same sampled signal and same dB reference in both panels.
 * The two STFT calculations differ ONLY in the property under study. */
let comparisonCacheKey="";
function compareAnalyses(opts,kind="window"){
 const common={...opts};
 delete common.samples;
 if(kind==="overlap"){
  return [analyze({...common,L:128,overlap:0,padding:1}),analyze({...common,L:128,overlap:75,padding:1})];
 }
 if(kind==="padding"){
  return [analyze({...common,L:128,overlap:75,padding:1}),analyze({...common,L:128,overlap:75,padding:2})];
 }
 return [analyze({...common,L:64,overlap:75,padding:1}),analyze({...common,L:256,overlap:75,padding:1})];
}
function comparisonSvg(el,a,sharedMaximum){
 const p=graphBase(450,246,{left:53,right:12,top:13,bottom:33});
 const x=t=>p.left+clamp(t/a.duration,0,1)*p.W;
 const y=frequency=>p.top+p.H-clamp(frequency/(a.fs/2),0,1)*p.H;
 const chunks=[];
 chunks.push('<rect x="'+p.left+'" y="'+p.top+'" width="'+p.W+'" height="'+p.H+'" fill="#132b55"/>');
 for(let i=0;i<a.frames.length;i++){
  const center=a.centers[i],start=x(Math.max(0,center-a.hopTime/2));
  const end=x(Math.min(a.duration,center+a.hopTime/2));
  const width=Math.max(.6,end-start+.12),row=a.frames[i];
  for(let k=0;k<row.length;k++){
   const value=row[k],db=clamp(20*Math.log10(Math.max(value,1e-12)/Math.max(sharedMaximum,1e-12)),-60,0);
   const lo=Math.max(0,(k-.5)*a.fs/a.M),hi=Math.min(a.fs/2,(k+.5)*a.fs/a.M);
   chunks.push('<rect x="'+fmt(start,2)+'" y="'+fmt(y(hi),2)+'" width="'+fmt(width,2)+'" height="'+fmt(Math.max(.65,y(lo)-y(hi)+.1),2)+'" fill="'+palette(db)+'"/>');
  }
 }
 chunks.push(axes(p,{xMax:a.duration,yMax:a.fs/2,labelX:plotLabel("Time (s)","시간 (s)"),labelY:plotLabel("Frequency (Hz)","주파수 (Hz)")}));
 el.innerHTML=chunks.join("");
}
function comparisonStats(a){
 return tr("L="+a.L+" · M="+a.M+" · "+fmt(a.windowTime*1000,1)+" ms · fs/L="+fmt(a.binSpacing,2)+" Hz · fs/M="+fmt(a.displaySpacing,2)+" Hz · H="+a.H+" · "+a.frameCount+" frames",
 "L="+a.L+" · M="+a.M+" · "+fmt(a.windowTime*1000,1)+" ms · fs/L="+fmt(a.binSpacing,2)+" Hz · fs/M="+fmt(a.displaySpacing,2)+" Hz · H="+a.H+" · "+a.frameCount+"구간",true);
}
function renderComparison(){
 if(!analysis)return;
 const kind=$("stft-compare-kind").value;
 const params=input(),key=JSON.stringify(params)+":"+kind+":"+lang();
 if(key===comparisonCacheKey)return;
 comparisonCacheKey=key;
 const pair=compareAnalyses(params,kind);
 let maximum=1e-12;
 for(const a of pair)for(const row of a.frames)for(const val of row)if(val>maximum)maximum=val;
 for(let i=0;i<2;i++){
  const label=i?"b":"a",a=pair[i];
  $("stft-compare-"+label+"-title").textContent=kind==="window"?
   (i?tr("Long window · L = 256","긴 Window · L = 256",true):tr("Short window · L = 64","짧은 Window · L = 64",true)):
   kind==="padding"?(i?tr("Zero-padded · M = 256","Zero Padding · M = 256",true):tr("Original FFT grid · M = 128","원래 FFT 격자 · M = 128",true)):
   (i?tr("Dense time steps · 75% overlap","촘촘한 시간 간격 · Overlap 75%",true):tr("Nonoverlapping · 0%","겹치지 않는 구간 · 0%",true));
  $("stft-compare-"+label+"-stats").textContent=comparisonStats(a);
  comparisonSvg($("stft-compare-"+label),a,maximum);
 }
 const [left,right]=pair;
 const metric=v=>fmt(v,2);
 $("stft-compare-insight").textContent=kind==="padding"?
  tr("Same L="+left.L+" acquired samples and H="+left.H+" samples per hop. Zero Padding changes M from "+left.M+" to "+right.M+" and fs/M from "+metric(left.displaySpacing)+" Hz to "+metric(right.displaySpacing)+" Hz. Observation "+metric(left.windowTime*1000)+" ms and nominal fs/L="+metric(left.binSpacing)+" Hz remain unchanged. Finer sampling of the same spectrum is not new measured information.",
  "동일한 관측 표본 L="+left.L+", Hop H="+left.H+"개입니다. Zero Padding은 M="+left.M+"에서 "+right.M+"로, 표시 격자 fs/M은 "+metric(left.displaySpacing)+"Hz에서 "+metric(right.displaySpacing)+"Hz로 바꿉니다. 관측 시간 "+metric(left.windowTime*1000)+"ms와 패딩 전 fs/L="+metric(left.binSpacing)+"Hz는 같습니다. 스펙트럼을 촘촘히 표시해도 새 측정 정보가 생기는 것은 아닙니다."):
 kind==="window"?
  tr("Same input samples and shared color scale: L="+left.L+" observes "+metric(left.windowTime*1000)+" ms (fs/L="+metric(left.binSpacing)+" Hz); L="+right.L+" observes "+metric(right.windowTime*1000)+" ms (fs/L="+metric(right.binSpacing)+" Hz). Longer observation can distinguish nearby tones better, but smears rapid time changes. Bin spacing alone does not guarantee true separation.",
  "동일한 입력과 공통 색상 척도: L="+left.L+"의 창은 "+metric(left.windowTime*1000)+"ms (fs/L="+metric(left.binSpacing)+"Hz), L="+right.L+"의 창은 "+metric(right.windowTime*1000)+"ms (fs/L="+metric(right.binSpacing)+"Hz)를 관측합니다. 긴 창은 가까운 주파수 구분에 유리하지만 빠른 시간 변화를 퍼지게 합니다. Bin 간격만으로 실제 분리를 보장하지는 않습니다."):
  tr("Both use L="+left.L+", window duration "+metric(left.windowTime*1000)+" ms and fs/L="+metric(left.binSpacing)+" Hz. Overlap changes H from "+left.H+" to "+right.H+", yielding "+left.frameCount+" versus "+right.frameCount+" frames. Intrinsic frequency discrimination does not improve.",
  "두 경우 모두 L="+left.L+", 창 길이 "+metric(left.windowTime*1000)+"ms, fs/L="+metric(left.binSpacing)+"Hz입니다. Overlap에 따라 H="+left.H+"에서 "+right.H+"로 바뀌며 구간 수는 "+left.frameCount+"개에서 "+right.frameCount+"개가 됩니다. 고유 주파수 구별 능력은 향상되지 않습니다.");
}

const original={fs:512,duration:2,f0:20,f1:180,L:128,overlap:75,window:"hann",padding:1,shape:"rising"};
let analysis=null,frame=0,missionChecked=false;
function input(){return{fs:+$("stft-fs").value,duration:+$("stft-duration").value,f0:+$("stft-start").value,f1:+$("stft-end").value,L:+$("stft-window").value,overlap:+$("stft-overlap").value,window:$("stft-window-type").value,padding:+$("stft-fft-factor").value,shape:$("stft-shape").value};}
function updateRange(){
 const v=input(),limit=v.fs/2-5;
 $("stft-start").max=String(Math.min(100,limit));
 $("stft-end").max=String(Math.min(240,limit));
 if(v.f0>=v.fs/2){$("stft-start").value=String(Math.max(10,Math.min(100,limit)))}
 if(v.f1>=v.fs/2){$("stft-end").value=String(Math.max(80,Math.min(240,limit)))}
 if(+$("stft-start").value>+$("stft-end").value){$("stft-end").value=$("stft-start").value}
}
function stats(a){
 const values=[
  [tr("Samples","표본 수",true),a.N],
  [tr("Window duration","창 시간 길이",true),fmt(a.windowTime*1000,1)+" ms"],
  [tr("Original bin spacing","원래 Bin 간격",true),fmt(a.binSpacing,2)+" Hz"],
  [tr("STFT frames · Hop","STFT 구간 · 이동폭",true),a.frameCount+" · "+fmt(a.hopTime*1000,1)+" ms"]
 ];
 $("stft-stats").innerHTML=values.map(([label,v])=>'<div class="ss-stft-stat"><span>'+attrs(label)+'</span><strong>'+v+'</strong></div>').join("");
}
function resetFeedback(){
 missionChecked=false;$("stft-mission-feedback").dataset.result="pending";
 $("stft-mission-feedback").textContent=tr("Choose a frequency pattern and move the analysis window into the final quarter. Inspect the local FFT peak.","주파수 변화 유형을 선택하고 Window를 신호의 마지막 1/4 구간으로 옮겨 국소 FFT 피크를 확인하세요.");
}
function redraw(){
 if(!analysis)return;
 const a=analysis;
 frame=clamp(frame,0,a.frameCount-1);
 $("stft-frame").max=String(a.frameCount-1);
 $("stft-frame").value=String(frame);
 $("stft-frame-value").textContent=(frame+1)+" / "+a.frameCount+" · "+fmt(a.centers[frame],3)+" s";
 $("stft-prev").disabled=frame===0;$("stft-next").disabled=frame===a.frameCount-1;
 $("stft-start-value").textContent=a.f0+" Hz";$("stft-end-value").textContent=a.f1+" Hz";
 stats(a);
 drawTime(a,frame);
 drawSpectrum("stft-global-plot",a.globalFft,a.fs,a.N,Math.max(...a.globalFft));
 drawSpectrum("stft-local-plot",a.frames[frame],a.fs,a.M,Math.max(...a.frames[frame]),a.instantaneousFrequency(a.centers[frame]));
 drawMap(a,frame);
 updatePatternText();
 renderComparison();
 $("stft-local-help").textContent=tr(
  "Current window center "+fmt(a.centers[frame],3)+" s · Instantaneous frequency ≈ "+fmt(a.instantaneousFrequency(a.centers[frame]),1)+" Hz · measured local peak "+fmt(a.peaks[frame],1)+" Hz",
  "현재 창의 중심 "+fmt(a.centers[frame],3)+"초 · 순간주파수 ≈ "+fmt(a.instantaneousFrequency(a.centers[frame]),1)+" Hz · 측정된 피크 "+fmt(a.peaks[frame],1)+" Hz"
 );
 $("stft-map-note").textContent=tr(
  "Color shows STFT magnitude relative to the largest frame-bin (dB). White line: current analysis frame. Click the spectrogram to select time.",
  "색상은 전체 STFT의 최대 성분을 기준으로 한 상대 크기(dB)입니다. 흰 선은 현재 분석 구간이며, Spectrogram을 클릭해 시간을 선택할 수 있습니다."
 );
}
function compute(){
 updateRange();
 try{analysis=analyze(input())}catch(error){$("stft-map-note").textContent=String(error.message);return}
 frame=clamp(frame,0,analysis.frameCount-1);
 redraw();resetFeedback();
 global.SSMathCore?.queue?.();
}
function setFrame(next){
 frame=clamp(Math.round(next),0,analysis.frameCount-1);redraw();
 if(missionChecked)resetFeedback();
}
function updatePatternText(){
 const shape=$("stft-shape").value;
 const tex={"rising":"f(t)=f_0+\\frac{f_1-f_0}{T}t","falling":"f(t)=f_1+\\frac{f_0-f_1}{T}t","step":"f(t)=\\begin{cases}f_0,&0\\le t<T/2\\\\f_1,&T/2\\le t\\le T\\end{cases}"};
 const equation=document.querySelector("#stft-main [data-ss-math][data-ss-math-display='block']");
 if(equation&&equation.dataset.ssMath!==tex[shape]){
  equation.dataset.ssMath=tex[shape];
  global.SSMathCore?.queue?.();
 }
 const frequencies={
  rising:[["Start frequency f0","시작 주파수 f0"],["End frequency f1","종료 주파수 f1"]],
  falling:[["Final frequency f0","종료 주파수 f0"],["Initial frequency f1","시작 주파수 f1"]],
  step:[["First-half frequency f0","전반부 주파수 f0"],["Second-half frequency f1","후반부 주파수 f1"]]
 }[shape];
 $("stft-start-label").textContent=tr(...frequencies[0]);
 $("stft-end-label").textContent=tr(...frequencies[1]);
 $("stft-time-title").textContent=tr("1 · Observe the time signal","1 · 시간 신호 관찰");
 $("stft-time-help").textContent=shape==="step"?
  tr("The frequency changes abruptly at T/2, but the signal phase stays continuous. The shaded region shows the selected window.","T/2에서 주파수가 갑자기 바뀌지만 신호 위상은 연속입니다. 음영은 현재 분석 구간입니다."):
  shape==="falling"?
  tr("A falling chirp has increasingly wider oscillation spacing. The selected window is shaded.","하강 처프는 시간이 갈수록 진동 간격이 넓어집니다. 음영은 현재 분석 창입니다."):
  tr("A rising chirp has increasingly narrower oscillation spacing. The selected window is shaded.","상승 처프는 시간이 갈수록 진동 간격이 좁아집니다. 음영은 현재 분석 창입니다.");
}

function localization(){
 document.documentElement.lang=lang()==="ko"?"ko":"en";
 const items={
 "stft-title":["Chirp, STFT, and Spectrogram","처프·STFT·스펙트로그램"],
 "stft-intro":["Compare rising, falling, and step-frequency signals: the full FFT gives spectral content, while moving-window FFT and Spectrogram show when frequencies occur.","상승·하강·계단형 주파수 신호를 비교하세요. 전체 FFT는 주파수 성분을 보여주지만, 이동 Window FFT와 Spectrogram은 언제 발생했는지를 보여줍니다."],
 "stft-controls-title":["Change · Signal and analysis","Change · 신호와 분석 설정"],
 "stft-controls-help":["Start with Rising chirp. Move the analysis frame from the beginning to the end and compare its local FFT peak with the spectrogram ridge; then change window length.","‘상승 처프’로 시작하세요. 분석 구간을 처음부터 끝까지 이동하며 국소 FFT 피크와 스펙트로그램 능선을 비교한 뒤 창 길이를 조절하세요."],
 "stft-shape-label":["Frequency pattern","주파수 변화 유형"],
 "stft-contrast-title":["Compare · Time–Frequency Resolution","비교 · 시간–주파수 해상도"],
 "stft-contrast-help":["Two computed STFTs of the same signal, shown with one shared magnitude-dB color scale.","동일한 신호에 대해 계산한 두 STFT 결과를 공통 Magnitude dB 색상 척도로 비교합니다."],
 "stft-compare-label":["Compare experiment","비교 실험"],
 "stft-fs-label":["Sampling rate fs","샘플링 주파수 fs"],
 "stft-duration-label":["Signal duration T","신호 길이 T"],
 "stft-start-label":["Start frequency f0","시작 주파수 f0"],
 "stft-end-label":["End frequency f1","끝 주파수 f1"],
 "stft-window-label":["Window length L (samples)","창 길이 L (samples)"],
 "stft-overlap-label":["Overlap between frames","구간 간 Overlap"],
 "stft-window-type-label":["Analysis window","분석 창 함수"],
 "stft-fft-factor-label":["Display FFT length M","표시용 FFT 길이 M"],
 "stft-frame-label":["Move analysis frame","분석 Window 이동"],
 "stft-prev":["← Previous frame","← 이전 구간"],
 "stft-next":["Next frame →","다음 구간 →"],
 "stft-reset":["Reset experiment","실험 초기화"],
 "stft-time-title":["1 · Observe the Chirp signal","1 · Chirp 시간 신호 관찰"],
 "stft-time-help":["The shaded area is the current STFT analysis window. Narrowing the oscillations means a higher instantaneous frequency.","음영 영역은 현재 STFT 분석 창입니다. 파형의 진동 간격이 좁아질수록 순간주파수가 높아집니다."],
 "stft-global-title":["2 · Entire-record FFT","2 · 전체 구간 FFT"],
 "stft-global-help":["The full FFT identifies frequencies but cannot say when the chirp visited each one.","전체 FFT는 주파수 성분을 보여주지만 언제 나타났는지는 알려주지 않습니다."],
 "stft-local-title":["3 · FFT of the selected window","3 · 선택 구간의 FFT"],
 "stft-map-title":["4 · STFT Spectrogram","4 · STFT Spectrogram"],
 "stft-map-help":["Each vertical slice is an FFT of one window. Follow the bright ridge through time.","각 세로 단면은 하나의 Window FFT 결과입니다. 밝은 능선이 시간에 따라 어떻게 변하는지 확인하세요."],
 "stft-insight-title":["Explain · Connecting the four views","설명 · 네 그림의 관계"],
 "stft-eq1-label":["Instantaneous frequency model","순간주파수 모델"],
 "stft-eq2-label":["Short-time Fourier transform (M-point FFT)","단시간 푸리에 변환 (M점 FFT)"],
 "stft-eq3-label":["Time window, original frequency bin spacing, hop","창 시간 길이·원래 주파수 격자·이동 간격"],
 "stft-eq4-label":["Relative STFT magnitude (dB), not calibrated power","STFT 상대 크기(dB) · 교정된 전력 스펙트럼 아님"],
 "stft-insight-body":["The full FFT collapses time. STFT repeats FFT on short windows. Smaller L improves localization in time but broadens frequency features; a smaller hop displays more slices, not a longer observation. Zero padding changes the display grid, not the window duration.","전체 FFT는 시간 위치를 구분하지 못합니다. STFT는 짧은 창마다 FFT를 반복합니다. 짧은 L은 시간 위치를 잘 보여주지만 주파수 특징은 넓어집니다. Hop을 줄이면 시간축의 표시 간격만 촘촘해집니다. Zero Padding은 표시 격자를 바꾸지만 창의 시간 길이는 바꾸지 않습니다."],
 "stft-mission-title":["Check · Graph experiment mission","확인 · 그래프 실험 미션"],
 "stft-mission-prompt":["Choose a rising, falling, or step-frequency signal; move the window into the last quarter and compare the local FFT peak with the theoretical frequency.","상승·하강·계단형 주파수 신호를 선택하고 Window를 마지막 1/4 구간으로 옮겨 국소 FFT 피크와 이론 주파수를 비교하세요."],
 "stft-mission-check":["Check my experiment","실험 목표 확인"],
 };
 for(const [id,[en,ko]] of Object.entries(items)){const el=$(id);if(el)el.textContent=tr(en,ko,id.startsWith("stft-step")||id.endsWith("-link"))}
 for(const [id,entries] of Object.entries({
  "stft-shape":[["Rising chirp","상승 처프"],["Falling chirp","하강 처프"],["Sudden frequency step","계단형 주파수 변화"]],
  "stft-compare-kind":[["Short vs long window","짧은 창 vs 긴 창"],["0% vs 75% overlap","Overlap 0% vs 75%"],["M=L vs M=2L · Zero Padding","M=L vs M=2L · Zero Padding"]]
 })){
  [...$(id).options].forEach((opt,i)=>{opt.textContent=tr(...entries[i],true)});
 }
 updatePatternText();
 comparisonCacheKey="";

 if(analysis)redraw();
 if(!missionChecked)resetFeedback();
}
function mission(){
 if(!analysis)return;
 const a=analysis,t=a.centers[frame],theory=a.instantaneousFrequency(t),error=Math.abs(a.peaks[frame]-theory);
 const ok=t>=a.duration*.75&&error<=Math.max(a.binSpacing*2,8);
 const el=$("stft-mission-feedback");missionChecked=true;el.dataset.result=ok?"correct":"incorrect";
 el.textContent=ok?tr(
  "Goal achieved. Window center "+fmt(t,2)+" s · predicted "+fmt(theory,1)+" Hz · measured "+fmt(a.peaks[frame],1)+" Hz. Compare the broad full-record FFT with this localized peak.",
  "목표 달성! 중심 시간 "+fmt(t,2)+"초 · 이론 "+fmt(theory,1)+" Hz · 측정 "+fmt(a.peaks[frame],1)+" Hz. 전체 FFT와 국소 피크를 비교하세요."
 ):tr("Not yet. Move the window near the end, and compare its local FFT peak with the theoretical frequency.",
 "아직 목표에 도달하지 않았습니다. 마지막 구간을 선택하고 국소 FFT 피크와 이론 주파수를 비교하세요.");
}
function init(){
 modes?.bindSelect?.("#stft-language");
 const fields=["stft-shape","stft-fs","stft-duration","stft-start","stft-end","stft-window","stft-overlap","stft-window-type","stft-fft-factor"];
 for(const id of fields)$(id).addEventListener("input",()=>{frame=0;compute()});
 $("stft-frame").addEventListener("input",e=>setFrame(Number(e.target.value)));
 $("stft-prev").addEventListener("click",()=>setFrame(frame-1));
 $("stft-next").addEventListener("click",()=>setFrame(frame+1));
 $("stft-compare-kind").addEventListener("change",()=>{comparisonCacheKey="";renderComparison()});
 $("stft-reset").addEventListener("click",()=>{
  for(const [key,value]of Object.entries(original)){
   const id={f0:"stft-start",f1:"stft-end",L:"stft-window",window:"stft-window-type",padding:"stft-fft-factor",shape:"stft-shape"}[key]||"stft-"+key;
   $(id).value=String(value);
  }
  frame=0;compute();
 });
 $("stft-spectrogram").addEventListener("click",e=>{
  if(!analysis)return;
  const svg=e.currentTarget,p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
  const local=p.matrixTransform(svg.getScreenCTM().inverse());
  const ratio=clamp((local.x-57)/(900-57-16),0,1),time=ratio*analysis.duration;
  let best=0,min=Infinity;
  for(let i=0;i<analysis.centers.length;i++){
   const gap=Math.abs(analysis.centers[i]-time);if(gap<min){min=gap;best=i}
  }setFrame(best);
 });
 $("stft-mission-check").addEventListener("click",mission);
 modes?.subscribe?.(localization);
 compute();localization();
 global.SSMathCore?.renderNow?.();
}
global.SSChirpSTFT=Object.freeze({fft,fftMagnitudes,analyze,compareAnalyses,frequencyAt,signalPhase});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})(window);
