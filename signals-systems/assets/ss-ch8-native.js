/* Chapter 8 native standalone UI bridge: preserve original experiments and state. */
(function(){
'use strict';
const KEY='els-ss-lab-progress-v1';
const TOTAL=62;
const $=id=>document.getElementById(id);
const names=['Z-Transform & ROC','Right- vs Left-Sided Signals','Two-Sided ROC','Inverse Z: Partial Fractions','Poles & Frequency Response','FIR Zero Cancellation','BIBO Stability & ROC','IIR Sensor Smoothing'];
const namesKo=['Z 변환과 ROC','오른쪽·왼쪽 수열','양쪽 수열과 ROC','부분분수 역 Z 변환','극점과 주파수 응답','FIR 영점 상쇄','BIBO 안정성과 ROC','IIR 센서 평활화'];
function active(){return window.SSChapter8?.currentExperiment||1}
function stored(){try{const x=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(x)?x.filter(v=>typeof v==='string'):[]}catch{return[]}}
function updateProgress(){
 const saved=stored(),lab=active(),id='8:'+lab;
 const num=$('ss8-progress-count'),mark=$('ss8-mark-reviewed');
 const mode=window.ELSLanguage?.get?.()||'mixed';
 const pick=(en,ko)=>mode==='en'?en:mode==='ko'?ko:en+' / '+ko;
 if(num)num.textContent=pick('My Lab Progress','내 학습 진행도')+' · '+saved.filter(x=>/^[1-8]:[1-9]\d*$/.test(x)).length+'/'+TOTAL;
 if(mark){mark.textContent=saved.includes(id)?pick('Undo reviewed','학습 확인 취소'):pick('Mark lab reviewed','학습 확인');mark.setAttribute('aria-pressed',String(saved.includes(id)))}
}
/* Predict is a learning introduction, not a fixed-length prompt.
   Keep Background and Prediction separate from the 2/3 experiment row. */
const PREDICT=[
 {en:"A discrete exponential x[n] = aⁿu[n] decays when |a| < 1 and grows when |a| > 1. The Z-transform weights samples by z⁻ⁿ. Its region of convergence (ROC) contains values of z for which the infinite sum converges.",ko:"이산시간 지수신호 x[n] = aⁿu[n]은 |a| < 1이면 감쇠하고 |a| > 1이면 증가합니다. Z 변환은 각 표본에 z⁻ⁿ을 곱하여 합산하며, 무한급수가 수렴하는 z의 영역을 ROC라고 합니다.",qen:"As a changes, how do the sequence and ROC change? Under what condition does the ROC include the unit circle?",qko:"a의 크기가 변하면 수열과 ROC는 어떻게 달라질까요? ROC가 단위원을 포함하는 조건은 무엇일까요?"},
 {en:"One algebraic expression for H(z) can correspond to different impulse responses. Here a = 0.8 is fixed. A right-sided h[n] has ROC |z| > 0.8; a left-sided h[n] has ROC |z| < 0.8. Select each sequence and compare its summation limits, geometric-series expansion, and ROC.",ko:"동일한 대수식 H(z)라도 ROC에 따라 서로 다른 임펄스 응답을 나타낼 수 있습니다. 여기서는 a = 0.8로 고정합니다. 오른쪽 수열 h[n]의 ROC는 |z| > 0.8이고 왼쪽 수열의 ROC는 |z| < 0.8입니다. 두 수열을 각각 선택하여 합산 범위, 기하급수 전개, ROC를 비교하세요.",qen:"Why can two different impulse responses have the same algebraic H(z)? How do their summation limits and ROCs differ?",qko:"서로 다른 두 임펄스 응답이 어떻게 같은 대수식 H(z)를 가질 수 있을까요? 합산 범위와 ROC는 어떻게 다른가요?"},
 {en:"A two-sided sequence contains both right-sided and left-sided terms. Its Z-transform converges only where the two component ROCs overlap. The intersection can form an annulus between two poles.",ko:"양쪽 수열은 오른쪽 수열과 왼쪽 수열의 합으로 구성됩니다. 전체 Z 변환은 두 수열의 ROC가 겹치는 영역에서만 수렴하며, 그 교집합은 두 극점 사이의 고리 영역이 될 수 있습니다.",qen:"For 0 < a < 1 < b, what is the ROC of aⁿu[n] − bⁿu[−n−1]? Does it contain the unit circle?",qko:"0 < a < 1 < b일 때 aⁿu[n] − bⁿu[−n−1]의 ROC는 무엇인가요? 단위원을 포함하나요?"},
 {en:"To compute an inverse Z-transform, first factor the rational expression and find the partial-fraction coefficients. Then use the given ROC to choose a right-sided or left-sided inverse for each term. Determine A and B by equating the constant and z⁻¹ coefficients; do not memorize them.",ko:"역 Z 변환은 먼저 유리식을 인수분해하고 부분분수 계수를 구한 다음, 주어진 ROC에 따라 각 항의 오른쪽 또는 왼쪽 수열을 결정합니다. 상수항과 z⁻¹의 계수를 비교하여 A와 B를 직접 구해 보세요.",qen:"How do the two inverse-sequence directions change when the ROC moves from the exterior to an annulus and then to the interior?",qko:"ROC를 바깥쪽에서 고리형, 안쪽으로 바꾸면 두 부분분수항의 시간방향은 각각 어떻게 바뀌나요?",math:String.raw`\begin{aligned}X(z)&=\frac{1}{(1-az^{-1})(1-bz^{-1})}\\[5pt]&=\frac{A}{1-az^{-1}}+\frac{B}{1-bz^{-1}}\\[5pt]1&=A(1-bz^{-1})+B(1-az^{-1})\\A+B&=1,\quad bA+aB=0\\A&=-\frac{a}{b-a},\quad B=\frac{b}{b-a}\end{aligned}`},
 {en:"A causal first-order smoother has H(z) = (1−a)/(1−az⁻¹). For 0 < a < 1, increasing a makes its impulse response decay more slowly and changes the frequency response on the unit circle.",ko:"인과적 1차 평활 필터의 전달함수는 H(z) = (1−a)/(1−az⁻¹)입니다. 0 < a < 1에서 a가 증가하면 임펄스 응답의 감쇠가 느려지고 단위원에서의 주파수 응답도 달라집니다.",qen:"When a increases, what happens to the duration of h[n] and the attenuation of high frequencies?",qko:"a가 커지면 h[n]의 지속시간과 고주파 감쇠는 어떻게 변할까요?"},
 {en:"An N-point moving average adds N delayed input samples with equal weights. At certain digital frequencies, the corresponding phasors cancel, giving H(eʲΩ) = 0. These frequencies correspond to zeros on the unit circle.",ko:"N점 이동평균 필터는 N개의 지연된 입력 표본을 같은 가중치로 더합니다. 특정 디지털 주파수에서는 페이저 합이 0이 되어 H(eʲΩ) = 0이 되며, 해당 주파수는 단위원 위의 영점에 대응합니다.",qen:"For N = 4 and Ω = π/2, why do the four phasors cancel? Relate the output waveform, frequency-response notch, and unit-circle zero.",qko:"N = 4, Ω = π/2에서 네 페이저의 합이 왜 0이 될까요? 출력 파형, 주파수 응답의 notch, 단위원 영점을 연결해 보세요."},
 {en:"For an LTI system, BIBO stability requires the absolute sum Σ|h[n]| to converge. A causal impulse response is not necessarily stable. Examine how the partial sum S(M) changes with M and how its behavior relates to the ROC.",ko:"LTI 시스템의 BIBO 안정성을 위해서는 절대합 Σ|h[n]|이 수렴해야 합니다. 인과적 임펄스 응답이라고 해서 반드시 안정적인 것은 아닙니다. M이 증가할 때 부분합 S(M)이 어떻게 달라지는지, ROC와 어떻게 연결되는지 확인하세요.",qen:"For a = 0.8 and a = 1.2, which of the causal or anti-causal sequences has a convergent absolute sum? Verify using increasing M.",qko:"a = 0.8과 a = 1.2에서 인과·비인과 수열 중 절대합이 수렴하는 것은 무엇인가요? M을 증가시키며 확인하세요."},
 {en:"A digital sensor smoother uses y[n] = ay[n−1] + (1−a)x[n]. The delay y[n−1] represents the stored state from the previous sample. Changing a trades faster tracking for greater noise suppression. The simulated sensor signal changes level at n = 12.",ko:"디지털 센서 평활 필터는 y[n] = ay[n−1] + (1−a)x[n]을 사용합니다. y[n−1]은 직전 표본의 저장된 상태를 뜻합니다. a를 변경하면 변화 추적 속도와 잡음 억제 성능 사이의 관계를 확인할 수 있습니다. 모의 센서 신호는 n = 12에서 값이 변합니다.",qen:"Compare a = 0.9 with a = 0.3. Which one better suppresses high-frequency noise, and which one responds faster to the step?",qko:"a = 0.9와 a = 0.3을 비교하면 어느 쪽이 고주파 잡음을 더 억제하고, 어느 쪽이 계단 변화에 더 빠르게 반응할까요?"}
];

function localizeChrome(){
 const mode=window.ELSLanguage?.get?.()||'mixed';
 const pick=(en,ko)=>mode==='en'?en:mode==='ko'?ko:en+' / '+ko;
 const fields=[
  ['.ss8-sidebar-title','LEARNING EXPERIMENTS','학습 주제'],
  ['.ss8-chapter-lead .eyebrow','INTERACTIVE EXPERIMENT','대화형 실습'],
  ['.ss8-key-label','KEY RELATION','핵심 관계식'],
  ['.ss8-stage-observe .hint','Axes and units are labeled. ROC boundaries are excluded.','좌표축과 단위를 표시합니다. ROC 경계는 포함하지 않습니다.'],
  ['.ss8-derivation .deriv-top .eyebrow','STEP-BY-STEP MATH','단계별 수식 유도'],
  ['.ss8-derivation .deriv-top h3','Guided Derivation','수식 유도'],
  ['.ss8-interpret .reading .eyebrow','GRAPH INTERPRETATION','그래프 해석'],
  ['.ss8-interpret .reading h3','What does this graph mean?','이 그래프가 의미하는 것은?'],
  ['.ss8-interpret #check > b','CHECK YOURSELF','이해도 확인'],
  ['#check-toggle','Show / Hide answer','정답 보기 / 숨기기'],
  ['#prev','Previous step','이전 단계'],
  ['#next','Next step','다음 단계'],
  ['#reset','Reset','초기화'],
  ['.ss8-progress > small','Self-reported progress; not a grade','학습자가 표시한 진행도이며 성적이 아닙니다'],
  ['.foot','Learning model; all calculations run in your browser.','교육용 모델이며 계산은 브라우저에서 실행됩니다.']
 ];
 for(const [selector,en,ko] of fields){
  const node=document.querySelector(selector);
  if(node)node.textContent=pick(en,ko);
 }
 const all=$('all');
 if(all){const expanded=!!document.querySelector('#step-num')?.textContent?.includes('All');
  all.textContent=pick(expanded?'Show one step':'Reveal all steps',expanded?'한 단계만 보기':'모든 단계 보기');
 }
}
function refresh(){
 const lab=active();
 document.querySelectorAll('#nav [data-exp]').forEach((button,i)=>{
  const yes=i+1===lab;
  button.classList.toggle('active',yes);
  button.setAttribute('aria-current',String(yes));
  button.setAttribute('aria-label','Lesson 8.'+(i+1)+' '+names[i]);
  const text=button.firstChild;
  if(text&&text.nodeType===Node.TEXT_NODE)text.textContent='';
  if(!button.querySelector('.ss8-lab-number')){
   const span=document.createElement('span');span.className='ss8-lab-number';span.textContent=String(i+1).padStart(2,'0');
   button.prepend(span);
   const title=document.createElement('span');title.className='ss8-lab-label';
   const heading=document.createElement('strong');heading.textContent=names[i];
   const topic=button.querySelector('small');
   title.appendChild(heading);if(topic)title.appendChild(topic);
   button.appendChild(title);
  }
  const navLabel=button.querySelector('.ss8-lab-label strong');
  if(navLabel){const langNow=window.ELSLanguage?.get?.()||'mixed';navLabel.textContent=langNow==='ko'?namesKo[i]:langNow==='en'?names[i]:names[i]+' / '+namesKo[i]}
 });
 const lang=window.ELSLanguage?.get?.()||'mixed';
 const stageTitles=[
  ['.ss8-stage-predict','Predict','예측','Think before changing parameters','변수를 바꾸기 전에 예상하기'],
  ['.ss8-stage-change','Change','변경','Adjust one parameter','변수 하나 조절하기'],
  ['.ss8-stage-observe','Observe','관찰','Compare signals and the z-plane','신호와 z-평면 비교하기'],
  ['.ss8-stage-explain','Explain','설명','Derivation and graph interpretation','수식 유도와 그래프 해석']
 ];
 for(const [selector,en,ko,enHint,koHint] of stageTitles){
  const target=document.querySelector(selector+' .ss8-stage-head > span:last-child');
  if(target){
   const heading=lang==='en'?en:lang==='ko'?ko:en+' / '+ko;
   const hint=lang==='en'?enHint:lang==='ko'?koHint:enHint+' / '+koHint;
   target.innerHTML=heading+' <small>'+hint+'</small>';
  }
 }
 const heading=$('title'),prompt=$('ss8-predict-question');
 if(prompt){
  const p=PREDICT[lab-1],mode=window.ELSLanguage?.get?.()||'mixed';
  const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const prose=(en,ko)=>window.SSContentModel.authored(en,ko,mode);
  prompt.innerHTML=p?'<div class="ss8-predict-background"><strong>'+(mode==='en'?'Background':mode==='ko'?'학습 배경':'Background / 학습 배경')+'</strong>'+prose(p.en,p.ko)+(p.math?'<div class="ss8-latex" data-latex="'+esc(p.math)+'"></div>':'')+'</div><div class="ss8-predict-task"><strong>'+(mode==='en'?'Predict':mode==='ko'?'먼저 예측해 보세요':'Predict / 먼저 예측해 보세요')+'</strong>'+prose(p.qen,p.qko)+'</div>':'';
 }
 updateProgress();
 localizeChrome();
 try{history.replaceState(null,'',location.pathname+location.search+'#lab='+lab)}catch(_){}
 document.dispatchEvent(new CustomEvent('ss-ch8-experiment-change',{detail:{lesson:lab}}));
}
function setup(){
 const nav=$('nav');
 if(!nav||!window.SSChapter8)return;
 const observer=new MutationObserver(()=>queueMicrotask(refresh));
 observer.observe(nav,{childList:true,subtree:false});
 const mark=$('ss8-mark-reviewed');
 if(mark)mark.addEventListener('click',()=>{
  const id='8:'+active(),saved=stored(),next=saved.includes(id)?saved.filter(x=>x!==id):saved.concat(id);
  try{localStorage.setItem(KEY,JSON.stringify(next))}catch(_){}
  updateProgress();
 });
 if(window.ELSLanguage){
  window.ELSLanguage.bindSelect($('ss8-language-picker'));
  window.ELSLanguage.subscribe(mode=>{document.documentElement.dataset.elsLanguage=mode;refresh()});
 }
 window.addEventListener('storage',e=>{if(e.key===KEY)updateProgress()});
 document.addEventListener('ss-ch8-content-rendered',()=>queueMicrotask(localizeChrome));
 const initial=Number((location.hash.match(/lab=(\d+)/)||[])[1]);
 if(initial>=1&&initial<=8&&initial!==1)window.SSChapter8.openExperiment(initial);
 refresh();
 window.__ss8Native={get ready(){return !!document.querySelector('.ss8-shell')&&nav.querySelectorAll('button').length===8},
 get current(){return active()},get count(){return 8},get iframeCount(){return document.querySelectorAll('iframe').length}};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
})();