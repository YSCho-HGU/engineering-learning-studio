/* Guided Lab 2.0 pilot scenarios for Chapter 2.2 and Chapter 3 Fourier partial sums. */
(function(){
"use strict";
const L=window.SSGuidedLessons=window.SSGuidedLessons||{};
const options=(correct,correctEn,correctKo,wrong1En,wrong1Ko,wrong2En,wrong2Ko)=>({
 correct,options:[
 {id:correct,en:correctEn,ko:correctKo},
 {id:"wrong1",en:wrong1En,ko:wrong1Ko},
 {id:"wrong2",en:wrong2En,ko:wrong2Ko}
]});
L["ch2-dtflip"]={id:"ch2-dtflip",native:"dtflip",version:"2.0",experiments:[
{id:"ch2-first",values:{n:0,b:.5},focus:["n"],
 en:{title:"First overlap",ask:"At n=0, which input and response samples can overlap?",answer:"Only k=0 contributes, so y[0]=x[0]h[0]=1. The output index n is fixed while k is summed."},
 ko:{title:"첫 겹침",ask:"n=0에서는 입력과 응답의 어느 샘플이 겹칠까요?",answer:"k=0만 기여하므로 y[0]=x[0]h[0]=1입니다. 출력 인덱스 n을 고정하고 k를 따라 합산합니다."},
 change:{en:"Fix middle tap b=0.5; set output index n=0",ko:"중간 계수 b=0.5를 유지하고 출력 인덱스 n=0"},
 look:{en:"In the flip/shift panel identify the first overlapping k; then find the output y[0].",ko:"뒤집기·이동 그래프에서 첫 겹침 k를 확인하고 출력 y[0]을 찾으세요."},
 checkpoint:options("one","Only k=0 contributes","k=0만 기여","All k values contribute","모든 k가 기여","No overlap exists","겹침이 없다")},
{id:"ch2-more",values:{n:1,b:.5},focus:["n"],
 en:{title:"Growing overlap",ask:"How many nonzero products contribute to y[1]?",answer:"For x=[1,2,1] and h=[1,0.5,0.5], k=0,1 overlap at n=1: y[1]=1·0.5+2·1=2.5."},
 ko:{title:"겹침 증가",ask:"y[1]에는 몇 개의 곱 항이 기여할까요?",answer:"x=[1,2,1], h=[1,0.5,0.5]이면 n=1에서 k=0,1이 겹칩니다. y[1]=1·0.5+2·1=2.5입니다."},
 change:{en:"Keep b fixed; move n from 0 to 1",ko:"b를 고정하고 n을 0에서 1로 변경"},
 look:{en:"Count the nonzero products in the product plot before checking y[1].",ko:"곱셈 그래프에서 0이 아닌 곱 항의 개수를 세고 y[1]을 확인하세요."},
 checkpoint:options("two","Two products","두 곱 항","One product","한 곱 항","Three products","세 곱 항")},
{id:"ch2-full",values:{n:2,b:.5},focus:["n"],
 en:{title:"Maximum overlap",ask:"What changes when the complete three-tap response overlaps the input?",answer:"At n=2 all three pairs contribute: y[2]=1·0.5+2·0.5+1·1=2.5. Convolution sums all valid products."},
 ko:{title:"최대 겹침",ask:"세 개의 응답 계수가 입력과 모두 겹칠 때 무엇이 달라질까요?",answer:"n=2에서는 세 쌍이 모두 기여하여 y[2]=1·0.5+2·0.5+1·1=2.5입니다. 컨볼루션은 유효한 곱을 모두 더합니다."},
 change:{en:"Move n from 1 to 2; keep b=0.5",ko:"b=0.5를 유지하고 n을 1에서 2로 변경"},
 look:{en:"Verify that three products contribute to the selected output sample.",ko:"선택한 출력 샘플에 세 곱 항이 기여하는지 확인하세요."},
 checkpoint:options("three","Three products","세 곱 항","One product","한 곱 항","Five products","다섯 곱 항")},
{id:"ch2-tap",values:{n:2,b:1},focus:["b"],
 en:{title:"Change the response",ask:"Can the output change when n stays fixed but a tap coefficient changes?",answer:"Yes. At n=2, y[2]=1·0.5+2·b+1·1. Raising b from 0.5 to 1 increases y[2] from 2.5 to 3.5."},
 ko:{title:"임펄스 응답 변경",ask:"n을 고정하고 응답 계수만 변경해도 출력이 바뀔까요?",answer:"그렇습니다. n=2에서 y[2]=1·0.5+2·b+1·1이므로 b를 0.5에서 1로 올리면 y[2]는 2.5에서 3.5로 증가합니다."},
 change:{en:"Keep n=2; change the middle tap b from 0.5 to 1",ko:"n=2를 유지하고 중간 계수 b를 0.5에서 1로 변경"},
 look:{en:"Compare the response stem at k=1 and the resulting y[2].",ko:"k=1 응답 샘플과 그에 따른 y[2] 변화를 비교하세요."},
 checkpoint:options("increase","The selected output increases","선택 출력이 증가한다","The output is unchanged","출력이 변하지 않는다","Only the time axis moves","시간축만 이동한다")}
]};
L["ch3-gibbs"]={id:"ch3-gibbs",native:"gibbs",version:"2.0",experiments:[
{id:"ch3-one",values:{M:1},focus:["M"],
 en:{title:"Start with one harmonic",ask:"Can one sinusoid reproduce a sharp square-wave jump?",answer:"No. The first partial sum is smooth and cannot produce an instantaneous discontinuity."},
 ko:{title:"첫 조화 성분",ask:"정현파 한 개만으로 구형파의 급격한 점프를 만들 수 있을까요?",answer:"아닙니다. 첫 부분합은 매끄러운 정현파이므로 불연속 점프를 그대로 표현할 수 없습니다."},
 change:{en:"Set the number of odd harmonics M=1",ko:"홀수 조화 성분 개수 M=1"},
 look:{en:"Compare the smooth partial sum with the ideal square-wave reference.",ko:"매끄러운 부분합과 이상적인 구형파를 비교하세요."},
 checkpoint:options("smooth","The approximation remains smooth","근사 파형이 매끄럽다","The exact jump is reproduced","점프가 정확히 재현된다","The signal becomes constant","상수 신호가 된다")},
{id:"ch3-three",values:{M:3},focus:["M"],
 en:{title:"Add harmonics",ask:"What changes as more odd harmonics are added?",answer:"The partial sum more closely matches the flat portions and transitions become sharper, although oscillations remain near the jump."},
 ko:{title:"조화 성분 추가",ask:"홀수 조화 성분을 더하면 무엇이 달라질까요?",answer:"평탄한 구간의 근사가 개선되고 경계가 날카로워지지만 불연속점 근처의 진동은 남습니다."},
 change:{en:"Increase M from 1 to 3",ko:"M을 1에서 3으로 증가"},
 look:{en:"Observe the flatter plateau and the ripple around the discontinuities.",ko:"평탄 구간과 불연속점 주변의 진동을 함께 관찰하세요."},
 checkpoint:options("sharper","Transitions sharpen but ringing remains","경계가 선명해지지만 진동은 남는다","The jump disappears","점프가 사라진다","The time period changes","주기가 달라진다")},
{id:"ch3-eight",values:{M:8},focus:["M"],
 en:{title:"Localize the ringing",ask:"Does Gibbs ringing disappear as the partial sum gains more terms?",answer:"The ringing becomes concentrated near the jump, but its limiting overshoot height does not vanish."},
 ko:{title:"진동의 국소화",ask:"부분합 항 수를 늘리면 Gibbs 진동이 완전히 없어질까요?",answer:"진동 구간은 불연속점 주변으로 좁아지지만 극한의 오버슈트 높이가 0으로 사라지지는 않습니다."},
 change:{en:"Raise M from 3 to 8",ko:"M을 3에서 8로 증가"},
 look:{en:"Compare ripple width near the jump, not only the peak.",ko:"최댓값뿐 아니라 점프 주변 진동 구간의 폭을 비교하세요."},
 checkpoint:options("localized","Oscillations concentrate near the jump","진동이 점프 부근에 집중된다","All overshoot disappears","오버슈트가 완전히 사라진다","The wave becomes nonperiodic","파형이 비주기적으로 바뀐다")},
{id:"ch3-many",values:{M:24},focus:["M"],
 en:{title:"Explain the limiting behavior",ask:"What happens at a jump in the Fourier-series limit?",answer:"At a discontinuity, the Fourier series converges to the midpoint of the two one-sided limits; Gibbs overshoot survives arbitrarily close to the jump."},
 ko:{title:"극한에서의 수렴",ask:"Fourier 급수가 불연속점에서 수렴하는 값은 무엇일까요?",answer:"불연속점에서는 좌우 극한값의 평균으로 수렴하며, Gibbs 오버슈트는 점프에 임의로 가까운 곳에서도 남습니다."},
 change:{en:"Increase M to 24 and inspect a jump closely",ko:"M을 24로 늘리고 점프 주변을 자세히 관찰"},
 look:{en:"Separate the value at the jump from overshoot immediately beside it.",ko:"불연속점의 수렴값과 바로 옆의 오버슈트를 구분하세요."},
 checkpoint:options("midpoint","The midpoint of one-sided limits","좌우 극한의 평균값","The right-hand limit only","오른쪽 극한값만","The overshoot maximum","오버슈트의 최댓값")}
]};
})();