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
/* Nonintrusive SVG highlights. Coordinate domains follow the current native
   6.1 mode: CT 0..200 ms + DT n=0..20, or alias mode n=0..N-1 + DTFT. */
function annotate(values){
 const canvases=[document.getElementById("plot0"),document.getElementById("plot1")];
 if(canvases.some(c=>!c))return;
 const fs=Number(values.fs),f=Number(values.f),modeValue=String(values.mode||"frequency");
 const count=modeValue==="alias"?Number(values.ns):21;
 if(![fs,f,count].every(Number.isFinite)||fs<=0||count<2)return;
 const guided=mode==="guided",NS="http://www.w3.org/2000/svg";
 const labelModes=[
  [["CT sampling points","CT 샘플링 시점"],["First 21 DT samples","처음 21개 DT 샘플"]],
  [["CT oscillations","CT 진동"],["Digital oscillations","DT 진동"]],
  [["Denser sampling instants","조밀해진 샘플링 시점"],["Changed x[n]","변경된 x[n]"]],
  [["Identical analog samples","동일한 아날로그 샘플"],["DTFT 2π periodicity","DTFT 2π 주기성"]]
 ];
 const create=(tag,attrs,parent)=>{
  const el=document.createElementNS(NS,tag);
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));
  parent.appendChild(el);return el;
 };
 for(const [plot,canvas] of canvases.entries()){
  const figure=canvas.closest(".figure");if(!figure)continue;
  figure.querySelector(".ss6-gl-svg-overlay")?.remove();
  let caption=figure.querySelector(".ss6-gl-visual-note");
  if(!guided){caption?.remove();continue;}
  if(!caption){
   caption=document.createElement("p");caption.className="ss6-gl-visual-note";
   caption.setAttribute("role","note");
   (figure.querySelector(".legend")||canvas).insertAdjacentElement("afterend",caption);
  }
  caption.textContent=local("Focus: "+labelModes[index][plot][0],"관찰 지점: "+labelModes[index][plot][1]);
  const rect=canvas.getBoundingClientRect(),fr=figure.getBoundingClientRect(),w=rect.width,h=rect.height;
  if(w<200||h<150)continue;
  const svg=create("svg",{class:"ss6-gl-svg-overlay",viewBox:"0 0 "+w+" "+h,"aria-hidden":"true"},figure);
  svg.style.left=rect.left-fr.left+"px";svg.style.top=rect.top-fr.top+"px";
  svg.style.width=w+"px";svg.style.height=h+"px";
  const measured=svg.getBoundingClientRect();
  svg.style.left=rect.left-fr.left+rect.left-measured.left+"px";
  svg.style.top=rect.top-fr.top+rect.top-measured.top+"px";
  const l=77,t=25,W=w-96,H=h-81;
  if(W<=0||H<=0)continue;
  const x=(v,min,max)=>l+(v-min)/(max-min)*W;
  const y=v=>t+(1.15-v)/2.3*H;
  const ring=(px,py,r=9)=>{
   if(!Number.isFinite(px)||!Number.isFinite(py))return;
   create("circle",{cx:px,cy:py,r,fill:"none",stroke:"#151e25","stroke-width":5},svg);
   create("circle",{cx:px,cy:py,r,fill:"none",stroke:"#ffcb59","stroke-width":3},svg);
  };
  const sample=n=>Math.cos(2*Math.PI*f*n/fs);
  if(modeValue!=="alias"){
   if(plot===0){
    for(const n of [2,5,8]){
     if(n<=Math.floor(.2*fs))ring(x(1000*n/fs,0,200),y(sample(n)),8);
    }
   }else{
    for(const n of [2,5,8])ring(x(n,0,20),y(sample(n)),8);
   }
   continue;
  }
  if(plot===0){
   for(const n of [2,5,8].filter(n=>n<count))ring(x(n,0,count-1),y(sample(n)),9);
  }else{
   const magnitude=omegaPi=>{
    let re=0,im=0;
    for(let n=0;n<count;n++){
     const angle=Math.PI*omegaPi*n,value=sample(n);
     re+=value*Math.cos(angle);im-=value*Math.sin(angle);
    }
    return Math.hypot(re,im)/count;
   };
   for(const q of [-1.2,.8]){
    const v=magnitude(q);
    ring(x(q,-2,2),t+(1.08-v)/1.08*H,10);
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
