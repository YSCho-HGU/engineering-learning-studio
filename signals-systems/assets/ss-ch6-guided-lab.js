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
let index=0, mode="guided", revealed=false, expanded=false, listener=null;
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
 const keys=[["f"],["f"],["fs"],["f","ns"]][index];
 if(guided)keys.forEach(k=>document.getElementById("wrap_"+k)?.classList.add("ss6-gl-target-control"));
 const experiment=document.querySelector(".ss6-guided-embedded");
 experiment?.classList.toggle("ss6-guided-free",!guided);
 experiment?.classList.toggle("ss6-show-all-controls",guided&&expanded);
 const more=document.getElementById("ss6-control-more");
 if(more){
  const rest=Object.entries({f:"f",fs:"fs",ns:"N"}).filter(([k])=>!keys.includes(k)&&document.getElementById("ctrl_"+k));
  const short=rest.map(([k,label])=>label+" = "+v[k]+(k==="ns"?"":" Hz")).join(" · ");
  more.innerHTML=guided&&rest.length?
   '<span>'+local("Other settings","그 외 설정")+': '+short+'</span> <button type="button" data-gl-more aria-expanded="'+expanded+'">'+
   (expanded?local("Hide extra sliders","추가 변수 접기"):local("Show extra sliders","추가 변수 펼치기"))+'</button>':'';
 }
 window.SS6GuidedLab?.refreshPlots?.();
 requestAnimationFrame(()=>{if(document.getElementById("ss6-guided-root"))annotate(vals());});
}
/* Marker-only HTML overlay: never cover the underlying native Canvas with an
   SVG-sized surface. This preserves all waveforms, axes, grids and hover events. */
function annotate(values){
 const canvases=[document.getElementById("plot0"),document.getElementById("plot1")];
 if(canvases.some(c=>!c))return;
 const fs=Number(values.fs),f=Number(values.f),nativeMode=String(values.mode||"frequency");
 const N=nativeMode==="alias"?Number(values.ns):21;
 if(![fs,f,N].every(Number.isFinite)||fs<=0||N<2)return;
 const guided=mode==="guided";
 const captions=[
  [["Sampling instants","샘플링 시점"],["DT sample values","DT 샘플값"]],
  [["Faster CT oscillation","빠른 CT 진동"],["Digital oscillation","디지털 진동"]],
  [["New sampling instants","달라진 샘플링 시점"],["New x[n] values","달라진 x[n] 값"]],
  [["Shared sample values","공통 샘플값"],["2π DTFT repetition","DTFT 2π 반복"]]
 ];
 for(const [plot,canvas] of canvases.entries()){
  const figure=canvas.closest(".figure");if(!figure)continue;
  figure.querySelectorAll(".ss6-gl-focus-ring,.ss6-gl-svg-overlay").forEach(e=>e.remove());
  let caption=figure.querySelector(".ss6-gl-visual-note");
  if(!guided){caption?.remove();continue;}
  if(!caption){
   caption=document.createElement("p");caption.className="ss6-gl-visual-note";
   caption.setAttribute("role","note");
   (figure.querySelector(".legend")||canvas).insertAdjacentElement("afterend",caption);
  }
  caption.textContent=local("Focus: "+captions[index][plot][0],"관찰 지점: "+captions[index][plot][1]);
  const cr=canvas.getBoundingClientRect(),fr=figure.getBoundingClientRect();
  const w=cr.width,h=cr.height,W=w-96,H=h-81;
  if(W<=0||H<=0)continue;
  const x=(value,min,max)=>77+(value-min)/(max-min)*W;
  const y=value=>25+(1.15-value)/2.3*H;
  const addRing=(px,py)=>{
   if(!Number.isFinite(px)||!Number.isFinite(py))return;
   const mark=document.createElement("span");
   mark.className="ss6-gl-focus-ring";
   mark.setAttribute("aria-hidden","true");
   mark.style.left=(cr.left-fr.left+px)+"px";
   mark.style.top=(cr.top-fr.top+py)+"px";
   figure.appendChild(mark);
  };
  const sample=n=>Math.cos(2*Math.PI*f*n/fs);
  if(nativeMode!=="alias"){
   for(const n of [2,5,8]){
    if(plot===0&&n<=Math.floor(.2*fs))addRing(x(1000*n/fs,0,200),y(sample(n)));
    if(plot===1)addRing(x(n,0,20),y(sample(n)));
   }
  }else if(plot===0){
   for(const n of [2,5,8].filter(n=>n<N))addRing(x(n,0,N-1),y(sample(n)));
  }else{
   const mag=q=>{
    let re=0,im=0;
    for(let n=0;n<N;n++){
     const angle=Math.PI*q*n,v=sample(n);
     re+=v*Math.cos(angle);im-=v*Math.sin(angle);
    }
    return Math.hypot(re,im)/N;
   };
   for(const q of [-1.2,.8]){
    addRing(x(q,-2,2),25+(1.08-mag(q))/1.08*H);
   }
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
 const b=e.target.closest?.("#ss6-guided-root button,#ss6-guided-check button,#ss6-control-more button");if(!b)return;
 if(b.hasAttribute("data-gl-more")){expanded=!expanded;paint();}
 else if(b.hasAttribute("data-gl-mode")){mode=b.dataset.glMode;revealed=false;expanded=false;paint();}
 else if(b.hasAttribute("data-gl-step")){index=Number(b.dataset.glStep);revealed=false;expanded=false;apply();}
 else if(b.hasAttribute("data-gl-apply"))apply();
 else if(b.hasAttribute("data-gl-reveal")){revealed=!revealed;paint();}
 else if(b.hasAttribute("data-gl-prev")){index=Math.max(0,index-1);revealed=false;expanded=false;apply();}
 else if(b.hasAttribute("data-gl-next")){index=(index+1)%experiments.length;revealed=false;expanded=false;apply();}
});
document.addEventListener("els-language-change",()=>{if(document.getElementById("ss6-guided-root"))paint();});
window.SS6GuidedLab={mount,annotate,inspect:()=>({mode,index,values:vals(),matches:matches()})};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();
