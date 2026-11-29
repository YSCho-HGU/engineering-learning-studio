/* Guided Lab pilot for Chapter 6, experiment 01 (DT frequency and 2pi periodicity).
   Presentation/controller only: existing plotting and derivation own the data. */
(function(){
"use strict";
const experiments=[
 {values:{mode:"frequency",fs:100,f:10,ns:24},
  en:{title:"Reference: CT and DT",ask:"What changes when time t becomes sample index n?",answer:"Samples occur at t=n/fs. The CT waveform is continuous; the DT graph contains only integer-index samples."},
  ko:{title:"기준 신호: CT와 DT",ask:"연속시간 t가 샘플 인덱스 n으로 바뀌면 무엇이 달라질까요?",answer:"샘플 시점은 t=n/fs입니다. CT 파형은 연속적이고, DT 그래프는 정수 인덱스의 샘플만 나타냅니다."},
  change:{en:"Start: f = 10 Hz, fs = 100 Hz",ko:"기준: f = 10 Hz, fs = 100 Hz"},
  look:{en:"Compare the 0–200 ms CT wave with the first 21 DT samples.",ko:"CT 0–200 ms 파형과 DT의 처음 21개 샘플을 비교하세요."}},
 {values:{mode:"frequency",fs:100,f:20,ns:24},
  en:{title:"Change the signal frequency",ask:"Does the CT signal oscillate faster? What changes in x[n]?",answer:"Doubling f at fixed fs doubles CT cycles per second and doubles F=f/fs in the sampled sequence."},
  ko:{title:"신호 주파수 f 변경",ask:"CT 파형이 더 빠르게 진동하나요? x[n]은 어떻게 변하나요?",answer:"fs를 고정하고 f를 두 배로 하면 CT 진동수와 디지털 주파수 F=f/fs가 모두 두 배가 됩니다."},
  change:{en:"Change f only: 10 → 20 Hz",ko:"f만 변경: 10 → 20 Hz"},
  look:{en:"Compare CT cycles and DT sample values with Step 1.",ko:"1단계와 CT 진동 횟수 및 DT 샘플값을 비교하세요."}},
 {values:{mode:"rate",fs:160,f:20,ns:24},
  en:{title:"Change the sampling rate",ask:"Why does x(t) stay the same while x[n] changes?",answer:"The physical CT signal still has f=20 Hz. More samples per second reduce Ts and F=f/fs, changing the DT sequence."},
  ko:{title:"샘플링 주파수 fs 변경",ask:"x(t)는 같은데 x[n]은 왜 달라질까요?",answer:"CT 신호는 여전히 f=20 Hz입니다. 샘플 간격 Ts가 줄어 샘플링 시점과 F=f/fs가 달라지기 때문입니다."},
  change:{en:"Keep f=20 Hz; change fs: 100 → 160 Hz",ko:"f=20 Hz 유지, fs: 100 → 160 Hz"},
  look:{en:"CT curve stays fixed; sample dots become denser.",ko:"CT 곡선은 그대로이고 샘플 점만 더 촘촘해집니다."}},
 {values:{mode:"alias",fs:100,f:40,ns:24},
  en:{title:"Discover aliasing",ask:"Why do analog 40 Hz and 60 Hz cosines share every sample?",answer:"At integer n, cos(2π(100−40)n/100)=cos(2π40n/100). DTFT also repeats every 2π."},
  ko:{title:"Aliasing 발견",ask:"40 Hz와 60 Hz의 코사인 신호는 왜 모든 샘플이 같을까요?",answer:"정수 n에서 cos(2π(100−40)n/100)=cos(2π40n/100)이며, DTFT도 2π 주기로 반복됩니다."},
  change:{en:"Compare 40 and 60 Hz at fs=100 Hz",ko:"fs=100 Hz에서 40 Hz와 60 Hz 비교"},
  look:{en:"Look for shared black dots, then repeated DTFT peaks.",ko:"검은 샘플 점의 일치와 DTFT 스펙트럼 반복을 찾으세요."}}
];
let index=0, mode="guided", revealed=false, listener=null;
function local(en,ko){const v=window.SSContentModel?.mode?.()||"mixed";return v==="en"?en:v==="ko"?ko:en+" / "+ko;}
function vals(){
 const native=(typeof state!=="undefined"&&state.periodic)||window.__dtftApp?.state?.periodic||{};
 const keys=["mode","fs","f","ns"];
 return Object.fromEntries(keys.map(k=>{
  const input=document.getElementById("ctrl_"+k);
  const raw=input?input.value:native[k];
  const value=k==="mode"?String(raw||"frequency"):Number(raw);
  return [k,value];
 }));
}
function matches(){
 const current=vals(),preset=experiments[index].values;
 return Object.keys(preset).every(k=>current[k]===preset[k]);
}
function apply(){
 const preset=experiments[index].values;
 if(typeof state!=="undefined"&&state.periodic){
  Object.assign(state.periodic,preset);
  // The native frequency foundation changes plot meanings when mode changes.
  // Rebuild controls and plots once so the experiment and guide stay synchronized.
  if(typeof renderModule==="function"){renderModule();return;}
 }
 for(const [key,value] of Object.entries(preset)){
  const input=document.getElementById("ctrl_"+key);
  if(input){input.value=String(value);input.dispatchEvent(new Event("input",{bubbles:true}));}
 }
 paint();
}
function paint(){
 const root=document.getElementById("ss6-guided-root");
 if(!root)return;
 const guided=mode==="guided",d=experiments[index],v=vals(),correct=matches();
 const copy=field=>local(d.en[field],d.ko[field]);
 const info=field=>local(d[field].en,d[field].ko);
 const check=document.getElementById("ss6-guided-check");
 root.innerHTML='<div class="ss6-gl-head"><strong>'+local("Guided Lab","따라 하기")+'</strong><div class="ss6-gl-modes" role="group" aria-label="Learning mode"><button type="button" data-gl-mode="guided" aria-pressed="'+guided+'">'+local("Guided","가이드")+'</button><button type="button" data-gl-mode="free" aria-pressed="'+(!guided)+'">'+local("Explore","자유 실험")+'</button></div></div>'+
 (guided?'<div class="ss6-gl-body"><div class="ss6-gl-progress" aria-label="'+local("Experiment steps","실습 단계")+'">'+experiments.map((_,i)=>'<button type="button" data-gl-step="'+i+'" aria-current="'+(i===index?"step":"false")+'" aria-label="'+local("Experiment ","실험 ")+(i+1)+'">'+(i+1)+'</button>').join("")+'</div><span class="ss6-gl-count">'+local("EXPERIMENT ","실험 ")+(index+1)+' / 4</span><h3>'+copy("title")+'</h3><p class="ss6-gl-change"><strong>'+local("Change","변경")+'</strong> · '+info("change")+'</p></div>':
 '<p class="ss6-gl-free">'+local("Use the sliders below and compare both graphs.","아래 슬라이더로 자유롭게 실험하고 두 그래프를 비교하세요.")+'</p>');
 if(check)check.innerHTML=guided?
 '<p class="ss6-gl-info"><span class="'+(correct?"ss6-gl-match":"ss6-gl-mismatch")+'">'+(correct?local("Ready","준비 완료"):local("Apply the step settings","단계 조건 적용 필요"))+'</span></p>'+
 '<p class="ss6-gl-target"><strong>'+local("Observe","관찰")+'</strong> · '+info("look")+'</p>'+
 '<p class="ss6-gl-question"><strong>'+local("Think","생각하기")+'</strong> · '+copy("ask")+'</p>'+
 (revealed?'<p class="ss6-gl-answer" role="status"><strong>'+local("Explanation","해설")+'</strong> · '+copy("answer")+'</p>':'')+
 '<div class="ss6-gl-actions"><button type="button" data-gl-apply>'+local("Apply settings","조건 적용")+'</button><button type="button" data-gl-reveal aria-expanded="'+revealed+'">'+(revealed?local("Hide answer","해설 닫기"):local("Check answer","해설 보기"))+'</button><button type="button" data-gl-prev '+(index===0?"disabled":"")+'>'+local("Previous","이전")+'</button><button type="button" data-gl-next>'+(index===3?local("Restart","처음부터"):local("Next","다음"))+'</button></div>':'';
 document.querySelectorAll("#wrap_fs,#wrap_f,#wrap_ns").forEach(el=>el.classList.remove("ss6-gl-focus","ss6-gl-target-control"));
 document.querySelectorAll("#plot0,#plot1").forEach(el=>el.classList.toggle("ss6-gl-focus",guided));
 const keys=[["f","fs"],["f"],["fs"],["f","fs","ns"]][index];
 if(guided)keys.forEach(k=>document.getElementById("wrap_"+k)?.classList.add("ss6-gl-target-control"));
 document.querySelector(".ss6-guided-embedded")?.classList.toggle("ss6-guided-free",!guided);
 window.SS6GuidedLab?.refreshPlots?.();
 requestAnimationFrame(()=>{if(document.getElementById("ss6-guided-root"))annotate(vals());});
}
/* SVG focus overlay: independent of Canvas repaints and intrinsic dimensions.
   Geometry uses the same native plot margins and sampled values, then anchors to
   the actual canvas rectangle. Absolute SVG layers never enter normal layout. */
function annotate(values){
 const canvases=[document.getElementById("plot0"),document.getElementById("plot1")];
 if(canvases.some(c=>!c))return;
 const guided=mode==="guided",N=Number(values.ns),fs=Number(values.fs),f=Number(values.f);
 if(![N,fs,f].every(Number.isFinite)||N<2||fs<=0)return;
 const notes=[
  [["Matching sampled values","같은 샘플 점"],["Finite-record DTFT","유한 길이 DTFT"]],
  [["Between-sample curves","샘플 사이 파형"],["Spectrum is 2π-periodic","2π 주기 스펙트럼"]],
  [["N visible samples","관측 샘플 N개"],["Finite-record spectrum","유한 길이 스펙트럼"]],
  [["Equally spaced samples","일정한 샘플 간격"],["2π repetition","2π 반복"]]
 ];
 const NS="http://www.w3.org/2000/svg";
 const make=(tag,attrs,parent)=>{
  const e=document.createElementNS(NS,tag);
  Object.entries(attrs).forEach(([key,value])=>e.setAttribute(key,String(value)));
  parent.appendChild(e);return e;
 };
 for(const [plot,canvas] of canvases.entries()){
  const fig=canvas.closest(".figure");
  if(!fig)continue;
  fig.querySelector(".ss6-gl-svg-overlay")?.remove();
  const old=fig.querySelector(".ss6-gl-visual-note");
  if(!guided){old?.remove();continue;}
  let note=old;
  if(!note){note=document.createElement("p");note.className="ss6-gl-visual-note";note.setAttribute("role","note");(fig.querySelector(".legend")||canvas).insertAdjacentElement("afterend",note);}
  note.textContent=local("Focus: "+notes[index][plot][0],"관찰 지점: "+notes[index][plot][1]);
  const cr=canvas.getBoundingClientRect(),fr=fig.getBoundingClientRect(),w=cr.width,h=cr.height;
  if(w<200||h<150)continue;
  const svg=make("svg",{class:"ss6-gl-svg-overlay",viewBox:"0 0 "+w+" "+h,"aria-hidden":"true"},fig);
  svg.style.left=(cr.left-fr.left)+"px";
  svg.style.top=(cr.top-fr.top)+"px";
  svg.style.width=w+"px";
  svg.style.height=h+"px";
  // Account for the figure border and browser-specific positioned-child offsets.
  // This calibrates the SVG origin against the *actual* canvas box.
  const overlayRect=svg.getBoundingClientRect();
  svg.style.left=(cr.left-fr.left+cr.left-overlayRect.left)+"px";
  svg.style.top=(cr.top-fr.top+cr.top-overlayRect.top)+"px";
  const margin={l:77,r:19,t:25,b:56},W=w-96,H=h-81;
  const X=(v,min,max)=>margin.l+(v-min)/(max-min)*W;
  const Y=(v,min,max)=>margin.t+(max-v)/(max-min)*H;
  const ring=(x,y,r=10)=>{
   if(!Number.isFinite(x)||!Number.isFinite(y))return;
   make("circle",{cx:x,cy:y,r,fill:"none",stroke:"rgba(16,25,30,.95)","stroke-width":6},svg);
   make("circle",{cx:x,cy:y,r,fill:"none",stroke:"#ffcb59","stroke-width":3},svg);
  };
  const sample=n=>Math.cos(2*Math.PI*f*n/fs);
  if(plot===0){
   const dot=n=>ring(X(n,0,N-1),Y(sample(n),-1.15,1.15),10);
   if(index===0)[2,5,8].filter(n=>n<N).forEach(dot);
   if(index===1){
    const x0=X(.18,0,N-1),x1=X(.82,0,N-1);
    make("rect",{x:x0,y:margin.t,width:Math.max(2,x1-x0),height:H,fill:"rgba(250,186,64,.12)",stroke:"#dfa329","stroke-width":2,"stroke-dasharray":"5 4"},svg);
    [1,2,3].filter(n=>n<N).forEach(dot);
   }
   if(index===2){
    const x0=X(0,0,N-1),x1=X(N-1,0,N-1),y=margin.t+7;
    make("line",{x1:x0,y1:y,x2:x1,y2:y,stroke:"#ffcb59","stroke-width":3},svg);
    for(const x of [x0,x1])make("line",{x1:x,y1:y-7,x2:x,y2:y+7,stroke:"#ffcb59","stroke-width":3},svg);
    [0,Math.floor((N-1)/2),N-1].forEach(dot);
   }
   if(index===3)[0,2,4].filter(n=>n<N).forEach(dot);
  }else if(index===2||index===3){
   const magnitude=q=>{
    let re=0,im=0;
    for(let n=0;n<N;n++){const v=sample(n),theta=Math.PI*q*n;re+=v*Math.cos(theta);im-=v*Math.sin(theta);}
    return Math.hypot(re,im)/N;
   };
   const targets=index===2?[-2*f/fs,2*f/fs]:[-1.5,.5];
   targets.forEach(q=>ring(X(q,-2,2),Y(magnitude(q),0,1.08),11));
  }
 }
}

function mount(){
 const root=document.getElementById("ss6-guided-root");
 if(!root)return;
 if(listener)document.removeEventListener("input",listener);
 listener=(e)=>{if(e.target?.matches?.("#ctrl_fs,#ctrl_f,#ctrl_ns")&&document.getElementById("ss6-guided-root"))paint();};
 document.addEventListener("input",listener);
 // chapter6's first render runs before this external module is available.
 // Hook its existing redraw function and request the initial focus overlay.
 if(typeof requestUpdate==="function")window.SS6GuidedLab.refreshPlots=requestUpdate;
 paint();
 // The initial native render can complete before the Guided Lab script loads.
 // Schedule one visual annotation after the native requestAnimationFrame redraw.
 requestAnimationFrame(()=>{if(document.getElementById("ss6-guided-root"))annotate(vals());});
}
document.addEventListener("click",e=>{
 const b=e.target.closest?.("#ss6-guided-root button,#ss6-guided-check button");if(!b)return;
 if(b.hasAttribute("data-gl-mode")){mode=b.dataset.glMode;revealed=false;paint();}
 else if(b.hasAttribute("data-gl-step")){index=Number(b.dataset.glStep);revealed=false;apply();}
 else if(b.hasAttribute("data-gl-apply"))apply();
 else if(b.hasAttribute("data-gl-reveal")){revealed=!revealed;paint();}
 else if(b.hasAttribute("data-gl-prev")){index=Math.max(0,index-1);revealed=false;apply();}
 else if(b.hasAttribute("data-gl-next")){index=(index+1)%experiments.length;revealed=false;apply();}
});
document.addEventListener("els-language-change",()=>{if(document.getElementById("ss6-guided-root"))paint();});
window.SS6GuidedLab={mount,annotate,inspect:()=>({mode,index,values:vals(),matches:matches()})};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();
