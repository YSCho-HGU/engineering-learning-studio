/* Lesson-specific self-study actions for S&S Chapters 1-8.
 * Augments existing Guided Lab content without modifying graph data or controls.
 */
(function(w){
'use strict';
const tasks={"1":[["Change the sampling interval Tₛ only; keep the analog signal fixed.","표본 간격 Tₛ만 바꾸고 아날로그 신호는 그대로 두세요.","Compare sample positions with the unchanged continuous curve.","연속시간 곡선은 그대로인데 표본 위치만 달라지는지 비교하세요."],["Narrow the impulse approximation while keeping its area in view.","임펄스 근사의 폭을 줄이면서 면적을 확인하세요.","Check whether its height grows while its area remains constant.","높이는 커지지만 면적은 일정하게 유지되는지 살펴보세요."],["Change a and then b in y(t)=x(at+b), one at a time.","y(t)=x(at+b)에서 a와 b를 한 번에 하나씩 변경하세요.","Track the same characteristic point to separate reversal, scaling and shifting.","동일한 특징점의 위치를 추적해 반전·축척·이동을 구분하세요."],["Vary Ω while observing the sample index n, not physical time.","실제 시간 대신 표본 인덱스 n을 기준으로 Ω를 바꿔 보세요.","Check whether the sequence repeats at an integer number of samples.","정수 개 표본마다 수열이 반복되는지 확인하세요."],["Increase the observation half-width T without changing the signal.","신호는 유지하고 관측 반폭 T만 늘려 보세요.","Compare the accumulated energy with average power as T grows.","T가 커질 때 누적 에너지와 평균 전력의 차이를 비교하세요."],["Test linearity and time invariance separately with the same input.","동일한 입력으로 선형성과 시간 불변성을 각각 검사하세요.","The two calculation paths must coincide for each property being tested.","검사 중인 성질마다 두 계산 경로가 일치하는지 확인하세요."],["Switch between the original, even and odd components.","원래 신호, 짝성분, 홀성분을 차례로 비교하세요.","Verify symmetry and that the two components add back to x(t).","대칭성을 확인하고 두 성분을 합하면 x(t)가 되는지 검산하세요."],["Choose one operation while leaving the input signals unchanged.","입력 신호는 고정한 채 연산 하나를 선택하세요.","Link changes in the output waveform to the selected operation and units.","출력 파형의 변화가 선택한 연산과 단위에 어떻게 연결되는지 설명하세요."],["Vary sampling rate or noise independently in the sensor-to-ADC chain.","센서부터 ADC까지의 과정에서 표본화율 또는 잡음을 하나씩 바꾸세요.","Distinguish changes caused by sampling from those caused by measurement noise.","표본화 때문인 변화와 측정 잡음 때문인 변화를 구분하세요."]],"2":[["Select one input index k; hold the impulse response fixed.","임펄스 응답은 고정하고 입력 인덱스 k 하나를 선택하세요.","Separate the highlighted x[k]h[n−k] contribution from total y[n].","강조된 x[k]h[n−k] 한 항과 전체 y[n]을 구분하세요."],["Fix output n; advance the product-by-product calculation.","출력 인덱스 n을 고정하고 곱 항을 하나씩 더해 보세요.","Watch the running sum approach the final y[n] value.","누적 합이 최종 y[n]에 도달하는 과정을 관찰하세요."],["Change only the starting index of one finite sequence.","한 유한 수열의 시작 인덱스만 바꿔 보세요.","Predict the new output start and end before checking the plot.","그래프 확인 전에 출력 시작·끝 인덱스를 예측하세요."],["Move output time t across the two rectangular pulses.","두 사각 펄스에 대해 출력 시각 t를 이동하세요.","Compare the overlap length with the convolution integral.","겹침 길이와 컨벌루션 적분값을 비교하세요."],["Change one exponential decay coefficient while holding the other fixed.","한 지수 감쇠 계수만 바꾸고 다른 계수는 고정하세요.","Compare the moving integration region with the resulting y(t).","이동하는 적분 구간과 결과 y(t)를 연결해 보세요."],["Change the RC time constant τ with pulse duration fixed.","펄스 길이를 고정하고 RC 시정수 τ만 바꾸세요.","Compare charging and discharging with the predicted response speed.","충전·방전 속도를 예측한 응답과 비교하세요."],["Increase moving-average length M one step at a time.","이동평균 길이 M을 한 단계씩 늘려 보세요.","Check both noise reduction and the response delay.","잡음 감소뿐 아니라 응답 지연도 함께 관찰하세요."],["Select cascade and parallel connections using identical component systems.","같은 구성 시스템으로 직렬 연결과 병렬 연결을 비교하세요.","Check whether the equivalent impulse response reproduces the stage-by-stage output.","등가 임펄스 응답으로 단계별 출력이 재현되는지 확인하세요."],["Change the impulse-response family; inspect negative indices first.","임펄스 응답 종류를 바꾸고 음의 인덱스를 먼저 확인하세요.","Judge causality from h[n] and stability from the sum of |h[n]| separately.","인과성은 h[n]의 지지구간으로, 안정성은 |h[n]|의 합으로 따로 판단하세요."]],"3":[["Change only the second harmonic amplitude, then its phase.","2차 고조파의 진폭과 위상을 순서대로 따로 변경하세요.","Compare waveform shape with the magnitudes of a₂ and a₋₂.","시간 파형과 a₂, a₋₂의 크기를 비교하세요."],["Vary τ/T while keeping the period fixed.","주기 T를 고정하고 듀티비 τ/T를 바꿔 보세요.","Read a₀ and coefficient zeros; negative coefficients are not negative magnitudes.","a₀와 계수 영점을 확인하고, 음의 계수를 음의 크기로 해석하지 마세요."],["Add odd harmonics to the square-wave partial sum.","구형파 부분합에 홀수 고조파를 추가하세요.","Separate overshoot height from the shrinking width of oscillations near the jump.","불연속점 주변에서 오버슈트의 높이와 진동 구간의 폭을 구분하세요."],["Change the pulse time shift t₀ without changing its shape.","펄스 모양은 고정하고 시간 이동 t₀만 변경하세요.","Check whether coefficient magnitudes remain fixed while phase changes.","계수의 크기는 유지되고 위상만 달라지는지 확인하세요."],["Change N while studying both time samples and DTFS coefficients.","주기 N을 바꾸면서 시간 수열과 DTFS 계수를 함께 살펴보세요.","Distinguish n-periodicity of x[n] from k-periodicity of the coefficients.","x[n]의 n축 주기성과 계수의 k축 주기성을 구분하세요."],["Vary the RC time constant without changing the input harmonics.","입력 고조파는 그대로 두고 RC 시정수만 조절하세요.","Compare attenuation and phase shift across the harmonic frequencies.","각 고조파 주파수에서 감쇠와 위상 변화를 비교하세요."],["Change x(0) at only one instant, then vary the partial-sum order.","한 시점의 x(0)을 바꾼 다음 부분합 항 수를 변경하세요.","Check why CTFS coefficients and the midpoint limit do not depend on that single-point value.","CTFS 계수와 중간값 수렴이 한 점의 값에 영향을 받지 않는 이유를 설명하세요."]],"4":[["Increase repetition period T with pulse width τ fixed.","펄스 폭 τ는 고정하고 반복 주기 T를 늘리세요.","Compare the spacing Δω of T aₖ samples with the unchanged CTFT curve.","T aₖ 표본 간격 Δω와 변하지 않는 CTFT 곡선을 비교하세요."],["Widen the rectangular pulse while keeping amplitude fixed.","펄스 진폭을 고정하고 폭을 넓혀 보세요.","Check the DC value and the movement of the first sinc zeros.","DC 값과 첫 번째 sinc 영점의 위치가 어떻게 달라지는지 확인하세요."],["Increase decay rate α one step at a time.","지수 감쇠율 α를 한 단계씩 높여 보세요.","Compare a narrower time waveform with a broader normalized spectrum.","시간 파형이 좁아질수록 정규화한 스펙트럼이 넓어지는지 비교하세요."],["Adjust time shift t₀, then pulse width τ, separately.","시간 이동 t₀와 펄스 폭 τ를 각각 따로 조절하세요.","Determine which changes phase and which changes spectral width.","위상 변화와 스펙트럼 폭 변화를 각각 일으키는 변수를 찾으세요."],["Inspect X(jω) and |X(jω)| at the same frequencies.","동일한 주파수에서 X(jω)와 |X(jω)|를 비교하세요.","Distinguish negative real transform values from nonnegative magnitude.","음의 실수 변환값과 항상 0 이상인 크기를 구분하세요."],["Change only the RC time constant with the same input pulse.","같은 입력 펄스에서 RC 시정수만 변경하세요.","Connect time-domain smoothing with attenuation in Y(jω)=H(jω)X(jω).","시간영역 평활화와 Y(jω)=H(jω)X(jω)의 주파수별 감쇠를 연결하세요."],["Change carrier angular frequency ωc while keeping the pulse fixed.","펄스는 고정하고 반송파 각주파수 ωc만 변경하세요.","Track both spectral copies moving symmetrically to ±ωc.","±ωc로 대칭 이동하는 두 스펙트럼 복사본을 관찰하세요."],["Change Δt and observation duration separately.","표본 간격 Δt와 관측 구간 길이를 각각 바꿔 보세요.","Distinguish numerical integration error from truncation error.","수치 적분 오차와 관측 구간 절단 오차를 구분하세요."]],"5":[["Set σ to positive, zero and negative values in turn.","σ를 양수, 0, 음수로 차례로 설정하세요.","Compare the weighted signal's decay with whether its integral converges.","가중 신호의 감쇠와 적분 수렴 여부를 연결하세요."],["Switch between right- and left-sided signals at the same pole.","같은 극점에서 우측 신호와 좌측 신호를 전환하세요.","Compare time support and ROC; the rational expression alone is insufficient.","시간영역 지지구간과 ROC를 비교하고 대수식만으로는 충분하지 않음을 확인하세요."],["Choose one transform pair and identify its nonzero time interval.","변환쌍 하나를 선택하고 신호가 0이 아닌 시간 구간을 찾으세요.","Trace how the integral limits determine the transform and ROC.","적분 구간이 변환식과 ROC를 결정하는 과정을 확인하세요."],["Apply time delay and exponential weighting separately.","시간 지연과 지수 가중을 따로 적용하세요.","Observe which operation shifts poles and the ROC.","어느 연산이 극점과 ROC를 이동시키는지 비교하세요."],["Keep the rational expression fixed and switch the ROC.","유리식은 고정하고 ROC만 바꿔 보세요.","Identify each partial-fraction term's time direction.","각 부분분수 항이 어느 시간 방향의 신호가 되는지 확인하세요."],["Move a pole while checking the causal ROC.","인과적 ROC를 고려하면서 극점을 이동하세요.","Determine BIBO stability from the ROC and imaginary-axis inclusion.","ROC의 허수축 포함 여부로 BIBO 안정성을 확인하세요."],["Change RC time constant τ and predict the pole's position.","RC 시정수 τ를 바꾸기 전에 극점 위치를 예측하세요.","Compare the pole movement with charging speed and cutoff frequency.","극점 이동을 충전 속도와 차단 주파수에 연결하세요."],["Vary damping ratio ζ with natural frequency fixed.","고유진동수를 고정하고 감쇠비 ζ를 조절하세요.","Compare overshoot, oscillation and settling behavior.","오버슈트·진동·정착 특성을 각각 비교하세요."]],"6":[["Change Ω by 2π while retaining integer sample positions.","정수 표본 위치는 유지하고 Ω를 2π만큼 바꿔 보세요.","Check why the DT sequence is identical despite a different analog frequency.","아날로그 주파수가 달라도 DT 수열이 같은 이유를 확인하세요."],["Select one elementary sequence and inspect its DTFT.","기본 수열 하나를 선택한 뒤 DTFT를 살펴보세요.","Relate the summation definition to the magnitude and phase at Ω=0.","합의 정의를 Ω=0에서의 크기·위상과 연결하세요."],["Increase delay while keeping the original sequence unchanged.","원래 수열을 유지하고 지연량만 늘려 보세요.","Compare unchanged magnitude with added linear phase.","변하지 않는 크기와 추가되는 선형 위상을 비교하세요."],["Vary the moving-average tap count M and digital frequency Ω.","이동평균 탭 수 M과 디지털 주파수 Ω를 차례로 바꾸세요.","Check the vector sum of rotating phasors at cancellation frequencies.","상쇄 주파수에서 회전하는 페이저의 벡터 합을 확인하세요."],["Increase the moving-average length for the same noisy signal.","같은 잡음 신호에 대해 이동평균 길이를 늘려 보세요.","Compare interference suppression with distortion of desired components and delay.","간섭 성분 억제, 유효 성분 왜곡, 지연을 함께 확인하세요."],["Compare bin-aligned and nonaligned tones, then apply Hann and zero padding separately.","DFT bin에 맞는 주파수와 맞지 않는 주파수를 비교한 뒤 Hann 윈도와 영점 채우기를 따로 적용하세요.","Distinguish leakage sidelobes from finer frequency-grid interpolation.","누설에 의한 사이드로브와 주파수 표시 격자의 촘촘함을 구분하세요."]],"7":[["Change fₛ with the analog frequency f fixed.","아날로그 주파수 f를 고정하고 표본화 주파수 fₛ만 바꾸세요.","Compare fixed-time sample spacing with the DT sequence frequency.","고정된 시간축의 표본 간격과 DT 수열 주파수를 비교하세요."],["Move fₛ toward twice the signal bandwidth B.","fₛ를 신호 대역폭 B의 두 배에 가깝게 줄여 보세요.","Observe when neighboring spectral replicas begin to overlap.","인접 스펙트럼 복사본이 언제 겹치기 시작하는지 확인하세요."],["Choose frequencies whose samples coincide under the selected fₛ.","선택한 fₛ에서 표본이 같아지는 서로 다른 주파수를 비교하세요.","The analog curves differ; check the sample dots themselves.","아날로그 곡선은 다르므로 표본 점이 일치하는지 직접 확인하세요."],["Keep the sample rate fixed and compare finite sinc reconstruction.","표본화 주파수를 고정하고 유한 sinc 복원 결과를 비교하세요.","Identify where boundary approximation error remains.","관측 구간 끝에서 남는 근사 오차를 찾아보세요."],["Change pre-ADC interference attenuation while keeping fₛ fixed.","fₛ를 고정하고 ADC 이전 간섭 성분 감쇠량을 바꿔 보세요.","Check whether reducing the high-frequency interference prevents its low-frequency alias.","고주파 간섭을 줄였을 때 저주파 앨리어스도 줄어드는지 확인하세요."],["Change only ADC bit depth at a fixed sampling rate.","표본화율은 고정하고 ADC 비트 수만 바꾸세요.","Observe amplitude quantization error without changing sample times.","표본 시각은 유지되면서 진폭 양자화 오차만 달라지는지 살펴보세요."],["Compare DAC's held staircase with the sinc-based approximation.","DAC의 계단형 유지 출력과 sinc 기반 복원 근사를 비교하세요.","Explain why ZOH is not the same as ideal bandlimited reconstruction.","ZOH가 이상적인 대역제한 복원과 다른 이유를 설명하세요."]],"8":[["Change a in the causal exponential x[n]=aⁿu[n].","인과 지수수열 x[n]=aⁿu[n]에서 a를 조절하세요.","Compare decay or growth in time with the pole location and exterior ROC.","시간영역 감쇠·증가를 극점 위치와 외부 ROC에 연결하세요."],["Switch the right-sided and left-sided impulse responses.","우측과 좌측 임펄스 응답을 번갈아 선택하세요.","Compare sums and ROCs before declaring the inverse transform unique.","역변환을 단정하기 전에 합의 범위와 ROC를 비교하세요."],["Move the inner and outer pole radii separately.","안쪽·바깥쪽 극점 반경을 각각 따로 조절하세요.","Check whether the annular ROC remains nonempty.","고리형 ROC가 비어 있지 않은지 확인하세요."],["Choose one ROC before inverting each partial-fraction term.","각 부분분수 항을 역변환하기 전에 ROC부터 선택하세요.","Verify that the reconstructed terms obey the selected ROC.","복원된 각 항이 선택한 ROC 조건을 만족하는지 확인하세요."],["Move the causal one-pole filter's pole toward the unit circle.","인과적 1차 필터의 극점을 단위원 쪽으로 옮겨 보세요.","Connect longer impulse-response decay with a sharper frequency response.","임펄스 응답의 느린 감쇠와 주파수 응답의 변화를 연결하세요."],["Vary moving-average length N and the input frequency Ω.","이동평균 길이 N과 입력 주파수 Ω를 각각 변경하세요.","Match time-domain cancellation with frequency notches and unit-circle zeros.","시간영역 상쇄를 주파수 응답의 영점·단위원 영점과 연결하세요."],["Switch support direction, then adjust pole radius a.","수열이 존재하는 방향을 바꾼 뒤 극점 반경 a를 조절하세요.","Judge BIBO stability from the absolute sum of h[n], not pole location alone.","극점 위치만 보지 말고 h[n]의 절댓값 합으로 BIBO 안정성을 판단하세요."],["Increase smoothing pole a while keeping sensor input fixed.","센서 입력을 고정하고 평활화 극점 a를 높여 보세요.","Compare noise reduction and the delay of a step response.","잡음 감소와 계단 응답의 지연을 비교하세요."]]};
const ch=Number(document.documentElement.dataset.ssFoundationChapter||location.pathname.match(/chapter([1-8])\.html/)?.[1]||0);
if(!tasks[ch])return;
const ids5=['weight','roc','pairs','props','inverse','stability','rc','second'];
const ids6=['periodic','pairs','phase','phasor','filter','fft'];
function activeIndex(){
 if(ch===1){const node=document.querySelector('[data-exp][aria-current="page"]');return node?Number(node.dataset.exp)-1:0}
 if(ch<=4){const node=document.querySelector('[data-nav][aria-current="page"]');return node?Number(node.dataset.nav):0}
 if(ch===5)return Math.max(0,ids5.indexOf(w.__laplaceVisualLab?.active));
 if(ch===6)return Math.max(0,ids6.indexOf(w.__dtftApp?.active));
 if(ch===7)return Math.max(0,(w.SSChapter7?.currentExperiment||1)-1);
 return Math.max(0,(w.SSChapter8?.currentExperiment||1)-1);
}
const targets={
 1:['#controls','#plots'],2:['#labControls','.charts'],3:['#labControls','.charts'],4:['#labControls','.charts'],
 5:['.controlgrid','.plots'],6:['.controls .control-grid','.charts'],7:['#controls','#plots'],8:['#controls','#plots']
};
const language=()=>w.SSContentModel?.mode?.()||'mixed';
const pair=(en,ko)=>w.SSContentModel?.pair(en,ko)||en+' · '+ko;
function show(root,role,words){
 if(!root)return;
 const id='ss-coach-'+role;
 let card=root.parentElement?.querySelector(':scope > [data-ss-coach="'+id+'"]');
 if(!card){
  card=document.createElement('p');
  card.dataset.ssCoach=id;
  card.className='ss-coach-note';
  root.insertAdjacentElement('afterend',card);
 }
 const heading=role==='action'?pair('Try this:','이렇게 조절해 보세요:'):pair('Look for:','여기를 관찰하세요:');
 const statement=pair(words[0],words[1]);
 const value=heading+' '+statement;
 if(card.textContent!==value)card.textContent=value;
}
function equationScrollCue(){
 if(ch>4||!matchMedia('(max-width:650px)').matches)return;
 const formula=document.getElementById('formula');
 if(!formula)return;
 const needed=formula.scrollWidth>formula.clientWidth+8;
 let cue=formula.parentElement?.querySelector(':scope > .ss-equation-swipe-hint');
 if(needed){
  formula.setAttribute('tabindex','0');
  formula.setAttribute('aria-label',pair('Scrollable equation, swipe sideways to read','좌우로 밀어 전체 수식 읽기'));
  if(!cue){cue=document.createElement('p');cue.className='ss-equation-swipe-hint';formula.insertAdjacentElement('afterend',cue);}
  const label=pair('↔ Swipe sideways to read the full equation','↔ 수식을 좌우로 밀어 끝까지 확인하세요');
  if(cue.textContent!==label)cue.textContent=label;
 }else if(cue){cue.remove();}
}
function refresh(){
 const index=activeIndex(),item=tasks[ch][index];
 if(!item)return;
 const [change,observe]=targets[ch].map(sel=>document.querySelector(sel));
 if(change)show(change,'action',item.slice(0,2));
 if(observe)show(observe,'observe',item.slice(2,4));
 equationScrollCue();
}
const css=document.createElement('style');
css.textContent='.ss-coach-note{margin:8px 0 12px;padding:8px 10px;border:1px solid var(--els-border,#b9cbd4);border-radius:8px;background:var(--els-surface-alt,rgba(134,158,172,.09));color:var(--els-ink,inherit);font-size:0.94em;line-height:1.55;overflow-wrap:anywhere}.ss-coach-note:last-child{margin-bottom:10px}@media(max-width:640px){.ss-coach-note{padding:8px 9px;line-height:1.6}}';
css.textContent+='\n.ss-equation-swipe-hint{margin:5px 0 10px!important;color:var(--els-muted,#77909f)!important;font-size:11px!important;line-height:1.5!important;text-align:right!important;}';
document.head.appendChild(css);
let queued=false;
function queue(){if(queued)return;queued=true;queueMicrotask(()=>{queued=false;refresh()})}
function start(){
 refresh();
 // Chapters 2-4 replace the entire app (including <main>) on navigation.
 // Observe the stable body instead of an ephemeral main element.
 const body=document.body;
 const observer=new MutationObserver(muts=>{
  if(muts.every(m=>[...m.addedNodes,...m.removedNodes].every(n=>n.nodeType===1&&n.matches?.('[data-ss-coach]'))))return;
  queue();
 });
 observer.observe(body,{childList:true,subtree:true});
 w.addEventListener('els-language-change',queue);
 w.addEventListener('storage',e=>{if(e.key==='els-language')queue()});
 document.addEventListener('ss-advanced-live-update',queue);
 document.addEventListener('ss-ch8-content-rendered',queue);
 document.addEventListener('ss-ch7-experiment-change',queue);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);
else start();
w.SSGuidedLearningPrompts=Object.freeze({chapter:ch,count:tasks[ch].length,refresh:queue});
})(window);
