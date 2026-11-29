/* Shared Chapter 2/3 Guided Derivation controller.
 * Each chapter supplies its own numerical state and guide definitions.
 * The common controller owns only guided-step presentation and navigation.
 */
(function(window){
'use strict';
function create(ctx){
const {MODULES,lab,fmt,esc}=ctx;
const guideView={count:{},previous:{},timer:null,playing:false,duration:2600,lastModule:null};
function stopGuidePlay(){if(guideView.timer!==null){clearInterval(guideView.timer);guideView.timer=null}guideView.playing=false}
function revealGuide(moduleId,state,guideFactory){
 const pane=document.getElementById('derivationPanel'),rp=document.getElementById('readingPanel');if(!pane||!rp)return;
 const rawGuide=guideFactory(state),d=window.SSContentModel.model(rawGuide),total=d.steps.length;
 const activeModule=MODULES[lab.active],mode=window.SSContentModel.mode();
 const activeSettings=activeModule.controls.map(c=>{
  const parts=c.label.split(' / ');const label=mode==='mixed'?c.label:parts[mode==='ko'?1:0]||parts[0];
  const opt=c.type==='select'?(c.options.find(o=>String(o[0])===String(state[c.key]))||[state[c.key],state[c.key]])[1]:fmt(state[c.key])+(c.unit||'');
  return '<span class="guide-setting"><b>'+esc(label)+'</b><span>'+esc(String(opt))+'</span></span>';
 }).join('');
 const settingsHeading=mode==='en'?'Current settings':mode==='ko'?'현재 실습 설정':'Current settings / 현재 실습 설정';
 const backLabel=mode==='en'?'Adjust controls':mode==='ko'?'설정 변경':'Adjust controls / 설정 변경';
 
 const n=Math.max(1,Math.min(total,guideView.count[moduleId]||1));
 const animate=guideView.previous[moduleId]!==undefined&&n>guideView.previous[moduleId]&&n===guideView.previous[moduleId]+1;
 const displayStep=(v,i)=>{
  const original=rawGuide.steps[i];
  const en=window.SSContentModel.text(original.ko,'en');
  const kr=original.ko;
  const explanation=mode==='ko'?kr:mode==='en'?(en!==kr?en:''):en!==kr?en+' / '+kr:kr;
  return `<article class="deriv-step ${animate&&i===n-1?'guide-enter':''}" aria-label="Step ${i+1} of ${total}"><div class="deriv-top"><span class="step-index">${i+1}</span><strong>${v.head}</strong></div><div class="deriv-math">${v.math}</div>${explanation?'<p>'+explanation+'</p>':''}</article>`;
 };
 pane.innerHTML=window.SSContentModel.html(`<div class="guide-head"><div><div class="overlabel">GUIDED DERIVATION / 단계별 수식 유도</div><h3>Equation → Derivation → Meaning / 수식 유도와 의미</h3><p>Read each step using the same values as the graphs. / 그래프와 동일한 설정값으로 각 수식을 읽으세요.</p></div><span class="progress-badge" role="status">Step ${n} / ${total}</span></div><div class="guide-context"><strong>${settingsHeading}</strong><div class="guide-settings">${activeSettings}</div><a class="guide-back" href="#labControls">↥ ${backLabel}</a></div><div class="guide-track" role="progressbar" aria-valuemin="1" aria-valuemax="${total}" aria-valuenow="${n}" aria-label="Derivation progress"><div style="width:${100*n/total}%"></div></div><div class="guide-steps">${d.steps.slice(0,n).map(displayStep).join('')}</div><div class="guide-actions"><button id="previousStep" type="button" ${n<=1?'disabled':''}>◀ Previous / 이전</button><button id="nextStep" type="button" ${n>=total?'disabled':''}>Next step / 다음 ▶</button><button id="guidePlay" type="button" class="primary" aria-pressed="${guideView.playing}">${guideView.playing?'Pause animation / 일시정지':'▶ Play animation / 자동 전개'}</button><button id="allSteps" type="button">${n===total?'Restart / 처음부터':'Show all / 전체 보기'}</button></div>`);
 const change=next=>{guideView.count[moduleId]=Math.max(1,Math.min(total,next));revealGuide(moduleId,state,guideFactory)};
 pane.querySelector('#previousStep').onclick=()=>{stopGuidePlay();change(n-1)};
 pane.querySelector('#nextStep').onclick=()=>{stopGuidePlay();change(n+1)};
 pane.querySelector('#allSteps').onclick=()=>{stopGuidePlay();change(n===total?1:total)};
 pane.querySelector('#guidePlay').onclick=()=>{
  if(guideView.playing){stopGuidePlay();revealGuide(moduleId,state,guideFactory);return}
  if(n===total)guideView.count[moduleId]=1;
  guideView.playing=true;
  revealGuide(moduleId,state,guideFactory);
  guideView.timer=setInterval(()=>{
   if(currentGuidedId()!==moduleId){stopGuidePlay();return}
   const now=guideView.count[moduleId]||1;
   if(now>=total){stopGuidePlay();revealGuide(moduleId,currentGuidedState(moduleId),guideFactory);return}
   guideView.count[moduleId]=now+1;
   revealGuide(moduleId,currentGuidedState(moduleId),guideFactory);
   if(now+1>=total){stopGuidePlay();const b=pane.querySelector('#guidePlay');if(b){b.textContent='▶ Play animation / 자동 전개';b.setAttribute('aria-pressed','false')}}
  },guideView.duration)
 };
 guideView.previous[moduleId]=n;
 rp.innerHTML=window.SSContentModel.html(`<div class="overlabel">READ THE GRAPHS / 그래프 해석</div><h3>What changed, and why? / 무엇이 왜 바뀌었을까요?</h3><div class="reading-grid">${d.graphs.map((v,i)=>`<div class="reading-note"><span class="plot-number">GRAPH ${String(i+1).padStart(2,'0')}</span><strong>${v.title}</strong><p>${window.SSContentModel.mode()==='ko'?'':rawGuide.graphs[i].en}</p><p class="ko-explain">${window.SSContentModel.mode()==='en'?'':rawGuide.graphs[i].ko}</p></div>`).join('')}</div><p class="guide-check"><strong>Interpretation checkpoint / 해석 점검:</strong> ${d.check}</p>`);
}

function currentGuidedId(){return MODULES[lab.active].id}
function currentGuidedState(id){return lab.state[id]}
function renderGuidedLearning(mod,s){const guide=ctx.getGuides()[mod.id];if(guide)revealGuide(mod.id,s,guide)}



return Object.freeze({stopGuidePlay,renderGuidedLearning,revealGuide});
}
window.SSGuidedLab=Object.freeze({create});
})(window);
