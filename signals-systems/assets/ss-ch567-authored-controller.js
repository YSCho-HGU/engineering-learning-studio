/* Student-facing authored descriptions for native Chapter 5, 6, 7 labs.
   Read-only overlay: never replaces numerical state, controls, math or graph engines. */
(function(w){
'use strict';
const D=w.SSCh567Authored, M=w.SSContentModel;
if(!D||!M)return;
const ch=Number(document.documentElement.dataset.ssFoundationChapter||location.pathname.match(/chapter([567])\.html/)?.[1]||0);
if(![5,6,7].includes(ch))return;
const ids5=['weight','roc','pairs','props','inverse','stability','rc','second'];
const ids6=['periodic','pairs','phase','phasor','filter','fft'];
const $=s=>document.querySelector(s);
const author=(entry,tag='p')=>M.authored(entry.en,entry.ko,M.mode(),tag);
// Render math authored as \( ... \) without altering native lab equations.
 const put=(el,entry)=>{
   if(!el||!entry)return;
   const html=author(entry,['P','SPAN','SMALL'].includes(el.tagName)?'span':'p');
   el.innerHTML=html.replace(/\\\((.+?)\\\)/gs,(match,tex)=>{
     if(typeof w.katex?.renderToString!=='function')return match;
     try{return w.katex.renderToString(tex,{throwOnError:true,strict:'ignore',trust:false,output:'htmlAndMathml'})}
     catch{return match}
   });
 };
const localized=(en,ko)=>M.mode()==='en'?en:M.mode()==='ko'?ko:en+' / '+ko;
const observations7=[
 ['Notice how sample spacing changes on the fixed time axis. The digital sequence depends on the tone-to-sampling-rate ratio, not on tone frequency alone.','시간축을 고정한 상태에서 표본 간격이 어떻게 달라지는지 관찰하세요. 디지털 수열은 입력 주파수만이 아니라 입력 주파수와 표본화율의 비율에 의해 결정됩니다.'],
 ['When sampling rate decreases, neighboring spectral copies move closer. Check for overlap.','샘플링률이 감소하면 인접한 복제 스펙트럼이 가까워집니다. 서로 겹치는지 확인하세요.'],
 ['Compare the two continuous-time curves at the sample dots. Different curves may pass through the same samples.','두 연속시간 곡선을 표본 위치에서 비교하세요. 서로 다른 곡선이 동일한 표본을 지날 수 있습니다.'],
 ['Compare the sinc interpolation with the original curve, including the approximation error near the record ends.','sinc 보간 결과를 원래 곡선과 비교하고, 관측 구간 끝부분의 근사 오차도 확인하세요.'],
 ['Compare unwanted interference before and after the analog filter, and inspect its aliased frequency.','아날로그 필터 전후의 간섭 성분을 비교하고, 표본화 후 나타나는 앨리어스 주파수를 확인하세요.'],
 ['When bit depth rises, amplitude steps get finer without changing sample times.','비트 수가 증가하면 표본 시각은 유지되면서 진폭 단계가 더 촘촘해집니다.'],
 ['Observe the held staircase and compare it with the smooth ideal reconstruction.','계단형 유지 출력과 매끄러운 이상적 복원 결과를 비교하세요.']
];
function index(){
 if(ch===5)return ids5.indexOf(w.__laplaceVisualLab?.active);
 if(ch===6)return ids6.indexOf(w.__dtftApp?.active);
 return (w.SSChapter7?.currentExperiment||0)-1;
}
function update(){
 const i=index();if(i<0||!D[ch]?.[i])return;
 const item=D[ch][i];
 if(ch===5||ch===6){
  const descriptions=item.derivation||[];
  document.querySelectorAll('#derivationPanel .deriv-step').forEach((el,j)=>{
   const part=descriptions[j];
   if(!part)return;
   const head=el.querySelector('.deriv-top strong');
   if(head)head.textContent=localized(part.head.en,part.head.ko);
   put(el.querySelector('p'),part.body);
  });
 }
 if(ch===5){
  put($('.heading > p'),item.background);
  put($('.quiz > p'),item.question);
  put($('.quiz .answer'),item.answer);
  const predict=$('.ss5-predict');
  if(predict){
   let slot=predict.querySelector('.ss-authored-predict-question');
   if(!slot){slot=document.createElement('div');slot.className='ss-authored-predict-question';predict.querySelector('label')?.before(slot)}
   put(slot,item.question);
  }
  const target=$('.ss5-predict .ss5-flow-label strong');
  if(target)target.textContent=localized('Predict','예측');
  const note=$('.ss5-predict > p:not(.ss-authored-predict-question)');
  if(note)note.textContent=localized('Predict the effect before changing a variable.','변수를 바꾸기 전에 결과를 예측하세요.');
  const heading=$('.quiz h3');if(heading)heading.textContent=localized('Check your understanding','이해도 확인');
  const summary=$('.quiz details > summary');if(summary)summary.textContent=localized('Show the explanation','정답 및 설명 보기');
 }else if(ch===6){
  put($('.heading > p'),item.background);
  put($('.question > p'),item.question);
  put($('.question .answer'),item.answer);
  const controls=$('.controls');
  if(controls){
   let block=controls.querySelector('.ss-authored-predict-question');
   if(!block){block=document.createElement('div');block.className='ss-authored-predict-question';controls.querySelector('.notice')?.before(block)}
   // The check question is already presented in the comprehension card.
   // Remove its redundant copy beside the sliders.
   block.remove();
   const notice=controls.querySelector('.notice');
   if(notice)notice.textContent=localized('Predict, then change one variable and compare the plots.','먼저 예측한 뒤 변수 하나를 바꾸고 그래프를 비교하세요.');
  }
  const heading=$('.question h3');if(heading)heading.textContent=localized('Check your understanding','이해도 확인');
  const summary=$('.question details summary');if(summary)summary.textContent=localized('Show the explanation','정답 및 설명 보기');
 }else{
  put($('#intro'),item.background);
  put($('#check-q'),item.question);
  put($('#check-a'),item.answer);
  const englishSteps=item.stepsEn||[],koreanSteps=item.stepsKo||[];
  const currentStep=($('#step-num')?.textContent||'').match(/Step\s*(\d+)/i);
  const all=/All/i.test($('#step-num')?.textContent||'');
  document.querySelectorAll('#step-content .step').forEach((el,j)=>{
    const idx=all?j:currentStep?Number(currentStep[1])-1:0;
    put(el.querySelector('p'),{en:englishSteps[idx],ko:koreanSteps[idx]});
  });
  document.querySelectorAll('#reading .note').forEach((el,j)=>put(el.querySelector('p'),{en:item.readingsEn?.[j],ko:item.readingsKo?.[j]}));
  const p=observations7[i],root=$('#insight');
  const values=[...document.querySelectorAll('#controls [data-param]')].map(x=>x.dataset.param+'='+x.value).join(', ');
  if(root&&p)root.innerHTML=author({en:'Current settings: '+values+'. '+p[0],ko:'현재 설정: '+values+'. '+p[1]});
 }
 document.documentElement.dataset.ssAuthoredChapter=String(ch);
}
let pending=false;
function queue(){
 if(pending)return;pending=true;
 queueMicrotask(()=>{pending=false;update()});
}
document.addEventListener('ss-advanced-live-update',e=>{if(Number(e.detail?.chapter)===ch)queue()});
document.addEventListener('els-language-change',()=>queue());
document.addEventListener('ss-ch7-experiment-change',()=>queue());
document.addEventListener('ss-ch7-step-rendered',()=>queue());
document.addEventListener('ss-guided-derivation-updated',e=>{if(Number(e.detail?.chapter)===ch)queue()});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{queue();setTimeout(queue,100)});
else queue();
w.SSCh567AuthoredController=Object.freeze({chapter:ch,refresh:queue});
})(window);
