/* Three reference Guided Labs: additive and locale-aware. No graph/control mutation. */
(function(w){
'use strict';
const chapter=Number(location.pathname.match(/chapter([236])\.html/)?.[1]||0);
const lessons={
 2:{id:'dtflip',index:1,
  predict:['If output index n increases by one, what changes in the overlap sum?','출력 인덱스 n을 1 늘리면 겹침에 따른 합은 어떻게 달라질까요?'],
  explain:['For a fixed n, each term x[k]h[n−k] contributes to the sum. Changing n shifts h[n−k]; the overlap and output value may change.','n을 고정하면 각 항 x[k]h[n−k]가 합에 기여합니다. n이 바뀌면 h[n−k]가 이동하므로 겹침과 출력값이 달라질 수 있습니다.'],
  choices:[['Only the input samples change.','입력 표본만 바뀐다.'],['The shifted response changes which products contribute to the sum.','이동한 임펄스 응답 때문에 합에 기여하는 곱들이 달라진다.'],['The convolution sum always doubles.','컨벌루션 합이 항상 두 배가 된다.']],correct:1,
  feedback:['Correct. Read the product trace before the running sum.','정확합니다. 누적합 전에 각 곱의 값을 확인하세요.'],
  hint:['Watch which samples overlap at the selected n.','선택한 n에서 어느 표본이 겹치는지 살펴보세요.']},
 3:{id:'gibbs',index:2,
  predict:['As more odd harmonics are added, does the overshoot near a jump vanish or become narrower?','홀수차 고조파를 더하면 불연속점 부근의 오버슈트가 사라질까요, 좁아질까요?'],
  explain:['Increasing the number of Fourier terms sharpens the transition and narrows the oscillatory region, but the limiting Gibbs overshoot does not disappear.','푸리에 항의 수를 늘리면 전이 구간과 진동 영역이 좁아지지만, 극한에서 깁스 오버슈트의 높이는 0으로 사라지지 않습니다.'],
  choices:[['The overshoot height must tend to zero.','오버슈트 높이가 반드시 0으로 수렴한다.'],['The oscillatory region narrows; overshoot persists near the jump.','진동 영역은 좁아지지만 불연속점 부근의 오버슈트는 남는다.'],['Every partial sum exactly matches the discontinuity.','모든 부분합이 불연속점을 정확히 재현한다.']],correct:1,
  feedback:['Correct. Distinguish overshoot height from its narrowing width.','정확합니다. 오버슈트 높이와 폭을 구분하세요.'],
  hint:['Compare the peak height and the width of ringing separately.','진동의 최대 높이와 폭을 따로 비교해 보세요.']},
 6:{id:'periodic',index:0,
  predict:['If digital frequency Ω is increased by 2π, will the sample sequence change?','디지털 주파수 Ω를 2π만큼 증가시키면 표본 수열이 바뀔까요?'],
  explain:['For integer n, exp(j(Ω+2π)n)=exp(jΩn). Frequencies separated by 2π describe the same discrete-time complex exponential, even though their labels differ.','정수 n에 대해 exp(j(Ω+2π)n)=exp(jΩn)입니다. 따라서 2π 차이가 나는 주파수는 표시값이 달라도 같은 이산시간 복소지수 수열을 나타냅니다.'],
  choices:[['The samples change because Ω is larger.','Ω가 커졌으므로 표본값도 변한다.'],['The sequence is identical for every integer n.','모든 정수 n에서 수열은 동일하다.'],['The sequence doubles in amplitude.','수열의 진폭이 두 배가 된다.']],correct:1,
  feedback:['Correct. This is digital-frequency periodicity, not necessarily a statement about physical analog frequencies.','정확합니다. 이는 디지털 주파수의 주기성으로, 아날로그 물리 주파수가 동일하다는 뜻은 아닙니다.'],
  hint:['Use e^(j2πn)=1 for integer n.','정수 n에 대해 e^(j2πn)=1임을 이용하세요.']}
};
const transfer={
 2:{
  question:['New case: x=[1,1] and h=[1,−1]. What is y[1] = Σₖ x[k]h[1−k]?','새로운 조건: x=[1,1], h=[1,−1]일 때 y[1] = Σₖ x[k]h[1−k]는 얼마일까요?'],
  choices:[['2','2'],['0','0'],['−1','−1']],correct:1,
  why:['At n=1 the nonzero products are 1·(−1) and 1·1, so y[1]=−1+1=0.','n=1에서 0이 아닌 곱은 1·(−1), 1·1이므로 y[1]=−1+1=0입니다.'],
  hint:['List the two nonzero products at n=1 before adding.','n=1에서 0이 아닌 두 곱을 먼저 적어 보세요.']},
 3:{
  question:['New case: increase the highest odd harmonic in a square-wave partial sum from 5 to 25. What should you expect near the discontinuity?','새로운 조건: 사각파 부분합의 최고 홀수차 고조파를 5에서 25로 늘리면 불연속점 근처에서 어떤 결과가 예상되나요?'],
  choices:[['The ringing region becomes narrower but overshoot remains.','진동 구간은 좁아지지만 오버슈트는 남는다.'],['The overshoot disappears completely.','오버슈트가 완전히 사라진다.'],['The transition becomes broader.','전이 구간이 더 넓어진다.']],correct:0,
  why:['More harmonics sharpen the jump; Gibbs overshoot near the discontinuity does not vanish with increasing order.','고조파를 추가하면 불연속점 주변의 전이 구간이 날카로워지지만 깁스 오버슈트 자체는 사라지지 않습니다.'],
  hint:['Distinguish the width of the ringing from its peak height.','진동 구간의 폭과 최대 높이를 구분해 보세요.']},
 6:{
  question:['New case: Ω₁=π/3 and Ω₂=13π/3. For integer n, how do e^(jΩ₁n) and e^(jΩ₂n) compare?','새로운 조건: Ω₁=π/3, Ω₂=13π/3일 때 정수 n에서 e^(jΩ₁n)과 e^(jΩ₂n)은 어떤 관계인가요?'],
  choices:[['The second sequence has four times the frequency pattern.','두 번째 수열의 주파수 패턴이 네 배가 된다.'],['They are identical at every integer n.','모든 정수 n에서 두 수열은 동일하다.'],['They differ only at n=0.','n=0에서만 다르다.']],correct:1,
  why:['Ω₂−Ω₁=4π=2·2π, hence e^(j4πn)=1 for every integer n.','Ω₂−Ω₁=4π=2·2π이므로 모든 정수 n에서 e^(j4πn)=1입니다.'],
  hint:['Subtract the two frequencies and test whether the difference is an integer multiple of 2π.','두 주파수의 차이가 2π의 정수배인지 계산해 보세요.']}
};
const lesson=lessons[chapter];if(!lesson)return;
const pair=(en,ko)=>w.SSContentModel?.pair?.(en,ko)||en+' / '+ko;
const active=()=>chapter===6?(w.__dtftApp?.active||w.__dtftApp?.id||'periodic'):(w.__visualLab?.active||'');
const baseStyle=document.createElement('style');
baseStyle.textContent=`
.ss-ref-guide{margin:10px 0;padding:12px 14px;border:1px solid var(--els-border,#b9cbd4);border-radius:12px;background:var(--els-surface-alt,#edf5f7);color:var(--els-ink,#173046);min-width:0;overflow-wrap:anywhere;line-height:1.55}
.ss-ref-guide h3{font-size:15px;margin:0 0 7px;color:inherit}
.ss-ref-guide p{margin:6px 0;font-size:14px}
.ss-ref-guide .ss-ref-choices{display:grid;gap:7px;margin-top:10px}
.ss-ref-guide .ss-ref-option{display:flex;align-items:flex-start;gap:8px;padding:8px 10px;background:var(--els-surface,#fff);border:1px solid var(--els-border,#b9cbd4);border-radius:8px;color:var(--els-ink,#173046);font-size:14px;cursor:pointer}
.ss-ref-guide .ss-ref-option input{margin-top:4px;flex-shrink:0}
.ss-ref-guide .ss-ref-feedback{margin:8px 0 0;padding:8px;border-left:3px solid var(--els-primary,#0e8491)}
.ss-ref-guide .ss-ref-subtitle{color:var(--els-muted,var(--sub,#526a7c));font-size:12px}
.ss-ref-guide .ss-ref-transfer{margin-top:14px;padding-top:12px;border-top:1px solid var(--els-border,#b9cbd4)}
.ss-ref-guide .ss-ref-transfer-feedback{margin:8px 0 0;padding:8px;border-left:3px solid var(--els-primary,#0e8491);font-size:14px}
.ss-ref-guide button{border-radius:8px;border:1px solid var(--els-border,#b9cbd4);background:var(--els-surface,#fff);color:var(--els-ink,#173046);padding:8px 10px;cursor:pointer;min-height:40px}
.ss-ref-guide button:focus-visible,.ss-ref-guide input:focus-visible{outline:3px solid var(--els-focus,#e7ac3f);outline-offset:2px}
@media(max-width:650px){.ss-ref-guide{padding:10px;margin:8px 0}.ss-ref-guide .ss-ref-option{min-height:44px}}
`;
document.head.appendChild(baseStyle);
const answers=new Map();
const transferAnswers=new Map();
const same=(el,kind)=>el&&el.dataset?.ssRefGuide===kind;
function mount(){
 const isActive=active()===lesson.id;
 document.querySelectorAll('[data-ss-ref-guide]').forEach(el=>{if(!isActive||!el.isConnected)el.remove()});
 if(!isActive)return;
 const controls=document.querySelector('#labControls')||(chapter===6?document.querySelector('.experiment .controls'):null);
 const plots=document.querySelector('.charts');
 if(!controls||!plots)return;
 let predict=document.querySelector('[data-ss-ref-guide="predict"]');
 if(!predict){predict=document.createElement('section');predict.className='ss-ref-guide';predict.dataset.ssRefGuide='predict';controls.insertAdjacentElement('afterbegin',predict);}
 const predMarkup='<h3>'+pair('1. Predict · Before changing a control','1. 예측 · 조작하기 전에')+'</h3><p>'+pair(...lesson.predict)+'</p><p class="ss-ref-subtitle">'+pair('Write or say your prediction; then change only one control.','예측을 적거나 말한 뒤 조절 변수 하나만 변경하세요.')+'</p>';
 if(predict.innerHTML!==predMarkup)predict.innerHTML=predMarkup;
 let review=document.querySelector('[data-ss-ref-guide="review"]');
 if(!review){review=document.createElement('section');review.className='ss-ref-guide';review.dataset.ssRefGuide='review';plots.insertAdjacentElement('afterend',review);}
 const heading=pair('3. Observe → 4. Explain → 5. Check','3. 관찰 → 4. 설명 → 5. 확인');
 const options=lesson.choices.map((o,i)=>'<label class="ss-ref-option"><input type="radio" name="ss-ref-'+chapter+'" value="'+i+'"><span>'+pair(...o)+'</span></label>').join('');
 const t=transfer[chapter];
 const transferOptions=t.choices.map((o,i)=>'<label class="ss-ref-option"><input type="radio" name="ss-transfer-'+chapter+'" value="'+i+'"><span>'+pair(...o)+'</span></label>').join('');
 const markup='<h3>'+heading+'</h3><p>'+pair('Compare the current plot with your prediction.','현재 그래프와 처음의 예측을 비교해 보세요.')+'</p><p>'+pair(...lesson.explain)+'</p><div class="ss-ref-choices" role="group" aria-label="'+pair('Check understanding','이해도 확인')+'">'+options+'</div><p class="ss-ref-feedback" role="status" aria-live="polite" hidden></p><div class="ss-ref-transfer"><h3>'+pair('6. Transfer · Apply the idea to a new case','6. 응용 · 새로운 조건에 적용하기')+'</h3><p>'+pair(...t.question)+'</p><div class="ss-ref-choices" role="group" aria-label="'+pair('Transfer question','응용 문제')+'">'+transferOptions+'</div><p class="ss-ref-transfer-feedback" role="status" aria-live="polite" hidden></p></div>';
 const signature=chapter+'|'+(w.SSContentModel?.mode?.()||'mixed');
 if(review.dataset.signature!==signature){review.innerHTML=markup;review.dataset.signature=signature;
  const selected=answers.get(chapter);
  if(selected!==undefined){const input=review.querySelector('input[name="ss-ref-'+chapter+'"][value="'+selected+'"]');if(input)input.checked=true;}
  review.querySelectorAll('input[name="ss-ref-'+chapter+'"]') .forEach(input=>input.addEventListener('change',()=>{
   const choice=Number(input.value);answers.set(chapter,choice);showFeedback(review,choice);
  }));
  if(selected!==undefined)showFeedback(review,selected);
  const transferSelected=transferAnswers.get(chapter);
  if(transferSelected!==undefined){const input=review.querySelector('input[name="ss-transfer-'+chapter+'"][value="'+transferSelected+'"]');if(input)input.checked=true;}
  review.querySelectorAll('input[name="ss-transfer-'+chapter+'"]').forEach(input=>input.addEventListener('change',()=>{
   const choice=Number(input.value);transferAnswers.set(chapter,choice);showTransferFeedback(review,choice);
  }));
  if(transferSelected!==undefined)showTransferFeedback(review,transferSelected);
 }
}
function showTransferFeedback(root,choice){
 const feedback=root.querySelector('.ss-ref-transfer-feedback');if(!feedback)return;
 const t=transfer[chapter];
 feedback.hidden=false;
 feedback.textContent=choice===t.correct?pair('Correct. ','정확합니다. ')+pair(...t.why):pair('Try again. ','다시 생각해 보세요. ')+pair(...t.hint);
}
function showFeedback(root,choice){
 const feedback=root.querySelector('.ss-ref-feedback');if(!feedback)return;
 feedback.hidden=false;feedback.textContent=choice===lesson.correct?pair(...lesson.feedback):pair(...lesson.hint);
}
let scheduled=false;
function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;mount()})}
function start(){
 mount();
 new MutationObserver(records=>{
  if(records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&!n.matches?.('[data-ss-ref-guide]'))))schedule();
 }).observe(document.getElementById('app')||document.body,{childList:true,subtree:true});
 w.addEventListener('els-language-change',schedule);w.addEventListener('storage',e=>{if(e.key==='els-language')schedule()});
 document.addEventListener('ss-guided-derivation-updated',schedule);
 document.addEventListener('click',e=>{if(e.target?.closest?.('[data-nav],.nav button'))schedule()},true);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
w.SSReferenceGuidedLab=Object.freeze({chapter,lesson:lesson.id,refresh:schedule});
})(window);
