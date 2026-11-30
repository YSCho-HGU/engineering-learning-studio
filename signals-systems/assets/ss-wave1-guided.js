/* Wave 1: 23 lesson-specific concept checks and transfer prompts.
 * Progressive enhancement. No mutation of the numerical models, controls, or plots.
 */
(function(w){
'use strict';
const ch=Number(location.pathname.match(/chapter([123])\.html/)?.[1]||0);
if(!ch)return;
const rows={
1:[
[['Sampling interval vs physical signal','표본 간격과 물리 신호'],['Changing Tₛ changes sample positions, not the original continuous-time waveform.','Tₛ의 변화는 표본 위치만 바꾸며 원래 연속시간 파형은 바꾸지 않습니다.'],['For x(t)=cos(2πt), what is x[2] when Tₛ=0.25 s?','x(t)=cos(2πt), Tₛ=0.25초일 때 x[2]는?'],[['1','1'],['−1','−1'],['0','0']],1,['x[2]=cos(2π·2·0.25)=cos(π)=−1.','x[2]=cos(2π·2·0.25)=cos(π)=−1입니다.']],
[['Impulse area is not its height','임펄스 근사의 면적과 높이 구분'],['A unit-area rectangular impulse approximation becomes taller as its width decreases.','면적이 1인 사각 임펄스 근사는 폭이 좁아질수록 높이가 커집니다.'],['A unit-area rectangular pulse has width ε=0.2 s. What is its height?','폭 ε=0.2초인 면적 1의 사각 펄스 높이는?'],[['0.2','0.2'],['1','1'],['5','5']],2,['Height=1/ε=5; area=5·0.2=1.','높이=1/ε=5이고 면적=5·0.2=1입니다.']],
[['Track a feature through time mapping','시간 변환에서 특징점 추적'],['For y(t)=x(at+b), a feature at original argument τ appears where at+b=τ.','y(t)=x(at+b)에서 원래 특징점 τ의 새 위치는 at+b=τ로 결정됩니다.'],['For y(t)=x(2t−2), where does a feature at τ=0 appear?','y(t)=x(2t−2)에서 원래 τ=0의 특징점은 어디에 나타날까요?'],[['t=−1','t=−1'],['t=1','t=1'],['t=2','t=2']],1,['2t−2=0 gives t=1; the factor 2 also compresses the time axis.','2t−2=0이므로 t=1입니다. 계수 2는 시간축을 압축합니다.']],
[['Integer-period condition','정수 주기의 조건'],['DT periodicity requires ΩN=2πm for integers N>0 and m.','DT 주기성은 양의 정수 N과 정수 m에 대해 ΩN=2πm이 성립해야 합니다.'],['For x[n]=cos(2πn/3), what is its fundamental period N?','x[n]=cos(2πn/3)의 기본 주기 N은?'],[['3','3'],['2π/3','2π/3'],['6π','6π']],0,['A shift of 3 samples changes the argument by 2π; N=3.','3표본을 이동하면 위상이 2π만큼 변하므로 N=3입니다.']],
[['Finite-window power vs infinite-time classification','유한 관측 전력과 무한시간 분류'],['A bounded periodic sinusoid has infinite total energy and finite nonzero average power.','유계 주기 정현파는 총에너지가 무한대이지만 평균 전력은 유한한 양수입니다.'],['What is the infinite-time average power of x(t)=cos(2πt)?','x(t)=cos(2πt)의 무한시간 평균 전력은?'],[['0','0'],['1/2','1/2'],['∞','∞']],1,['The time average of cos² is 1/2, though its total energy diverges.','cos²의 시간 평균은 1/2이며 총에너지는 발산합니다.']],
[['Linearity test at zero input','영입력을 통한 선형성 검사'],['A linear system must satisfy T{0}=0 before testing more general superpositions.','선형 시스템이라면 중첩성을 검사하기 전에 T{0}=0을 만족해야 합니다.'],['Is T{x(t)}=x(t)+1 linear?','T{x(t)}=x(t)+1은 선형일까요?'],[['Yes','예'],['No: T{0}=1','아니요: T{0}=1'],['Only for sinusoids','정현파에 대해서만']],1,['A nonzero zero-input response violates homogeneity; this system is not linear.','영입력 응답이 0이 아니므로 동차성을 위배해 비선형입니다.']],
[['Even and odd parts reconstruct the original','짝·홀 성분으로 원래 신호 복원'],['xₑ(t)=(x(t)+x(−t))/2 and xₒ(t)=(x(t)−x(−t))/2.','xₑ(t)=(x(t)+x(−t))/2, xₒ(t)=(x(t)−x(−t))/2입니다.'],['For x(t)=2+t, what is xₒ(t)?','x(t)=2+t일 때 홀성분 xₒ(t)는?'],[['2','2'],['t','t'],['2+t','2+t']],1,['(x(t)−x(−t))/2=(2+t−(2−t))/2=t.','(x(t)−x(−t))/2=(2+t−(2−t))/2=t입니다.']],
[['Operations change both shape and units','신호 연산에 따른 파형과 단위 변화'],['Differentiation emphasizes rapid changes; integration accumulates signal area.','미분은 빠른 변화를 강조하고 적분은 신호의 면적을 누적합니다.'],['If x(t)=sin(2t), what is dx/dt?','x(t)=sin(2t)일 때 dx/dt는?'],[['cos(2t)','cos(2t)'],['2cos(2t)','2cos(2t)'],['−2cos(2t)','−2cos(2t)']],1,['The chain rule gives d sin(2t)/dt=2cos(2t).','연쇄법칙에 따라 d sin(2t)/dt=2cos(2t)입니다.']],
[['Sampling and analog alias interpretation','표본화와 아날로그 앨리어싱 구분'],['A sampler observes discrete values; different analog tones can yield the same sample sequence.','표본화는 이산 표본을 관찰하므로 서로 다른 아날로그 주파수가 같은 표본열을 만들 수 있습니다.'],['At fₛ=100 Hz, a 60 Hz cosine produces the same samples as which lower-frequency cosine?','fₛ=100 Hz일 때 60 Hz 코사인과 같은 표본을 만드는 낮은 코사인 주파수는?'],[['20 Hz','20 Hz'],['40 Hz','40 Hz'],['60/100 Hz','60/100 Hz']],1,['cos(2π·60n/100)=cos(2π·40n/100) for integer n.','정수 n에서 cos(2π·60n/100)=cos(2π·40n/100)입니다.']]
],
2:[
[['Impulse response as a shifted contribution','임펄스 응답의 이동 기여'],['An input impulse at k=k₀ produces a shifted h[n−k₀].','k=k₀의 입력 임펄스는 h[n−k₀]의 이동 응답을 만듭니다.'],['If x[n]=δ[n−2], what is the output of an LTI system with impulse response h[n]?','x[n]=δ[n−2]인 LTI 시스템의 출력은?'],[['h[n+2]','h[n+2]'],['h[n−2]','h[n−2]'],['2h[n]','2h[n]']],1,['Use y[n]=Σₖδ[k−2]h[n−k]=h[n−2].','y[n]=Σₖδ[k−2]h[n−k]=h[n−2]입니다.']],
null,
[['Output support follows interval addition','출력 범위는 구간 합으로 결정'],['For nonzero finite supports [a,b] and [c,d], possible convolution support lies in [a+c,b+d].','유한 신호의 지지구간이 [a,b], [c,d]라면 컨벌루션의 가능한 범위는 [a+c,b+d]입니다.'],['Two sequences start at n=0 and have lengths 3 and 4. What is the possible output length?','n=0에서 시작하고 길이가 3, 4인 두 수열의 컨벌루션 출력 길이는?'],[['7','7'],['6','6'],['12','12']],1,['3+4−1=6 possible output samples, n=0,…,5.','3+4−1=6개의 출력 표본(n=0,…,5)이 가능합니다.']],
[['CT convolution as overlap area','겹침 면적으로 보는 CT 컨벌루션'],['For unit-height rectangular pulses, the convolution value equals the length of overlap.','높이가 1인 사각 펄스의 컨벌루션 값은 겹친 구간의 길이입니다.'],['Unit-height pulses have widths 2 s and 3 s. What is their maximum convolution value?','높이 1이고 폭이 2초, 3초인 펄스의 컨벌루션 최대값은?'],[['2','2'],['3','3'],['6','6']],0,['The shorter pulse can overlap fully; maximum area=1·1·2=2.','짧은 펄스가 완전히 겹칠 때 최대 면적=1·1·2=2입니다.']],
[['Causal exponential convolution','인과 지수함수 컨벌루션'],['The integration interval grows from 0 to t for two causal signals.','두 인과 신호의 컨벌루션에서 적분 구간은 0부터 t까지입니다.'],['For x(t)=h(t)=e^(−t)u(t), what is y(t) for t≥0?','x(t)=h(t)=e^(−t)u(t)일 때 t≥0에서 y(t)는?'],[['e^(−t)','e^(−t)'],['t e^(−t)','t e^(−t)'],['2e^(−t)','2e^(−t)']],1,['Integrate e^(−τ)e^(−(t−τ))=e^(−t) over 0≤τ≤t.','0≤τ≤t에서 e^(−τ)e^(−(t−τ))=e^(−t)를 적분하면 t e^(−t)입니다.']],
[['RC time constant and transient','RC 시정수와 과도응답'],['The first-order RC step response reaches 1−e^(−1) of its final value at one time constant.','1차 RC 계단 응답은 한 시정수 후 최종값의 1−e^(−1)에 도달합니다.'],['For a unit step and zero initial state, what is y(τ) after one RC time constant?','초기 상태 0인 RC에 단위계단을 입력하면 t=τ에서 y(τ)는?'],[['About 0.632','약 0.632'],['Exactly 1','정확히 1'],['About 0.368','약 0.368']],0,['y(τ)=1−e^(−1)≈0.632.','y(τ)=1−e^(−1)≈0.632입니다.']],
[['Smoothing trades variance for response delay','평활화의 잡음 감소와 지연 상충'],['For independent equal-variance zero-mean noise, M-point averaging reduces variance to σ²/M.','독립이고 분산이 같은 영평균 잡음은 M점 평균을 거치면 분산이 σ²/M이 됩니다.'],['If M=4 and input noise variance is σ², what is the output noise variance?','M=4이고 입력 잡음 분산이 σ²이면 출력 잡음 분산은?'],[['4σ²','4σ²'],['σ²/4','σ²/4'],['σ²','σ²']],1,['Independence makes variances add; four weights of 1/4 give 4·σ²/16=σ²/4.','독립일 때 분산이 합산되며 가중치 1/4 네 개로 4·σ²/16=σ²/4입니다.']],
[['Cascade impulse responses convolve','직렬 시스템의 임펄스 응답은 컨벌루션'],['LTI cascades have equivalent response hₑq[n]=h₁[n]*h₂[n].','LTI 직렬 연결의 등가 응답은 hₑq[n]=h₁[n]*h₂[n]입니다.'],['Two cascaded filters each have h=[1,1]. What is the equivalent impulse response?','각각 h=[1,1]인 필터 두 개를 직렬 연결하면 등가 임펄스 응답은?'],[['[1,2,1]','[1,2,1]'],['[2,2]','[2,2]'],['[1,1]','[1,1]']],0,['Convolving [1,1] with [1,1] gives [1,2,1].','[1,1]과 [1,1]을 컨벌루션하면 [1,2,1]입니다.']],
[['BIBO requires absolute summability','BIBO 안정성과 절대합'],['An LTI system is BIBO stable if Σₙ|h[n]| is finite.','LTI 시스템은 Σₙ|h[n]|이 유한할 때 BIBO 안정합니다.'],['Is h[n]=(1/2)^n u[n] BIBO stable? What is Σ|h[n]|?','h[n]=(1/2)^n u[n]은 BIBO 안정할까요? Σ|h[n]|은?'],[['No; infinite','아니요; 무한대'],['Yes; 2','예; 2'],['Yes; 1/2','예; 1/2']],1,['The geometric series sums to 1/(1−1/2)=2.','등비급수의 합은 1/(1−1/2)=2입니다.']]
],
3:[
[['Harmonic coefficient amplitude','조화계수와 진폭'],['A real cosine A cos(kω₀t) contributes coefficients a₊ₖ=a₋ₖ=A/2.','실수 코사인 A cos(kω₀t)는 계수 a₊ₖ=a₋ₖ=A/2를 만듭니다.'],['If x(t)=cos(ω₀t)+2cos(2ω₀t), what is a₂?','x(t)=cos(ω₀t)+2cos(2ω₀t)일 때 a₂는?'],[['2','2'],['1','1'],['1/2','1/2']],1,['Amplitude 2 splits equally between a₂ and a₋₂, each 1.','진폭 2가 a₂와 a₋₂로 절반씩 나뉘어 각각 1입니다.']],
[['DC coefficient equals average value','DC 계수는 한 주기의 평균값'],['For a unit-height periodic rectangular pulse, a₀ equals its duty ratio τ/T.','높이 1인 주기 사각 펄스의 a₀는 듀티비 τ/T입니다.'],['A unit-height pulse has duty ratio 1/4. What is a₀?','높이 1인 펄스의 듀티비가 1/4이면 a₀는?'],[['0','0'],['1/4','1/4'],['4','4']],1,['a₀=(1/T)∫ₜx(t)dt=τ/T=1/4.','a₀=(1/T)∫ₜx(t)dt=τ/T=1/4입니다.']],
null,
[['Time shift changes Fourier phase','시간 이동은 푸리에 위상을 변화'],['If y(t)=x(t−t₀), then bₖ=aₖe^(−jkω₀t₀); magnitudes remain equal.','y(t)=x(t−t₀)이면 bₖ=aₖe^(−jkω₀t₀)이며 크기는 같습니다.'],['For t₀=T/4, what factor multiplies a₁?','t₀=T/4일 때 a₁에 곱해지는 인자는?'],[['−j','−j'],['−1','−1'],['1','1']],0,['e^(−jω₀T/4)=e^(−jπ/2)=−j.','e^(−jω₀T/4)=e^(−jπ/2)=−j입니다.']],
[['DTFS coefficient periodicity','DTFS 계수의 주기성'],['For an N-periodic sequence, DTFS coefficients repeat with period N in harmonic index k.','주기가 N인 수열의 DTFS 계수는 고조파 인덱스 k에 대해 N주기로 반복됩니다.'],['For N=4, which coefficient always equals a₁?','N=4일 때 항상 a₁과 같은 계수는?'],[['a₂','a₂'],['a₄','a₄'],['a₅','a₅']],2,['aₖ₊₄=aₖ, so a₅=a₁.','aₖ₊₄=aₖ이므로 a₅=a₁입니다.']],
[['RC response attenuates higher harmonics','RC 응답의 고조파 감쇠'],['For H(jω)=1/(1+jωτ), increasing τ at fixed nonzero ω decreases |H|.','H(jω)=1/(1+jωτ)에서 0이 아닌 ω를 고정하고 τ를 키우면 |H|가 감소합니다.'],['At ωτ=1, what is the RC magnitude |H(jω)|?','ωτ=1일 때 RC 크기 응답 |H(jω)|은?'],[['1/√2','1/√2'],['1','1'],['0','0']],0,['|H|=1/√(1+(ωτ)²)=1/√2.','|H|=1/√(1+(ωτ)²)=1/√2입니다.']],
[['Value at a jump is the midpoint','불연속점의 푸리에 급수 값은 중간값'],['Changing an isolated signal value does not change its CT Fourier coefficients.','고립된 한 점의 신호값을 바꾸어도 CT 푸리에 계수는 변하지 않습니다.'],['If limits at t=0 are −1 and +1, what value does the Fourier series converge to there?','t=0에서 좌·우극한이 −1과 +1이면 푸리에 급수는 그 점에서 어디로 수렴할까요?'],[['+1','+1'],['−1','−1'],['0','0']],2,['The Fourier series converges to the midpoint (−1+1)/2=0.','푸리에 급수는 중간값 (−1+1)/2=0에 수렴합니다.']]
]
};
const lessons=rows[ch];
const pair=(a,b)=>w.SSContentModel?.pair?.(a,b)||a+' / '+b;
const mode=()=>w.SSContentModel?.mode?.()||'mixed';
const selector=ch===1?'#nav [data-exp][aria-current="page"]':'[data-nav][aria-current="page"]';
const activeIndex=()=>{const e=document.querySelector(selector);return e?Number(ch===1?e.dataset.exp:Number(e.dataset.nav)+1)-1:-1};
const chosen=new Map();
const css=document.createElement('style');
css.textContent=`
.ss-wave1{background:var(--els-surface-alt,#edf5f7);color:var(--els-ink,#173046);border:1px solid var(--els-border,#b9cbd4);padding:12px;border-radius:11px;margin:8px 0 12px;line-height:1.55;overflow-wrap:anywhere;min-width:0}
.ss-wave1 h3{font-size:15px;margin:0 0 5px;color:inherit}.ss-wave1 p{font-size:14px;margin:5px 0}
.ss-wave1 .ss-wave1-choices{display:grid;gap:7px;margin:10px 0}
.ss-wave1 label{display:flex;gap:8px;align-items:flex-start;padding:9px;background:var(--els-surface,#fff);color:var(--els-ink,#173046);border:1px solid var(--els-border,#b9cbd4);border-radius:8px;min-height:44px;cursor:pointer}
.ss-wave1 input{margin-top:4px;flex-shrink:0}.ss-wave1 input:focus-visible{outline:3px solid var(--els-focus,#d79c36);outline-offset:2px}
.ss-wave1 .ss-wave1-feedback{padding:8px;border-left:3px solid var(--els-primary,#0e8491);font-size:14px;margin-top:8px}
.ss-wave1 .ss-wave1-foot{font-size:12px;color:var(--els-muted,var(--sub,#526a7c))}
@media(max-width:650px){.ss-wave1{padding:10px}.ss-wave1 label{padding:10px}}
`;
document.head.appendChild(css);
function el(tag,cls){const e=document.createElement(tag);e.className=cls;return e}
function render(){
 const index=activeIndex(),lesson=lessons[index];
 document.querySelectorAll('[data-ss-wave1]').forEach(e=>{if(!lesson||e.dataset.lesson!==String(index))e.remove()});
 if(!lesson)return;
 const control=document.querySelector(ch===1?'#controls':'#labControls');
 const plots=document.querySelector(ch===1?'#plots':'.charts');
 if(!control||!plots)return;
 let predict=document.querySelector('[data-ss-wave1="predict"]');
 if(!predict){predict=el('section','ss-wave1');predict.dataset.ssWave1='predict';predict.dataset.lesson=String(index);control.insertAdjacentElement('beforebegin',predict)}
 const pred='<h3>'+pair('1. Predict → 2. Change','1. 예측 → 2. 조작')+'</h3><p>'+pair('Before changing one control, predict which plotted result will change.','조절 변수 하나를 바꾸기 전에 어떤 그래프 결과가 변할지 예측해 보세요.')+'</p><p>'+pair(...lesson[0])+'</p><p class="ss-wave1-foot">'+pair('Keep the other settings fixed, and compare with the initial graph.','다른 설정값은 고정한 채 처음 그래프와 비교하세요.')+'</p>';
 if(predict.innerHTML!==pred)predict.innerHTML=pred;
 let review=document.querySelector('[data-ss-wave1="review"]');
 if(!review){review=el('section','ss-wave1');review.dataset.ssWave1='review';review.dataset.lesson=String(index);plots.insertAdjacentElement('afterend',review)}
 const key=index+'|'+mode();
 if(review.dataset.key===key)return;
 const choices=lesson[3].map((c,i)=>'<label><input type="radio" name="ss-wave1-'+ch+'-'+index+'" value="'+i+'"><span>'+pair(...c)+'</span></label>').join('');
 review.innerHTML='<h3>'+pair('3. Observe → 4. Explain','3. 관찰 → 4. 설명')+'</h3><p>'+pair(...lesson[1])+'</p><h3>'+pair('5. Check → 6. Transfer','5. 확인 → 6. 응용')+'</h3><p>'+pair(...lesson[2])+'</p><div class="ss-wave1-choices" role="group" aria-label="'+pair('Transfer question','응용 문제')+'">'+choices+'</div><p class="ss-wave1-feedback" role="status" aria-live="polite" hidden></p><p class="ss-wave1-foot">'+pair('Use the existing graph and equation above to check the reasoning. The controls remain unchanged.','위의 기존 그래프와 수식을 활용하여 풀이를 검증하세요. 기존 설정은 유지됩니다.')+'</p>';
 review.dataset.key=key;
 const select=chosen.get(index);
 if(select!==undefined){const input=review.querySelector('input[value="'+select+'"]');if(input)input.checked=true}
 const feedback=()=>{const v=chosen.get(index),box=review.querySelector('.ss-wave1-feedback');if(v===undefined){box.hidden=true;return}box.hidden=false;box.textContent=v===lesson[4]?pair(...lesson[5]):pair('Not yet. Revisit the equation and compare the alternatives.','다시 생각해 보세요. 수식과 선택지를 비교해 보세요.')};
 review.querySelectorAll('input').forEach(input=>input.addEventListener('change',()=>{chosen.set(index,Number(input.value));feedback()}));
 feedback();
}
let queued=false;
function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;render()})}
function start(){
 render();
 const root=document.querySelector('#app')||document.body;
 new MutationObserver(changes=>{
  const external=changes.some(m=>[...m.addedNodes,...m.removedNodes].some(n=>n.nodeType===1&&!n.matches?.('[data-ss-wave1]')&&!n.closest?.('[data-ss-wave1]')));
  if(external)schedule();
 }).observe(root,{childList:true,subtree:true});
 document.addEventListener('click',e=>{if(e.target?.closest?.('[data-exp],[data-nav]'))schedule()},true);
 w.addEventListener('els-language-change',schedule);
 w.addEventListener('storage',e=>{if(e.key==='els-language')schedule()});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
w.SSWave1Guided=Object.freeze({chapter:ch,lessonCount:lessons.filter(Boolean).length,refresh:schedule});
})(window);
