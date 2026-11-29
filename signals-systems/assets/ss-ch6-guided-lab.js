/* Guided Lab pilot for Chapter 6, experiment 01 (DT frequency and 2pi periodicity).
   Presentation/controller only: existing plotting and derivation own the data. */
(function(){
"use strict";
const experiments=[
 {values:{fs:100,f:10,ns:24},
  en:{title:"Start with the reference signal",do:"Use f = 10 Hz, fs = 100 Hz, N = 24. Identify the solid analog curve, dashed analog curve, and black sample stems.",ask:"Do both analog curves cross the same black sample dots?",answer:"Yes. The dashed cosine is fs - f = 90 Hz. At every integer n, both give cos(2πfn/fs), even though their continuous curves differ."},
  ko:{title:"기준 신호부터 관찰하기",do:"f = 10 Hz, fs = 100 Hz, N = 24로 설정합니다. 실선·점선·검은색 샘플을 구분하세요.",ask:"서로 다른 두 연속 신호가 검은색 샘플 점을 모두 통과하나요?",answer:"그렇습니다. 점선은 fs - f = 90 Hz입니다. 연속 파형은 달라도 정수 n에서 두 코사인의 샘플은 동일합니다."},
  look:{en:"Watch the TOP graph: teal and dashed red curves differ between samples, but both pass through the black dots.",ko:"위쪽 그래프: 청록색 실선과 빨간 점선은 샘플 사이에서 다르지만 검은 점을 모두 통과하는지 보세요."},
  change:{en:"Reference: f 10 Hz, fs 100 Hz, N 24",ko:"기준: f 10 Hz, fs 100 Hz, N 24"}},
 {values:{fs:100,f:40,ns:24},
  en:{title:"Change only the analog tone",do:"Keep fs = 100 Hz and N = 24; change f from 10 to 40 Hz. Compare the shape BETWEEN sample points.",ask:"Why can 40 Hz and 60 Hz still produce the same sampled cosine?",answer:"cos(2π(100 - 40)n/100) = cos(2πn - 2π40n/100) = cos(2π40n/100) for integer n. This is cosine alias ambiguity."},
  ko:{title:"원 신호 주파수만 바꾸기",do:"fs = 100 Hz와 N = 24는 그대로 두고 f를 10에서 40 Hz로 바꿉니다. 샘플 점 사이의 파형을 비교하세요.",ask:"40 Hz와 60 Hz의 연속 신호가 같은 코사인 샘플을 만드는 이유는?",answer:"정수 n에서 cos(2π(100 - 40)n/100) = cos(2πn - 2π40n/100) = cos(2π40n/100)이기 때문입니다."},
  look:{en:"Watch the TOP graph after f changes from 10 to 40 Hz. Compare the continuous curves and the shared black dots.",ko:"위쪽 그래프: f가 10 → 40 Hz로 바뀐 뒤 연속 파형은 달라도 검은 샘플 점이 여전히 겹치는지 보세요."},
  change:{en:"Only f changes: 10 → 40 Hz",ko:"f만 변경: 10 → 40 Hz"}},
 {values:{fs:100,f:40,ns:12},
  en:{title:"Change only the visible sample count",do:"Hold f = 40 Hz and fs = 100 Hz, then decrease N to 12. Compare the top graph and the finite-record DTFT below.",ask:"Did the sampling interval change? What actually changed in the lower spectrum?",answer:"Ts = 1/fs stays 10 ms. Only the observed record length decreases; the finite-record DTFT changes shape and resolution, not its 2π periodicity."},
  ko:{title:"관측 샘플 수만 바꾸기",do:"f = 40 Hz, fs = 100 Hz를 유지하고 N을 12로 줄입니다. 위 그래프와 아래 유한 길이 DTFT를 비교하세요.",ask:"샘플 간격도 바뀌었나요? 아래 스펙트럼은 무엇 때문에 달라졌나요?",answer:"Ts = 1/fs = 10 ms로 동일합니다. 관측 길이 N이 감소하여 유한 길이 DTFT의 모양과 분해 특성이 바뀌지만 2π 주기성은 그대로입니다."},
  look:{en:"Compare BOTH graphs: the top shows fewer dots; the bottom spectrum changes shape. Look at Ts separately.",ko:"두 그래프 비교: 위쪽 샘플 점은 줄고 아래 스펙트럼 모양은 변합니다. Ts는 그대로인지 확인하세요."},
  change:{en:"Only N changes: 24 → 12",ko:"N만 변경: 24 → 12"}},
 {values:{fs:160,f:40,ns:24},
  en:{title:"Connect the evidence to digital frequency",do:"Set fs = 160 Hz, f = 40 Hz, N = 24. Read Ω/π in the metric and compare repeated parts of the bottom spectrum.",ask:"What is Ω, and why is the DTFT unchanged when Ω is replaced by Ω + 2π?",answer:"Ω = 2πf/fs = π/2 rad/sample. For integer n, exp(-j(Ω+2π)n) = exp(-jΩn), so every DTFT term—and the full DTFT—is 2π-periodic."},
  ko:{title:"관찰 결과를 디지털 주파수와 연결하기",do:"fs = 160 Hz, f = 40 Hz, N = 24로 설정합니다. Ω/π 지표와 아래 스펙트럼의 반복 구간을 비교하세요.",ask:"Ω는 얼마인가요? Ω를 Ω + 2π로 바꿔도 DTFT가 같은 이유는?",answer:"Ω = 2πf/fs = π/2 rad/sample입니다. n이 정수이므로 exp(-j(Ω+2π)n) = exp(-jΩn)이고 DTFT의 모든 항이 2π 주기로 반복됩니다."},
  look:{en:"Read Ω/π = 0.5 in the metric, then find the same spectral pattern one full 2π interval apart in the BOTTOM graph.",ko:"지표에서 Ω/π = 0.5를 확인하고, 아래 그래프에서 2π 간격으로 반복되는 스펙트럼을 찾으세요."},
  change:{en:"fs: 100 → 160 Hz; f 40 Hz, N 24",ko:"fs: 100 → 160 Hz, f 40 Hz 및 N 24"}}
];
let index=0, mode="guided", revealed=false, listener=null;
function local(en,ko){const v=window.SSContentModel?.mode?.()||"mixed";return v==="en"?en:v==="ko"?ko:en+" / "+ko;}
function vals(){
 const native=(typeof state!=="undefined"&&state.periodic)||window.__dtftApp?.state?.periodic||{};
 return Object.fromEntries(["fs","f","ns"].map(k=>{
  const input=document.getElementById("ctrl_"+k);
  const value=input?Number(input.value):Number(native[k]);
  return [k,Number.isFinite(value)?value:NaN];
 }));
}
function matches(){const v=vals(),p=experiments[index].values;return Object.keys(p).every(k=>v[k]===p[k]);}
function apply(){
 const p=experiments[index].values;
 for(const [k,v] of Object.entries(p)){
  if(typeof state!=="undefined"&&state.periodic)state.periodic[k]=v;
  const input=document.getElementById("ctrl_"+k);
  if(input){input.value=String(v);input.dispatchEvent(new Event("input",{bubbles:true}));}
 }
 paint();
}
function paint(){
 const root=document.getElementById("ss6-guided-root");if(!root)return;
 const guided=mode==="guided",d=experiments[index];
 const copy=field=>local(d.en[field],d.ko[field]);
 const info=field=>local(d[field].en,d[field].ko);
 const correct=matches(),v=vals(),p=d.values;
 const settings=Object.keys(p).map(k=>k+" = "+p[k]+(k==="ns"?"": " Hz")).join(" · ");
 root.innerHTML='<div class="ss6-gl-head"><div><strong>'+local("Guided Lab · 6.1","따라 하기 실습 · 6.1")+'</strong><p>'+local("Follow four short experiments to discover what the samples really tell you.","네 개의 짧은 실험으로 샘플에서 무엇을 알 수 있는지 발견해 보세요.")+'</p></div><div class="ss6-gl-modes" role="group" aria-label="Learning mode"><button type="button" data-gl-mode="guided" aria-pressed="'+guided+'">'+local("Guided Lab","따라 하기")+'</button><button type="button" data-gl-mode="free" aria-pressed="'+(!guided)+'">'+local("Free Exploration","자유 실험")+'</button></div></div>'+
 (guided?'<div class="ss6-gl-body"><div class="ss6-gl-progress" aria-label="'+local("Experiment steps","실습 단계")+'">'+experiments.map((_,i)=>'<button type="button" data-gl-step="'+i+'" aria-current="'+(i===index?"step":"false")+'" aria-label="'+local("Step ","단계 ")+(i+1)+'">'+(i+1)+'</button>').join("")+'</div><span class="ss6-gl-count">'+local("EXPERIMENT","실험")+' '+(index+1)+' / '+experiments.length+'</span><h3>'+copy("title")+'</h3><p class="ss6-gl-change"><strong>'+local("What changes","변경 조건")+'</strong> · '+info("change")+'</p><p class="ss6-gl-instruction"><strong>'+local("1 · Set","1 · 조건 설정")+'</strong> · '+copy("do")+'</p>'+
 '<div class="ss6-gl-info"><span>'+local("Now","현재")+' · f = '+v.f+' Hz · fs = '+v.fs+' Hz · N = '+v.ns+'</span><span class="'+(correct?"ss6-gl-match":"ss6-gl-mismatch")+'">'+(correct?local("Ready: values match","준비 완료: 설정 일치"):local("Values differ from this step","현재 단계의 조건과 다름"))+'</span></div>'+
 '<p class="ss6-gl-target"><strong>'+local("2 · Look here","2 · 여기 관찰")+'</strong> · '+info("look")+'</p><p class="ss6-gl-question"><strong>'+local("3 · Think first","3 · 먼저 생각하기")+'</strong> · '+copy("ask")+'</p>'+
 (revealed?'<p class="ss6-gl-answer" role="status"><strong>'+local("4 · Explanation","4 · 해설")+'</strong> · '+copy("answer")+'</p>':'')+
 '<div class="ss6-gl-actions"><button type="button" data-gl-see-graphs>'+local("See graphs below","아래 그래프 관찰")+'</button><button type="button" data-gl-apply>'+local("Set experiment values","실험값 적용")+'</button><button type="button" data-gl-reveal aria-expanded="'+revealed+'">'+(revealed?local("Hide explanation","해설 닫기"):local("Check my thinking","생각 확인하기"))+'</button><span class="ss6-gl-spacer"></span><button type="button" data-gl-prev '+(index===0?"disabled":"")+'>'+local("Previous","이전")+'</button><button type="button" data-gl-next>'+(index===experiments.length-1?local("Start again","처음부터"):local("Next experiment","다음 실험"))+'</button></div><p class="ss6-gl-foot">'+local("Next automatically applies its values. The original Change–Observe graphs and Step 4 derivation remain below.","다음 실험을 누르면 값이 자동 적용됩니다. 기존 Change·Observe 그래프와 4번 수식 유도는 아래에 그대로 있습니다.")+'</p></div>':
 '<p class="ss6-gl-free">'+local("Adjust any slider and compare the same original graphs. Returning to Guided Lab does not erase your settings until you apply an experiment.","기존 슬라이더를 자유롭게 조절하여 그래프를 비교하세요. 따라 하기로 돌아와도 실험값 적용 전까지 현재 설정은 유지됩니다.")+'</p>');
 document.querySelectorAll("#wrap_fs,#wrap_f,#wrap_ns,#plot0,#plot1").forEach(el=>el.classList.toggle("ss6-gl-focus",guided));
 paintNearGraphs();
 window.SS6GuidedLab?.refreshPlots?.();
 requestAnimationFrame(()=>{if(document.getElementById("ss6-guided-root"))annotate(vals());});
}

function paintNearGraphs(){
 const near=document.getElementById("ss6-guided-near-plots");
 if(!near)return;
 const guided=mode==="guided",d=experiments[index],ok=matches();
 near.hidden=!guided;
 if(!guided){near.innerHTML="";return;}
 const detail=local(d.look.en,d.look.ko);
 near.innerHTML='<div class="ss6-gl-near-heading"><span class="ss6-gl-count">'+local("GUIDED LAB · STEP ","따라 하기 · 단계 ")+(index+1)+' / '+experiments.length+'</span><strong>'+local(d.en.title,d.ko.title)+'</strong></div>'+
 '<p class="ss6-gl-near-observe"><strong>'+local("Observe now","지금 관찰할 내용")+'</strong> · '+detail+'</p>'+
 '<p class="ss6-gl-near-status">'+(ok?local("Current values match this experiment.","현재 설정값이 이 실험과 일치합니다."):local("Values have changed. You can apply this experiment again.","설정값이 달라졌습니다. 실험값을 다시 적용할 수 있습니다."))+'</p>'+
 '<div class="ss6-gl-near-actions"><button type="button" data-gl-near="guide">'+local("Full guide","전체 안내")+'</button><button type="button" data-gl-near="apply">'+local("Apply values","실험값 적용")+'</button><button type="button" data-gl-near="prev" '+(index===0?"disabled":"")+'>'+local("Previous","이전")+'</button><button type="button" data-gl-near="next">'+(index===experiments.length-1?local("Start again","처음부터"):local("Next","다음"))+'</button></div>';
}
function nearScroll(target){
 const el=document.getElementById(target);
 if(!el)return;
 const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
 el.scrollIntoView({behavior:reduced?"auto":"smooth",block:"start"});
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
 const b=e.target.closest?.("#ss6-guided-root button");if(!b)return;
 if(b.hasAttribute("data-gl-mode")){mode=b.dataset.glMode;revealed=false;paint();}
 else if(b.hasAttribute("data-gl-step")){index=Number(b.dataset.glStep);revealed=false;apply();}
 else if(b.hasAttribute("data-gl-apply"))apply();
 else if(b.hasAttribute("data-gl-see-graphs"))nearScroll("ss6-guided-near-plots");
 else if(b.hasAttribute("data-gl-reveal")){revealed=!revealed;paint();}
 else if(b.hasAttribute("data-gl-prev")){index=Math.max(0,index-1);revealed=false;apply();}
 else if(b.hasAttribute("data-gl-next")){index=(index+1)%experiments.length;revealed=false;apply();}
});
document.addEventListener("click",e=>{
 const b=e.target.closest?.("#ss6-guided-near-plots button");if(!b)return;
 const action=b.dataset.glNear;
 if(action==="guide"){nearScroll("ss6-guided-root");return;}
 if(action==="apply"){apply();return;}
 if(action==="prev"){index=Math.max(0,index-1);revealed=false;apply();return;}
 if(action==="next"){index=(index+1)%experiments.length;revealed=false;apply();}
});
document.addEventListener("els-language-change",()=>{if(document.getElementById("ss6-guided-root"))paint();});
window.SS6GuidedLab={mount,annotate,inspect:()=>({mode,index,values:vals(),matches:matches()})};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();
