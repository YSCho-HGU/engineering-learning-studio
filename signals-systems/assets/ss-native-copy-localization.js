/* Native visible-copy localization for Chapters 1–7.
 * Derived DOM presentation only; never modifies authored/numeric lesson models.
 * English mode must not leak bilingual instructional text in legacy graph notes. */
(function(){
"use strict";
const ORIGINAL=new WeakMap(),hangul=/[가-힣]/;
const authored={
 "n=3일 때 유효 k를 직접 나열하고 곱을 더해 보세요.":["At n=3, list the valid k indices and add the products.","n=3일 때 유효 k를 직접 나열하고 곱을 더해 보세요."],
 "펄스의 The width is A=2 s, B=1.5 s.":["The pulse widths are A=2 s and B=1.5 s.","펄스의 너비는 A=2 s, B=1.5 s입니다."],
 "A=2, B=1.5 to y(t)의 최대값은 얼마인가요?":["For A=2, B=1.5, what is the maximum value of y(t)?","A=2, B=1.5일 때 y(t)의 최대값은 얼마인가요?"],
 "M=5일 때 입력이 일정한 2라면 정상상태 출력은 얼마인가요?":["For M=5 and a constant input of 2, what is the steady-state output?","M=5일 때 입력이 일정한 2라면 정상상태 출력은 얼마인가요?"],
 "T=7, τ=2 to a₀를 예측한 값과 화면의 DC 값을 비교해 보세요.":["For T=7 and τ=2, compare your predicted a₀ with the DC value on the graph.","T=7, τ=2 to a₀를 예측한 값과 화면의 DC 값을 비교해 보세요."],
 "한 주기에 연속 4개 샘플이 1이고 나머지는 0. 이 정의를 N 샘플마다 반복합니다.":["Four consecutive samples are one and the others zero in each period; repeat every N samples.","한 주기에 연속 4개 샘플이 1이고 나머지는 0. 이 정의를 N 샘플마다 반복합니다."],
 "N=8이고 L=4일 때 a₀의 값과 aₖ의 주기를 그래프 to 확인하세요.":["For N=8 and L=4, identify a₀ and the periodicity of aₖ on the graph.","N=8이고 L=4일 때 a₀의 값과 aₖ의 주기를 그래프 to 확인하세요."],
 "τ=0.8 s일 때 차단 각주파수 ωc=1.25 rad/s를 확인해 보세요.":["For τ=0.8 s, verify that the cutoff angular frequency is ωc=1.25 rad/s.","τ=0.8 s일 때 차단 각주파수 ωc=1.25 rad/s를 확인해 보세요."],
 "에서 누적 적분은 유한한 값에 접근합니다.":["the accumulated integral approaches a finite value.","에서 누적 적분은 유한한 값에 접근합니다."],
 "=1/(s+1.10), the pole is s=-1.10. 오른쪽 ROC이므로 t≥0의 인과적 감쇠 신호를 나타냅니다. The ROC determines time sidedness and convergence.":["=1/(s+1.10), the pole is s=-1.10. The right-sided ROC describes a causal decaying signal for t≥0. The ROC determines time sidedness and convergence.","=1/(s+1.10), the pole is s=-1.10. 오른쪽 ROC이므로 t≥0의 인과적 감쇠 신호를 나타냅니다. The ROC determines time sidedness and convergence."],
 ". / 인과 신호입니다.":[". It is a causal signal.",". / 인과 신호입니다."],
 "=(e^(−t)−e^(−4t))/3 for t≥0. 두 항의 시작값이 상쇄되어 x(0)=0이며 t<0에서는 0. The pole locations remain the same, but the ROC changes the time-domain signal. 허수축이 ROC에 포함되어 ordinary CTFT도 존재합니다.":["=(e^(−t)−e^(−4t))/3 for t≥0. The terms cancel at t=0, yielding x(0)=0, and the signal is zero for t<0. The poles stay fixed while the ROC determines the time-domain signal. Since the ROC contains the imaginary axis, the ordinary CTFT exists.","=(e^(−t)−e^(−4t))/3 for t≥0. 두 항의 시작값이 상쇄되어 x(0)=0이며 t<0에서는 0. The pole locations remain the same, but the ROC changes the time-domain signal. 허수축이 ROC에 포함되어 ordinary CTFT도 존재합니다."],
 "인과 시스템의 모든 활성 pole이 왼쪽 반평면에 있으므로 BIBO 안정. pole의 실수부가 감쇠/증가를 결정하며 zero는 잔여계수와 주파수 응답의 모양에 영향을 줍니다.":["The causal system is BIBO-stable because every active pole lies in the left half-plane. Pole real parts determine decay or growth; zeros shape residues and frequency response.","인과 시스템의 모든 활성 pole이 왼쪽 반평면에 있으므로 BIBO 안정. pole의 실수부가 감쇠/증가를 결정하며 zero는 잔여계수와 주파수 응답의 모양에 영향을 줍니다."],
 "를 두 배로 하면 차단 각주파수는 절반입니다.":["doubling it halves the cutoff angular frequency.","를 두 배로 하면 차단 각주파수는 절반입니다."],
 "h[n−k] aligned / 이동 완료. Fixed k-axis −3…6. Teal x[k] never moves. / x[k]는 고정입니다.":["h[n−k] is aligned. The k-axis stays fixed from −3 to 6 and teal x[k] does not move.","h[n−k] aligned / 이동 완료. Fixed k-axis −3…6. Teal x[k] never moves. / x[k]는 고정입니다."],
 "h(t−τ) aligned / 이동 완료. Fixed τ-axis −4…8 s. x(τ) remains fixed. / x(τ)는 고정입니다.":["h(t−τ) is aligned. The τ-axis stays fixed from −4 to 8 s and x(τ) does not move.","h(t−τ) aligned / 이동 완료. Fixed τ-axis −4…8 s. x(τ) remains fixed. / x(τ)는 고정입니다."]
};
const SKIP="script,style,code,pre,kbd,samp,svg,math,textarea,select,option,.katex,.ss-graph-axis-math,[data-ss-authored],[contenteditable],[aria-hidden='true']";
const mode=()=>window.ELSLanguage?.get?.()||localStorage.getItem("els-language")||"mixed";
const localize=(original,m)=>{
 const raw=String(original);
 if(!hangul.test(raw))return raw;
 const pair=authored[raw.trim()];
 if(pair)return m==="en"?pair[0]:m==="ko"?pair[1]:pair[0]+"\n"+pair[1];
 if(m==="en"&&/^\s*CHECK YOUR UNDERSTANDING\s*\/\s*개념 확인/.test(raw))return localize(raw.replace(/\/\s*개념 확인/g,""),m);
 const lines=raw.match(/^(\s*)(.*?)(\s*(?:\/|·)\s*)(.*?)(\s*)$/s);
 if(lines&&!hangul.test(lines[2])&&hangul.test(lines[4])&&lines[2].trim()){
  const en=lines[2],ko=lines[4];
  return lines[1]+(m==="en"?en:m==="ko"?ko:en+"\n"+ko)+lines[5];
 }
 const transformed=window.SSContentModel?.text?.(raw,m)||raw;
 if(m==="en"&&hangul.test(transformed)){
   const i=raw.lastIndexOf(" / ");
   if(i>0&&!hangul.test(raw.slice(0,i)))return raw.slice(0,i);
 }
 return transformed;
};
let scheduled=false;
function apply(){
 scheduled=false;
 const root=document.querySelector(".ss-layout-root");if(!root)return;
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 const m=mode();
 while(walker.nextNode()){
  const node=walker.currentNode,parent=node.parentElement;
  if(!parent||parent.closest(SKIP))continue;
  const current=node.nodeValue||"",saved=ORIGINAL.get(node);
  if(!saved&&!hangul.test(current))continue;
  const raw=saved&&current===saved.last?saved.raw:current;
  if(!hangul.test(raw)&&!saved)continue;
  const next=localize(raw,m);
  ORIGINAL.set(node,{raw,last:next});
  if(next!==current)node.nodeValue=next;
 }
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(apply)}}
function ready(){
 const root=document.querySelector(".ss-layout-root");if(!root)return;
 new MutationObserver(schedule).observe(root,{subtree:true,childList:true,characterData:true});
 window.ELSLanguage?.subscribe?.(schedule);
 document.addEventListener("els-language-change",schedule);
 document.addEventListener("els:languagechange",schedule);
 schedule();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",ready,{once:true});
else ready();
})();