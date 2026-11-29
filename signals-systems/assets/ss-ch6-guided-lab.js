/* Chapter 6.1 native adapter for Guided Lab 2.0.
   Original Canvas draw/update/resize remain the only plot owners. */
(function(){
"use strict";
const config=window.SSGuidedLessons?.["ch6-1"];
const core=window.SSGuidedLabCore;
if(!config||!core){console.warn("Guided Lab 2.0 dependencies unavailable");return;}
function local(en,ko){const v=window.SSContentModel?.mode?.()||"mixed";return v==="en"?en:v==="ko"?ko:en+" / "+ko;}
function read(){
 const native=typeof state!=="undefined"?state.periodic||{}:{};
 return Object.fromEntries(["mode","fs","f","ns"].map(k=>{
  const input=document.getElementById("ctrl_"+k);
  const raw=input?input.value:native[k];
  return [k,k==="mode"?String(raw||"frequency"):Number(raw)];
 }));
}
function matches(preset){
 const cur=read();return Object.keys(preset).every(k=>cur[k]===preset[k]);
}
function apply(preset){
 if(typeof state!=="undefined"&&state.periodic&&typeof renderModule==="function"){
  Object.assign(state.periodic,preset);renderModule();return;
 }
 for(const [key,value] of Object.entries(preset)){
  const input=document.getElementById("ctrl_"+key);
  if(input){input.value=String(value);input.dispatchEvent(new Event("input",{bubbles:true}));}
 }
}
function annotate(ctx){
 const {mode,index,values}=ctx;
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
const adapter={
 dom:{root:"ss6-guided-root",check:"ss6-guided-check",more:"ss6-control-more",host:".ss6-guided-embedded"},
 isActive:()=>active==="periodic",
 controlKeys:["f","fs","ns"],
 controlLabels:{f:"f",fs:"fs",ns:"N"},
 controlWrap:key=>document.getElementById("wrap_"+key),
 controlInput:key=>document.getElementById("ctrl_"+key),
 isControlInput:element=>!!element?.matches?.("#ctrl_fs,#ctrl_f,#ctrl_ns"),
 read,matches,apply,annotate,
 onPaint(){if(typeof requestUpdate==="function")requestUpdate();}
};
const instance=core.create(config,adapter);
window.SS6GuidedLab=instance;
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",instance.mount,{once:true});
else instance.mount();
})();