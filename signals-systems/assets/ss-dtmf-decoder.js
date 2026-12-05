(function(W){
"use strict";
// FFT 04 has its own connected investigation; do not mount the duplicate generic bridge.
document.getElementById?.("dtmf-main")?.removeAttribute("data-fft-path-lesson");
const $=id=>document.getElementById(id),TAU=2*Math.PI,FS=8000,COUNT=3680;
const LOW=[697,770,852,941],HIGH=[1209,1336,1477],KEYS=["123","456","789","*0#"];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const tr=(a,b)=>W.ELSLanguage?.get?.()==="en"?a:W.ELSLanguage?.get?.()==="ko"?b:a+"\n"+b;
const plotLabel=(en,ko)=>W.ELSLanguage?.get?.()==="ko"?ko:en; // Keep axis labels compact in Mixed mode.
function revealOnSmallScreen(id){if(W.matchMedia?.("(max-width: 900px)").matches)$(id)?.scrollIntoView({behavior:"auto",block:"start"});}
function tones(key){for(let r=0;r<4;r++)for(let c=0;c<3;c++)if(KEYS[r][c]===key)return{low:LOW[r],high:HIGH[c],key};throw Error("Unsupported key")}
function synth(key){const p=tones(key);return Float64Array.from({length:COUNT},(_,n)=>Math.min(1,n/100,(COUNT-1-n)/100)*(.43*Math.sin(TAU*p.low*n/FS)+.4*Math.sin(TAU*p.high*n/FS)))}
function fft(re,im){
 const N=re.length;if(N&(N-1))throw Error("Invalid FFT length");
 for(let i=1,j=0;i<N;i++){let bit=N>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}
 for(let L=2;L<=N;L*=2)for(let s=0;s<N;s+=L)for(let j=0;j<L/2;j++){
  const q=-TAU*j/L,c=Math.cos(q),si=Math.sin(q),a=s+j,b=a+L/2;
  const vr=c*re[b]-si*im[b],vi=c*im[b]+si*re[b];
  re[b]=re[a]-vr;im[b]=im[a]-vi;re[a]+=vr;im[a]+=vi;
 }
}
function analyze(samples,{N=2048,window="hann",offset=.4}={}){
 N=Number(N);if(![256,512,1024,2048].includes(N)||samples.length<N)throw Error("Invalid N");
 const start=Math.round(clamp(Number(offset),0,1)*(samples.length-N)),re=new Float64Array(N),im=new Float64Array(N);let gain=0;
 for(let n=0;n<N;n++){const w=window==="hann"?.5-.5*Math.cos(TAU*n/(N-1)):window==="rect"?1:null;if(w===null)throw Error("Invalid window");re[n]=samples[start+n]*w;gain+=w}
 fft(re,im);
 const spectrum=Float64Array.from({length:N/2+1},(_,k)=>(k===0||k===N/2?1:2)*Math.hypot(re[k],im[k])/gain),delta=FS/N;
 function peak(lo,hi){
  let k=Math.ceil(lo/delta);
  for(let j=k+1;j<=Math.floor(hi/delta);j++)if(spectrum[j]>spectrum[k])k=j;
  const a=Math.log(Math.max(1e-12,spectrum[k-1])),b=Math.log(Math.max(1e-12,spectrum[k])),c=Math.log(Math.max(1e-12,spectrum[k+1])),d=a-2*b+c;
  return{bin:k,center:k*delta,frequency:(k+(Math.abs(d)>1e-12?clamp((a-c)/(2*d),-.5,.5):0))*delta};
 }
 const low=peak(650,1000),high=peak(1140,1550);
 const row=LOW.reduce((b,v,i)=>Math.abs(v-low.frequency)<Math.abs(LOW[b]-low.frequency)?i:b,0),col=HIGH.reduce((b,v,i)=>Math.abs(v-high.frequency)<Math.abs(HIGH[b]-high.frequency)?i:b,0);
 return{N,start,spectrum,delta,low,high,decoded:KEYS[row][col]};
}
let evidenceReady=false;
let prediction="";
let randomSeed=null,st={secret:[],index:0,guess:null,result:null,tries:0,correct:0,done:false,solved:false},audioContext=null;
const match=(W.location?.search||"").match(/[?&]seed=(\d+)/);if(match)randomSeed=Number(match[1])>>>0;
function randomKey(){let i;if(randomSeed!==null){randomSeed=(Math.imul(randomSeed,1664525)+1013904223)>>>0;i=randomSeed%12}else{const a=new Uint32Array(1);W.crypto.getRandomValues(a);i=a[0]%12}return KEYS.join("")[i]}
const current=()=>st.secret[st.index];
function axes(w,h,{xMax,yMin,yMax,xTitle,yTitle}){
 const l=59,t=15,W=w-73,H=h-52,parts=[];
 for(let i=0;i<=4;i++){
  const x=l+i*W/4,y=t+i*H/4;
  parts.push('<line class="ss-dtmf-grid" x1="'+x+'" x2="'+x+'" y1="'+t+'" y2="'+(t+H)+'"/>');
  parts.push('<line class="ss-dtmf-grid" x1="'+l+'" x2="'+(l+W)+'" y1="'+y+'" y2="'+y+'"/>');
  parts.push('<text class="ss-dtmf-tick" x="'+x+'" y="'+(h-16)+'" text-anchor="middle">'+(i*xMax/4).toFixed(xMax>=10?0:2)+'</text>');
  parts.push('<text class="ss-dtmf-tick" x="'+(l-7)+'" y="'+(y+4)+'" text-anchor="end">'+(yMax+(yMin-yMax)*i/4).toFixed(yMax<2?2:1)+'</text>');
 }
 parts.push('<path class="ss-dtmf-axis" fill="none" d="M'+l+' '+t+'V'+(t+H)+'H'+(l+W)+'"/>');
 parts.push('<text class="ss-dtmf-axis-title" x="'+(l+W/2)+'" y="'+(h-1)+'" text-anchor="middle">'+xTitle+'</text>');
 parts.push('<text class="ss-dtmf-axis-title" transform="rotate(-90 13 '+(t+H/2)+')" x="13" y="'+(t+H/2)+'" text-anchor="middle">'+yTitle+'</text>');
 return{l,t,W,H,html:parts.join("")};
}
function drawWave(){
 if(st.done)return;
 const data=synth(current()),N=Number($("dtmf-fft-n").value),start=Math.round((COUNT-N)*Number($("dtmf-start").value)/100),g=axes(850,200,{xMax:460,yMin:-1,yMax:1,xTitle:plotLabel("Time (ms)","시간 (ms)"),yTitle:"x[n]"});
 const X=n=>g.l+n/(COUNT-1)*g.W,Y=v=>g.t+(1-v)*g.H/2;
 const path=[];for(let n=0;n<COUNT;n+=2)path.push((n?"L":"M")+X(n).toFixed(2)+" "+Y(data[n]).toFixed(2));
 $("dtmf-wave").innerHTML=g.html+'<rect class="ss-dtmf-region" x="'+X(start)+'" y="'+g.t+'" width="'+(X(start+N)-X(start))+'" height="'+g.H+'"/><path class="ss-dtmf-trace" fill="none" d="'+path.join(" ")+'"/>';
 $("dtmf-start-value").textContent=(start/8).toFixed(1)+"–"+((start+N)/8).toFixed(1)+" ms";
}
function drawSpectrum(){
 const a=st.result,max=Math.max(...a.spectrum,1e-9),g=axes(850,290,{xMax:2000,yMin:0,yMax:max*1.12,xTitle:plotLabel("Frequency (Hz)","주파수 (Hz)"),yTitle:plotLabel("Amplitude","진폭")});
 const path=[];for(let k=0;k<=Math.floor(2000/a.delta);k++){const x=g.l+k*a.delta/2000*g.W,y=g.t+g.H*(1-a.spectrum[k]/(max*1.12));path.push((k?"L":"M")+x.toFixed(2)+" "+y.toFixed(2))}
 let out=g.html+'<path class="ss-dtmf-trace" fill="none" d="'+path.join(" ")+'"/>';
 for(const [p,name,offset] of [[a.low,plotLabel("Low","저주파"),18],[a.high,plotLabel("High","고주파"),34]]){
  const x=g.l+p.center/2000*g.W;
  out+='<line class="ss-dtmf-peakmark" x1="'+x+'" x2="'+x+'" y1="'+g.t+'" y2="'+(g.t+g.H)+'"/>';
  out+='<text class="ss-dtmf-peaktext" x="'+Math.min(760,x+5)+'" y="'+(g.t+offset)+'">'+name+' '+p.frequency.toFixed(1)+' Hz</text>';
 }
 $("dtmf-spectrum").innerHTML=out;$("dtmf-spectrum").removeAttribute("hidden");$("dtmf-spectrum-placeholder").hidden=true;
 $("dtmf-peaks").hidden=false;
 $("dtmf-peaks").innerHTML=[[plotLabel("Low-frequency peak","저주파 피크"),a.low],[plotLabel("High-frequency peak","고주파 피크"),a.high]].map(([n,p])=>'<div class="ss-dtmf-peak"><small>'+n+'</small><strong>'+p.frequency.toFixed(1)+' Hz</strong><small>k='+p.bin+' · bin '+p.center.toFixed(1)+' Hz</small></div>').join("");
 $("dtmf-bin-note").textContent=tr("FFT bin spacing "+a.delta.toFixed(2)+" Hz · sub-bin peak interpolation","FFT Bin 간격 "+a.delta.toFixed(2)+" Hz · 피크 Bin 사이 보간");
}
function drawBinPlot(svg,a){
 const width=360,height=154,left=36,right=11,top=12,bottom=28;
 const w=width-left-right,h=height-top-bottom,df=a.delta;
 const max=Math.max(1e-8,...a.spectrum.slice(0,Math.floor(1800/df)+1));
 const plot=[];for(let k=0;k<=Math.floor(1800/df);k++){const x=left+(k*df/1800)*w,y=top+h*(1-a.spectrum[k]/max);plot.push((k?"L":"M")+x.toFixed(2)+" "+y.toFixed(2));}
 const ticks=[0,600,1200,1800].map(f=>'<text class="ss-dtmf-tick" x="'+(left+f/1800*w).toFixed(1)+'" y="'+(height-8)+'" text-anchor="middle">'+f+'</text>').join("");
 svg.innerHTML='<line class="ss-dtmf-axis" x1="'+left+'" y1="'+(top+h)+'" x2="'+(left+w)+'" y2="'+(top+h)+'"/><path class="ss-dtmf-trace" d="'+plot.join(" ")+'" fill="none"/>'+ticks+'<text class="ss-dtmf-axis-title" x="190" y="153" text-anchor="middle">Hz</text>';
}
function resetBinLab(){
 $("dtmf-bin-results").hidden=true;$("dtmf-bin-conclusion").hidden=true;$("dtmf-bin-feedback").textContent="";$("dtmf-bin-reason-feedback").textContent="";
 $("dtmf-bin-predict").value="";$("dtmf-bin-reason").value="";$("dtmf-bin-compare").disabled=true;
}
function compareBins(){
 if(!st.result)return;
 const choice=$("dtmf-bin-predict").value,feedback=$("dtmf-bin-feedback");
 if(!choice){feedback.dataset.result="retry";feedback.textContent=tr("Predict first: what happens to the bin spacing when N increases?","먼저 예측하세요. N이 커질 때 Bin 간격은 어떻게 될까요?");return}
 const samples=synth(current()),results=[256,2048].map(N=>analyze(samples,{N,window:"hann",offset:.4}));
 for(let i=0;i<2;i++){const n=[256,2048][i],a=results[i];
  $("dtmf-bin-value-"+n).textContent="Δf = "+a.delta.toFixed(3)+" Hz";
  $("dtmf-bin-note-"+n).textContent=tr(n===256?"Shorter observation · wider bin spacing":"Longer observation · narrower bin spacing",n===256?"짧은 관측 구간 · 넓은 Bin 간격":"긴 관측 구간 · 좁은 Bin 간격");
  drawBinPlot($("dtmf-bin-plot-"+n),a);
 }
 $("dtmf-bin-results").hidden=false;$("dtmf-bin-conclusion").hidden=false;
 const yes=choice==="smaller";feedback.dataset.result=yes?"correct":"retry";
 feedback.textContent=tr((yes?"Your prediction matches. ":"Compare the two measured values. ")+"At fs = 8000 Hz: 31.25 Hz → 3.90625 Hz (8× narrower). Same sound and sampling rate.",(yes?"예측이 맞았습니다. ":"두 측정값을 비교하세요. ")+"fs=8000 Hz에서 31.25 Hz → 3.90625 Hz로 Bin 간격이 8배 좁아집니다. 소리와 샘플링 주파수는 동일합니다.");
}
function checkBinReason(){
 const value=$("dtmf-bin-reason").value,f=$("dtmf-bin-reason-feedback"),ok=value==="spacing";
 f.dataset.result=ok?"correct":"retry";
 f.textContent=!value?tr("Choose an explanation.","설명을 먼저 선택하세요."):ok?
  tr("Correct: Δf = fs/N, so larger N gives denser frequency bins. This does not automatically guarantee identification of arbitrarily close tones; observation time, window and leakage also matter.","맞습니다. Δf=fs/N이므로 N이 커질수록 주파수 Bin 간격이 좁아집니다. 다만 가까운 두 성분의 실제 구분 가능 여부는 관측 시간, Window, Leakage에도 영향을 받습니다."):
  tr("Try again. Did we change fs or the original sound? Compare fs/N for each result.","다시 생각해 보세요. fs나 원래 소리를 변경했나요? 두 경우의 fs/N을 비교해 보세요.");
}
function drawMap(){
 const holder=$("dtmf-frequency-map");holder.replaceChildren();
 const cells=[[plotLabel("Row / Col","행 / 열"),true],...HIGH.map(x=>[String(x),true])];
 for(let r=0;r<4;r++){cells.push([String(LOW[r]),true]);for(let c=0;c<3;c++)cells.push([KEYS[r][c],false])}
 for(const [v,head] of cells){const el=document.createElement("div");el.className="ss-dtmf-map-cell"+(head?" ss-dtmf-map-head":"")+(v===st.guess?" ss-dtmf-map-chosen":"")+(evidenceReady&&(v===$("dtmf-evidence-low").value||v===$("dtmf-evidence-high").value)?" ss-dtmf-map-evidence":"");el.textContent=v;holder.append(el)}
}
function keypad(){
 const el=$("dtmf-keypad");el.replaceChildren();
 for(const v of KEYS.join("")){
  const b=document.createElement("button");b.type="button";b.textContent=v;b.dataset.digit=v;b.disabled=st.done||st.solved||!evidenceReady;b.setAttribute("aria-pressed",String(st.guess===v));
  b.addEventListener("click",()=>{if(st.solved)return;st.guess=v;$("dtmf-current-guess").textContent=v;$("dtmf-check").disabled=!st.result;keypad();drawMap()});el.append(b);
 }
}
function progress(){
 $("dtmf-challenge-index").textContent=Math.min(st.index+1,st.secret.length)+" / "+st.secret.length;
 $("dtmf-progress").textContent=tr("Correct "+st.correct+" / "+st.secret.length+" · Attempts "+st.tries,"정답 "+st.correct+" / "+st.secret.length+" · 시도 "+st.tries);
}
function resetEvidence(){
 evidenceReady=false;
 $("dtmf-evidence-low").value="";$("dtmf-evidence-high").value="";
 $("dtmf-evidence-check").disabled=true;
 const feedback=$("dtmf-evidence-feedback");
 feedback.textContent="";delete feedback.dataset.result;
}
function invalidateEvidence(){if(!evidenceReady)return;evidenceReady=false;st.guess=null;$("dtmf-current-guess").textContent="—";$("dtmf-check").disabled=true;const f=$("dtmf-evidence-feedback");f.textContent=tr("Evidence changed. Verify the new pair before decoding.","근거가 변경되었습니다. 해독하기 전에 주파수 쌍을 다시 검증하세요.");f.dataset.result="retry";keypad();drawMap();}
function validateEvidence(){
 const feedback=$("dtmf-evidence-feedback");
 if(!st.result){
  feedback.textContent=tr("Run the FFT first to obtain two peaks.","먼저 FFT를 실행하여 두 피크를 찾으세요.");
  feedback.dataset.result="retry";return;
 }
 const low=Number($("dtmf-evidence-low").value),high=Number($("dtmf-evidence-high").value);
 if(!low||!high){
  feedback.textContent=tr("Select one row and one column from the spectrum.","스펙트럼에서 행과 열을 하나씩 선택하세요.");
  feedback.dataset.result="retry";return;
 }
 const nearest=(values,f)=>values.reduce((best,v)=>Math.abs(v-f)<Math.abs(best-f)?v:best,values[0]);
 evidenceReady=low===nearest(LOW,st.result.low.frequency)&&high===nearest(HIGH,st.result.high.frequency);
 feedback.dataset.result=evidenceReady?"correct":"retry";
 feedback.textContent=evidenceReady?tr("Both peaks match their frequency groups. Their intersection identifies exactly one key.","두 피크가 각 주파수 그룹과 일치합니다. 행·열 교차점에서 하나의 키를 찾을 수 있습니다."):
  tr("The peak pair does not match. Read both spectral frequencies and try again.","주파수 쌍이 일치하지 않습니다. 두 피크의 수치를 다시 읽고 선택하세요.");
 if(!evidenceReady){st.guess=null;$("dtmf-current-guess").textContent="—";}
 $("dtmf-check").disabled=!(evidenceReady&&st.guess);
 keypad();drawMap();
}
function restoreSettings(){
 W.SSFFTProgress?.invalidate("04");
 $("dtmf-fft-n").value="2048";$("dtmf-window").value="hann";$("dtmf-start").value="40";
 resetView();
 $("dtmf-audio-status").textContent=tr("Default FFT settings restored. Analyze the current mystery again.","FFT 기본 설정을 복원했습니다. 현재 비밀 소리를 다시 분석하세요.");
}
function validatePrediction(){
 prediction=$("dtmf-prediction").value;
 const result=$("dtmf-prediction-feedback");
 if(!prediction){result.textContent=tr("Make a prediction before checking.","먼저 예측을 선택하세요.");result.dataset.result="retry";return}
 const correct=prediction==="two";
 W.SSFFTProgress?.publish({lesson:"04",level:"exploring",evidence:{prediction:true}});
 result.dataset.result=correct?"correct":"retry";
 result.textContent=correct?
  tr("Good prediction. A DTMF key combines one low and one high tone. Check whether the FFT reveals both.","좋은 예측입니다. DTMF 버튼은 저주파와 고주파 음을 하나씩 합성합니다. FFT에서 두 성분을 찾아보세요."):
  tr("Try again: a telephone key must identify one row AND one column.","다시 생각해 보세요. 전화기 버튼을 알아내려면 행과 열을 모두 결정해야 합니다.");
}
function resetView(){
 $("dtmf-explain-panel").hidden=true;$("dtmf-bin-lab").hidden=true;
 resetBinLab();
 $("dtmf-reflection").hidden=true;$("dtmf-reflection-answer").value="";$("dtmf-reflection-feedback").textContent="";$("dtmf-next").disabled=true;
 st.result=null;st.guess=null;st.solved=false;evidenceReady=false;resetEvidence();
 $("dtmf-current-guess").textContent="—";$("dtmf-check").disabled=true;$("dtmf-fft").disabled=false;$("dtmf-play").disabled=false;$("dtmf-next").hidden=true;
 $("dtmf-spectrum").setAttribute("hidden","");$("dtmf-spectrum").replaceChildren();$("dtmf-peaks").hidden=true;$("dtmf-peaks").replaceChildren();$("dtmf-spectrum-placeholder").hidden=false;
 $("dtmf-spectrum-placeholder").textContent=tr("FFT hidden · Listen and run FFT.","FFT 숨김 · 소리를 듣고 FFT를 실행하세요.");
 $("dtmf-bin-note").textContent="";$("dtmf-feedback").textContent="";delete $("dtmf-feedback").dataset.result;
 keypad();drawMap();drawWave();progress();
}
function newMystery(){
 st={secret:Array.from({length:$("dtmf-mode").value==="sequence"?3:1},randomKey),index:0,guess:null,result:null,tries:0,correct:0,done:false};resetView();
}
function check(){
 if(!st.guess||st.done||st.solved||!st.result||!evidenceReady)return;st.tries++;
 if(st.guess===current()){
  st.correct++;st.solved=true;const p=tones(current());
  $("dtmf-feedback").textContent=tr("Correct! "+p.low+" Hz + "+p.high+" Hz → "+current(),"정답! "+p.low+"Hz + "+p.high+"Hz → "+current());
  $("dtmf-feedback").dataset.result="correct";$("dtmf-explain-panel").hidden=false;$("dtmf-bin-lab").hidden=false;$("dtmf-reflection").hidden=false;$("dtmf-check").disabled=true;$("dtmf-next").hidden=false;$("dtmf-next").disabled=true;keypad();revealOnSmallScreen("dtmf-explain-panel");
  $("dtmf-next").textContent=st.index+1===st.secret.length?tr("Finish Challenge","도전 결과 확인"):tr("Next Mystery","다음 비밀 숫자");
 }else{
  $("dtmf-feedback").textContent=tr("Try again: compare both FFT peaks with the table.","다시 시도하세요. 두 FFT 피크와 주파수 표를 비교해 보세요.");
  $("dtmf-feedback").dataset.result="wrong";
 }
 progress();
}
function checkReflection(){const v=$("dtmf-reflection-answer").value,el=$("dtmf-reflection-feedback");const ok=v==="peaks";el.dataset.result=ok?"correct":"retry";$("dtmf-next").disabled=!ok;el.textContent=!v?tr("Choose an explanation first.","먼저 설명을 선택하세요."):ok?tr("Exactly. The FFT separates the two frequency components, allowing a row-column match. You can continue.","맞습니다. FFT가 두 주파수 성분을 분리하므로 행과 열을 대응시킬 수 있습니다. 이제 다음 단계로 진행하세요."):tr("Look again at the two peaks and the DTMF frequency table. What identifies the row and column?","두 피크와 DTMF 주파수 표를 다시 보세요. 행과 열을 구별하는 정보는 무엇인가요?");}
function next(){
 if(st.index+1<st.secret.length){st.index++;resetView();return}
 if(st.correct===st.secret.length)W.SSFFTProgress?.publish({lesson:"04",level:"transfer-confirmed",evidence:{prediction:true,nativeResult:true,reflection:true,transfer:true,measurement:{completedStages:st.correct}}});
 st.done=true;$("dtmf-next").hidden=true;$("dtmf-play").disabled=true;$("dtmf-fft").disabled=true;$("dtmf-check").disabled=true;
 $("dtmf-feedback").textContent=tr("Decoded "+st.correct+" / "+st.secret.length+" keys in "+st.tries+" attempts. Why does one FFT not recover the order of several tones?","비밀 숫자 "+st.correct+" / "+st.secret.length+"개를 "+st.tries+"번에 해독했습니다. 전체 소리 FFT 하나로 순서를 알 수 없는 이유는?");
 keypad();progress();
}
async function play(){
 if(st.done)return;
 try{
  const Audio=W.AudioContext||W.webkitAudioContext;if(!Audio)throw Error("Audio unavailable");
  if(!audioContext)audioContext=new Audio();if(audioContext.state==="suspended")await audioContext.resume();
  const samples=synth(current()),buf=audioContext.createBuffer(1,samples.length,FS);
  buf.getChannelData(0).set(Float32Array.from(samples));
  const src=audioContext.createBufferSource();src.buffer=buf;src.connect(audioContext.destination);src.start();
  $("dtmf-audio-status").textContent=tr("Playing mystery tone…","비밀 소리 재생 중…");
  src.onended=()=>{$("dtmf-audio-status").textContent=tr("Ready for FFT.","FFT 분석 준비 완료.")};
 }catch(e){$("dtmf-audio-status").textContent=String(e.message)}
}
function localize(){
 const labels={
 "dtmf-learning-title":["Explore · Predict → Analyze → Decode → Explain","탐구 · 예측 → 분석 → 해독 → 설명"],
 "dtmf-learning-guide":["Predict first. Use the FFT peaks to uncover the mystery key.","먼저 예측하고 FFT 피크를 근거로 비밀 숫자를 찾아보세요."],
 "dtmf-prediction-label":["Predict · How many tones are needed to identify a telephone key?","예측 · 전화기 버튼을 구별하려면 몇 개의 주파수 성분이 필요할까요?"],
 "dtmf-prediction-placeholder":["Choose your prediction","예측을 선택하세요"],
 "dtmf-prediction-one":["One tone","정현파 1개"],
 "dtmf-prediction-two":["Two tones (row + column)","정현파 2개(행 + 열)"],
 "dtmf-prediction-check":["Check prediction","예측 확인"],
 "dtmf-restore":["Restore FFT defaults","FFT 기본값 복원"],
 "dtmf-title":["DTMF Mystery Decoder · Find the Hidden Number","DTMF 비밀 숫자 해독 · 소리 속 숫자 찾기"],
 "dtmf-intro":["Listen to a mystery telephone key. Predict its frequency structure before inspecting the FFT, then use evidence to decode the key.","전화기 버튼의 비밀 소리를 들어 보세요. FFT를 보기 전에 주파수 구조를 예측한 뒤, 관찰 근거를 이용해 버튼을 해독하세요."],
 "dtmf-sound-action":["Action · Play the sound, then run FFT.","실습 · 소리를 듣고 FFT를 실행하세요."],
 "dtmf-spectrum-action":["Action · Read both peak frequencies (Hz). Choose the nearest row and column in the panel below.","실습 · 두 피크의 주파수(Hz)를 읽고 아래에서 가장 가까운 행과 열을 선택하세요."],
 "dtmf-decode-action":["Action · Verify the pair first, then select its intersection on the keypad.","실습 · 주파수 쌍을 먼저 검증하고 교차하는 키패드 버튼을 선택하세요."],
 "dtmf-reflection-question":["Explain · What makes the hidden digit identifiable?","설명 · 비밀 숫자를 알아낼 수 있었던 핵심 근거는 무엇인가요?"],
 "dtmf-reflection-placeholder":["Choose an explanation","설명을 선택하세요"],
 "dtmf-reflection-wave":["The time waveform directly reveals the digit","시간 파형만 보면 숫자를 바로 알 수 있다"],
 "dtmf-reflection-peaks":["Two FFT peaks identify the frequency row and column","두 FFT 피크가 주파수 행과 열을 알려준다"],
 "dtmf-reflection-loud":["The loudness alone determines the digit","소리의 크기만으로 숫자를 결정할 수 있다"],
 "dtmf-reflection-check":["Check explanation","설명 확인"],
 "dtmf-bin-title":["Optional extension · What changes when N grows?","선택 확장 · FFT 길이 N이 커지면?"],
 "dtmf-bin-guide":["Optional after decoding: compare N=256 and N=2048 for the same sound at fs=8000 Hz.","해독 후 선택 실습: 같은 소리와 fs=8000 Hz에서 N=256과 N=2048을 비교하세요."],
 "dtmf-bin-predict-label":["Predict · As N goes from 256 to 2048, the frequency bin spacing will…","예측 · N이 256에서 2048로 증가하면 주파수 Bin 간격은…"],
 "dtmf-bin-predict-empty":["Choose your prediction","예측 선택"],
 "dtmf-bin-predict-smaller":["Become narrower","좁아진다"],
 "dtmf-bin-predict-same":["Stay the same","변하지 않는다"],
 "dtmf-bin-predict-larger":["Become wider","넓어진다"],
 "dtmf-bin-compare":["Compare two FFTs","두 FFT 비교 실행"],
 "dtmf-bin-reason-label":["Explain · What did the comparison demonstrate?","설명 · 비교 결과가 보여주는 의미는 무엇인가요?"],
 "dtmf-bin-reason-empty":["Choose an explanation","설명 선택"],
 "dtmf-bin-reason-spacing":["At fixed fs, larger N reduces fs/N","fs가 일정하면 N 증가로 fs/N이 작아진다"],
 "dtmf-bin-reason-fs":["The sampling rate increased eightfold","샘플링 주파수가 8배 증가했다"],
 "dtmf-bin-reason-truth":["A larger N always distinguishes any two nearby tones","N을 키우면 가까운 모든 성분을 반드시 구분한다"],
 "dtmf-bin-reason-check":["Check conclusion","결론 확인"],
 "dtmf-mystery-title":["1 · Mystery Sound","1 · 비밀 소리"],"dtmf-mystery-help":["Listen first. Can you guess the keypad digit without an FFT?","FFT 없이 소리를 먼저 들어 보세요. 어느 전화기 숫자일까요?"],
 "dtmf-mode-label":["Challenge","도전 유형"],"dtmf-challenge-label":["Mystery key","비밀 숫자"],
 "dtmf-play":["▶ Play Mystery Sound","▶ 비밀 소리 듣기"],"dtmf-new":["New Mystery","새 문제"],
 "dtmf-n-label":["FFT size N","FFT 길이 N"],"dtmf-window-label":["Analysis Window","분석 Window"],"dtmf-start-label":["Observation position","관측 구간 위치"],"dtmf-fft":["Run FFT · Reveal Spectrum","FFT 실행 · 스펙트럼 보기"],
 "dtmf-sampling-note":["Sampling frequency fs = 8,000 Hz. Compare Δf = fs/N by changing N.","샘플링 주파수 fs = 8,000Hz. N을 바꿔 Δf = fs/N을 비교하세요."],
 "dtmf-options-summary":["Optional · Change FFT resolution","선택 · FFT 분해능 조절"],
 "dtmf-evidence-title":["3 · Verify two frequency groups","3 · 두 주파수 그룹을 근거로 검증"],
 "dtmf-evidence-help":["Read the two spectral peaks, then choose their nearest standard DTMF frequencies before using the keypad.","FFT 피크 두 개를 읽고 각 피크와 가장 가까운 표준 DTMF 주파수를 선택한 후 키패드로 해독하세요."],
 "dtmf-evidence-low-label":["Low-frequency row","저주파 행"],
 "dtmf-evidence-high-label":["High-frequency column","고주파 열"],
 "dtmf-evidence-check":["Verify peak pair","주파수 쌍 검증"],
 "dtmf-wave-title":["Time waveform · What is hidden?","시간 파형 · 무엇이 숨어 있나요?"],"dtmf-wave-help":["The shaded samples are used for FFT.","음영으로 표시된 표본 구간만 FFT에 사용됩니다."],
 "dtmf-spectrum-title":["2 · FFT Spectrum","2 · FFT 스펙트럼"],"dtmf-spectrum-help":["Find a peak in each frequency group.","두 주파수 그룹에서 피크를 하나씩 찾으세요."],
 "dtmf-decode-title":["4 · Decode the Key from the Two Peaks","4 · 두 주파수로 숫자 해독"],"dtmf-decode-help":["Use the table to locate the hidden key.","주파수 표에서 비밀 숫자를 찾으세요."],
 "dtmf-guess-label":["Your answer","나의 답"],"dtmf-check":["Check Answer","정답 확인"],
 "dtmf-explain-title":["5 · Explain Why FFT Worked","5 · FFT로 해독한 원리 설명"],
 "dtmf-explain":["FFT reveals two frequency components that overlap in the waveform. Their intersection in the DTMF table identifies a key.","FFT는 시간 파형에 겹쳐 있던 두 주파수 성분을 보여줍니다. DTMF 표에서 두 주파수의 교차점이 버튼을 결정합니다."],
 "dtmf-challenge-conclusion":["Check your explanation to unlock the next mystery. The FFT-size comparison below is optional.","원리를 확인하면 다음 문제로 넘어갈 수 있습니다. 아래 FFT 길이 비교는 선택 실습입니다."],
 };
 for(const [id,[en,ko]] of Object.entries(labels))$(id).textContent=tr(en,ko);
 [...$("dtmf-mode").options].forEach((o,i)=>o.textContent=i===0?tr("One hidden key","비밀 숫자 1개"):tr("Three hidden keys","비밀 숫자 3개"));
 $("dtmf-evidence-low").options[0].textContent=tr("Select row","행 선택");
 $("dtmf-evidence-high").options[0].textContent=tr("Select column","열 선택");
 document.documentElement.lang=W.ELSLanguage?.get?.()==="ko"?"ko":"en";
 if(!$("dtmf-bin-results").hidden){
  $("dtmf-bin-note-256").textContent=tr("Shorter observation · wider bin spacing","짧은 관측 구간 · 넓은 Bin 간격");
  $("dtmf-bin-note-2048").textContent=tr("Longer observation · narrower bin spacing","긴 관측 구간 · 좁은 Bin 간격");
 }
 if(st.secret.length)progress();
}
function init(){
 W.ELSLanguage?.bindSelect?.("#dtmf-language");
 $("dtmf-prediction-check").addEventListener("click",validatePrediction);
 $("dtmf-reflection-check").addEventListener("click",checkReflection);
 $("dtmf-reflection-answer").addEventListener("change",()=>{$("dtmf-next").disabled=true;$("dtmf-reflection-feedback").textContent="";});
 $("dtmf-bin-compare").addEventListener("click",compareBins);
 $("dtmf-bin-predict").addEventListener("change",()=>{$("dtmf-bin-results").hidden=true;$("dtmf-bin-conclusion").hidden=true;$("dtmf-bin-feedback").textContent="";$("dtmf-bin-reason-feedback").textContent="";$("dtmf-bin-reason").value="";});
 $("dtmf-bin-reason-check").addEventListener("click",checkBinReason);
 for(const id of ["dtmf-evidence-low","dtmf-evidence-high"])$(id).addEventListener("change",invalidateEvidence);
 $("dtmf-restore").addEventListener("click",restoreSettings);
 $("dtmf-mode").addEventListener("change",()=>{W.SSFFTProgress?.invalidate("04");newMystery()});$("dtmf-new").addEventListener("click",()=>{W.SSFFTProgress?.invalidate("04");newMystery()});$("dtmf-play").addEventListener("click",play);
 $("dtmf-fft").addEventListener("click",()=>{st.result=analyze(synth(current()),{N:Number($("dtmf-fft-n").value),window:$("dtmf-window").value,offset:Number($("dtmf-start").value)/100});drawSpectrum();$("dtmf-bin-compare").disabled=false;resetEvidence();revealOnSmallScreen("dtmf-spectrum-panel");st.guess=null;$("dtmf-current-guess").textContent="—";drawMap();$("dtmf-evidence-check").disabled=false;$("dtmf-check").disabled=true;keypad();});
 for(const id of ["dtmf-fft-n","dtmf-window","dtmf-start"])$(id).addEventListener("input",()=>{
  W.SSFFTProgress?.invalidate("04");resetBinLab();drawWave();st.result=null;st.guess=null;$("dtmf-current-guess").textContent="—";resetEvidence();keypad();drawMap();
  $("dtmf-check").disabled=true;$("dtmf-spectrum").setAttribute("hidden","");$("dtmf-spectrum").replaceChildren();$("dtmf-peaks").hidden=true;$("dtmf-peaks").replaceChildren();$("dtmf-spectrum-placeholder").hidden=false;
  $("dtmf-spectrum-placeholder").textContent=tr("FFT settings changed · Run FFT again.","FFT 설정이 변경되었습니다 · FFT를 다시 실행하세요.");$("dtmf-bin-note").textContent="";
 });
 $("dtmf-evidence-check").addEventListener("click",validateEvidence);
 $("dtmf-check").addEventListener("click",check);$("dtmf-next").addEventListener("click",next);
 W.ELSLanguage?.subscribe?.(()=>{localize();drawMap();if(!st.done)drawWave();if(st.result&&!$("dtmf-spectrum").hidden)drawSpectrum();if(!st.result)$("dtmf-spectrum-placeholder").textContent=tr("FFT hidden · Listen and run FFT.","FFT 숨김 · 소리를 듣고 FFT를 실행하세요.");});newMystery();localize();W.SSMathCore?.renderNow?.();
}
W.SSDTMF=Object.freeze({tones,synth,fft,analyze,get state(){return{index:st.index,length:st.secret.length,correct:st.correct,attempts:st.tries,done:st.done}},get result(){return st.result}});
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})(window);