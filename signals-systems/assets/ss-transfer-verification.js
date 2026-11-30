/* Numerically computed transfer verification plots, isolated from chapter controls. */
(function(w){
'use strict';
const ch=Number(location.pathname.match(/chapter([236])\.html/)?.[1]||0);
if(![2,3,6].includes(ch))return;
const correct={2:1,3:0,6:1}[ch];
const pair=(en,ko)=>w.SSContentModel?.pair?.(en,ko)||en+' / '+ko;
const ns='http://www.w3.org/2000/svg';
const data={
 2:{name:['Convolution: two individual products and their sum','컨벌루션: 두 곱과 그 합'],desc:['New input x=[1,1], h=[1,−1]. Select n=1 and compare x[k]h[1−k] with y[1].','새 입력 x=[1,1], h=[1,−1]에서 n=1의 각 곱 x[k]h[1−k]와 y[1]을 비교하세요.'],a:['Products at n=1','n=1에서 각 곱'],b:['Convolution output y[n]','컨벌루션 출력 y[n]'],summary:['At n=1: (−1)+1=0; the two nonzero terms cancel.','n=1에서 (−1)+1=0으로 두 항이 서로 상쇄됩니다.']},
 3:{name:['Gibbs phenomenon: 5th vs 25th harmonic','깁스 현상: 5차와 25차 고조파'],desc:['Compare the square-wave partial sums containing odd harmonics through orders 5 and 25.','홀수차 고조파를 최고 5차까지 또는 25차까지 포함한 사각파 부분합을 비교하세요.'],a:['Through 5th harmonic (M=3)','최고 5차 고조파(M=3)'],b:['Through 25th harmonic (M=13)','최고 25차 고조파(M=13)'],summary:['The transition becomes narrower; the jump overshoot remains.','전이 구간은 좁아지지만 불연속점의 오버슈트는 남습니다.']},
 6:{name:['Same discrete-time samples at Ω and Ω+4π','Ω와 Ω+4π에서 동일한 이산시간 표본'],desc:['Plot cos(πn/3) and cos(13πn/3) for integer n. The curves overlap at every sample.','정수 n에서 cos(πn/3)과 cos(13πn/3)을 표시합니다. 모든 표본에서 두 수열이 겹칩니다.'],a:['Ω₁=π/3','Ω₁=π/3'],b:['Ω₂=13π/3','Ω₂=13π/3'],summary:['Maximum sample difference (n=0…12) < 10⁻¹³; equality follows exactly from e^(j4πn)=1.','최대 표본 차이(n=0…12)는 10⁻¹³ 미만이며, 정확한 동일성은 e^(j4πn)=1에서 나옵니다.']}
};
const cfg=data[ch];
const state={mode:'compare', revealed:false};
function element(tag,attrs,parent){const e=document.createElementNS(ns,tag);Object.entries(attrs||{}).forEach(([k,v])=>e.setAttribute(k,String(v)));if(parent)parent.appendChild(e);return e}
function text(svg,x,y,value,anchor='start',size=12){const t=element('text',{x,y,fill:'currentColor','text-anchor':anchor,'font-size':size},svg);t.textContent=value;return t}
function poly(svg,points,color,dash){element('polyline',{points:points.map(p=>p.join(',')).join(' '),fill:'none',stroke:color,'stroke-width':2.5,'stroke-dasharray':dash?'6 5':'none','vector-effect':'non-scaling-stroke'},svg)}
function plot(svg,chart='both'){
 svg.replaceChildren();svg.setAttribute('viewBox','0 0 650 248');svg.setAttribute('role','img');svg.setAttribute('aria-label',pair(...cfg.name));svg.setAttribute('preserveAspectRatio','xMidYMid meet');
 const p={l:56,r:632,t:22,b:198},W=576,H=176;
 let minX,maxX,minY,maxY,series=[];
 if(ch===2){
  minX=-.5;maxX=2.5;minY=-1.5;maxY=1.5;
  const a=[{x:0,y:-1},{x:1,y:1}];const b=[{x:0,y:1},{x:1,y:0},{x:2,y:-1}];
  series=[{points:a,color:'#0F766E',label:cfg.a},{points:b,color:'#E07934',label:cfg.b}];
 }else if(ch===3){
  minX=-.25;maxX=.25;minY=-1.6;maxY=1.6;
  const sum=(t,m)=>{let v=0;for(let k=0;k<m;k++){const odd=2*k+1;v+=Math.sin(odd*Math.PI*t)/odd;}return 4*v/Math.PI};
  const make=m=>Array.from({length:451},(_,i)=>{const x=minX+(maxX-minX)*i/450;return {x,y:sum(x,m)}});
  series=[{points:make(3),color:'#0F766E',label:cfg.a},{points:make(13),color:'#E07934',label:cfg.b}];
 }else{
  minX=-.5;maxX=12.5;minY=-1.3;maxY=1.3;
  const make=omega=>Array.from({length:13},(_,n)=>({x:n,y:Math.cos(omega*n)}));
  series=[{points:make(Math.PI/3),color:'#0F766E',label:cfg.a},{points:make(13*Math.PI/3),color:'#E07934',label:cfg.b}];
 }
 if(ch===2&&chart!=='both')series=series.filter((_,i)=>chart==='terms'?i===0:i===1);
 const X=x=>p.l+(x-minX)/(maxX-minX)*W,Y=y=>p.b-(y-minY)/(maxY-minY)*H;
 const zeroY=Y(0);
 element('line',{x1:p.l,y1:zeroY,x2:p.r,y2:zeroY,stroke:'currentColor','stroke-opacity':'.45'},svg);
 element('line',{x1:p.l,y1:p.t,x2:p.l,y2:p.b,stroke:'currentColor','stroke-opacity':'.45'},svg);
 const ticks=ch===2?[0,1,2]:ch===3?[-.2,-.1,0,.1,.2]:[0,3,6,9,12];
 ticks.forEach(x=>{element('line',{x1:X(x),x2:X(x),y1:zeroY-3,y2:zeroY+3,stroke:'currentColor'},svg);text(svg,X(x),218,String(x),'middle',11)});
 [-1,0,1].forEach(y=>{text(svg,45,Y(y)+4,String(y),'end',11)});
 series.forEach((s,i)=>{
  if(ch!==2&&(state.mode==='a'&&i===1||state.mode==='b'&&i===0))return;
  const coords=s.points.map(q=>[X(q.x),Y(q.y)]);
  if(ch===3)poly(svg,coords,s.color,i===1);
  else s.points.forEach(q=>{element('line',{x1:X(q.x),y1:zeroY,x2:X(q.x),y2:Y(q.y),stroke:s.color,'stroke-width':i===1?1.3:2,'stroke-dasharray':i===1?'3 3':'none'},svg);element('circle',{cx:X(q.x),cy:Y(q.y),r:ch===6?(i===1?2.8:4):4,fill:i===1?'none':s.color,stroke:s.color,'stroke-width':2},svg)});
 });
 text(svg,630,238,ch===3?'t':ch===2&&chart==='terms'?'k':'n','end',12);
}
function refresh(){
 const root=document.querySelector('.ss-ref-transfer');
 if(!root){return;}
 const choice=root.querySelector('input[name="ss-transfer-'+ch+'"]:checked');
 const ok=Number(choice?.value)===correct && choice!==null;
 const old=root.querySelector('[data-ss-transfer-plot]');
 if(!ok){if(old)old.remove();state.revealed=false;return;}
 let panel=old;
 if(!panel){
  panel=document.createElement('section');panel.dataset.ssTransferPlot='';panel.className='ss-transfer-plot';
  panel.innerHTML='<h4></h4><p class="ss-transfer-desc"></p><div class="ss-transfer-plot-actions"><button type="button" data-transfer-view="a"></button><button type="button" data-transfer-view="b"></button><button type="button" data-transfer-view="compare"></button></div><svg class="ss-transfer-svg"></svg><p class="ss-transfer-summary" role="status"></p>';
  root.appendChild(panel);
  panel.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{state.mode=button.dataset.transferView;paint(panel)}));
 }
 paint(panel);
}
function paint(panel){
 const heading=panel.querySelector('h4');heading.textContent=pair('Verify your answer with a computed graph','계산된 그래프로 정답을 확인하세요');
 panel.querySelector('.ss-transfer-desc').textContent=pair(...cfg.desc);
 const buttons=panel.querySelectorAll('button');
 buttons[0].textContent=pair(...cfg.a);buttons[1].textContent=pair(...cfg.b);buttons[2].textContent=pair('Overlay / compare','겹쳐서 비교');
 buttons.forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.transferView===state.mode)));
 const original=panel.querySelector('.ss-transfer-svg');
 if(ch===2){
  // The product sequence uses k and the output sequence uses n; never overlay unlike axes.
  let second=panel.querySelector('[data-transfer-second]');
  const termVisible=state.mode!=='b',outputVisible=state.mode!=='a';
  original.hidden=!termVisible;
  let axisLabel=panel.querySelector('[data-transfer-axis-label]');
  if(!axisLabel){axisLabel=document.createElement('p');axisLabel.dataset.transferAxisLabel='';original.insertAdjacentElement('beforebegin',axisLabel);}
  axisLabel.hidden=!termVisible;axisLabel.textContent=pair('Products x[k]h[1−k] — horizontal axis k','각 곱 x[k]h[1−k] — 가로축 k');
  if(termVisible)plot(original,'terms');
  if(!second){second=document.createElement('svg');second.dataset.transferSecond='';second.className='ss-transfer-svg';original.insertAdjacentElement('afterend',second);}
  second.hidden=!outputVisible;
  if(outputVisible)plot(second,'output');
  let outputLabel=panel.querySelector('[data-transfer-output-label]');
  if(!outputLabel){outputLabel=document.createElement('p');outputLabel.dataset.transferOutputLabel='';second.insertAdjacentElement('beforebegin',outputLabel);}
  outputLabel.hidden=!outputVisible;outputLabel.textContent=pair('Full convolution output y[n] — horizontal axis n','전체 컨벌루션 출력 y[n] — 가로축 n');
 }else plot(original);
 panel.querySelector('.ss-transfer-summary').textContent=pair(...cfg.summary)+' '+pair('The original experiment controls remain unchanged.','기존 실습의 조절값은 변경되지 않습니다.');
}
const css=document.createElement('style');
css.textContent='.ss-transfer-plot{border:1px solid var(--els-border,#aaa);border-radius:10px;padding:10px;margin-top:12px;background:var(--els-surface,#fff);color:var(--els-ink,#173046)}.ss-transfer-plot h4{margin:0 0 5px;font-size:15px}.ss-transfer-desc,.ss-transfer-summary{font-size:13px;line-height:1.55}.ss-transfer-plot-actions{display:flex;flex-wrap:wrap;gap:7px}.ss-transfer-plot-actions button[aria-pressed="true"]{outline:2px solid var(--els-primary,#0F766E);outline-offset:1px}.ss-transfer-svg{display:block;width:100%;height:auto;max-height:310px;overflow:visible}.ss-transfer-svg[hidden]{display:none}.ss-transfer-plot [data-transfer-axis-label],.ss-transfer-plot [data-transfer-output-label]{font-size:13px;font-weight:650;margin:10px 0 0}.ss-transfer-summary{margin:6px 0 0}@media(max-width:650px){.ss-transfer-plot-actions button{flex:1 1 95px;min-height:44px}.ss-transfer-svg{max-height:260px}}';
document.head.appendChild(css);
let pending=false;
function queue(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;refresh()})}
function init(){document.body.addEventListener('change',e=>{if(e.target?.name==='ss-transfer-'+ch)queue()},true);new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches?.('.ss-ref-transfer,[data-ss-ref-guide]')||n.querySelector?.('.ss-ref-transfer')))))queue()}).observe(document.body,{subtree:true,childList:true});w.addEventListener('els-language-change',queue);refresh()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
w.SSTransferVerification=Object.freeze({chapter:ch,refresh:queue});
})(window);
