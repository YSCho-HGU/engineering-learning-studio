/* Chapter 6.3 and 6.5: guided learning sequences using original lab models. */
(function(){
"use strict";
const specs={
 "ch6-3":{
  native:"phase",
  experiments:[
   {id:"ch6-3-baseline",values:{m:7,n0:0},focus:["n0"],
    en:{title:"Reference: no time shift",ask:"What phase difference should appear when the delay is zero?",answer:"With n0=0, the time-domain signals coincide. Their DTFT magnitudes are identical and the phase difference is zero."},
    ko:{title:"기준: 시간 이동 없음",ask:"지연이 0일 때 위상 차이는 얼마일까요?",answer:"n₀=0에서는 두 신호가 일치하고 크기 스펙트럼도 같으며 위상 차이는 0입니다."},
    change:{en:"Set M=7 and delay n0=0",ko:"M=7, 지연 n₀=0으로 설정"},
    look:{en:"Compare original and shifted stems, then the magnitude and phase-difference graphs.",ko:"원래 신호와 이동된 신호를 비교한 후 크기·위상차 그래프를 확인하세요."},
    checkpoint:{correct:"zero",options:[{id:"zero",en:"Zero at all displayed frequencies",ko:"표시된 모든 주파수에서 0"},{id:"steep",en:"A steep negative slope",ko:"큰 음의 기울기"},{id:"magnitude",en:"The magnitude changes",ko:"크기가 변한다"}]}},
   {id:"ch6-3-delay3",values:{m:7,n0:3},focus:["n0"],
    en:{title:"Delay by three samples",ask:"Does time delay change the DTFT magnitude or only its phase?",answer:"A shift by n0=3 multiplies X(e^{jΩ}) by e^{-j3Ω}: |X| remains the same while unwrapped phase difference becomes −3Ω."},
    ko:{title:"3 샘플 지연",ask:"시간 지연은 DTFT의 크기와 위상 중 무엇을 바꿀까요?",answer:"n₀=3 지연은 X(e^{jΩ})에 e^{-j3Ω}를 곱합니다. 크기는 그대로이고 위상 차이는 −3Ω가 됩니다."},
    change:{en:"Keep M=7; change n0 from 0 to 3",ko:"M=7 유지, n₀를 0에서 3으로 변경"},
    look:{en:"The pulse moves right; magnitude curves overlap, but phase acquires negative slope.",ko:"펄스는 오른쪽으로 이동하고, 크기는 겹치지만 위상 기울기는 음수가 됩니다."},
    checkpoint:{correct:"phase",options:[{id:"phase",en:"Magnitude is unchanged; phase difference is −3Ω",ko:"크기는 불변, 위상 차이는 −3Ω"},{id:"gain",en:"Magnitude is tripled",ko:"크기가 3배가 된다"},{id:"same",en:"Both magnitude and phase are unchanged",ko:"크기와 위상이 모두 같다"}]}},
   {id:"ch6-3-delay6",values:{m:7,n0:6},focus:["n0"],
    en:{title:"Double the delay",ask:"How does the phase slope change when n0 doubles from 3 to 6?",answer:"The phase difference is −n0Ω, so changing n0 from 3 to 6 doubles the negative slope without altering magnitude."},
    ko:{title:"지연을 두 배로",ask:"n₀를 3에서 6으로 늘리면 위상 기울기는 어떻게 될까요?",answer:"위상 차이는 −n₀Ω이므로 기울기의 절댓값이 두 배가 되며 크기 스펙트럼은 변하지 않습니다."},
    change:{en:"Keep M=7; change n0 from 3 to 6",ko:"M=7 유지, n₀를 3에서 6으로 변경"},
    look:{en:"Compare the phase line with Step 2; the magnitude curve is unchanged.",ko:"2단계와 위상 직선의 기울기를 비교하고 크기 그래프는 그대로인지 확인하세요."},
    checkpoint:{correct:"double",options:[{id:"double",en:"The phase slope doubles in magnitude",ko:"위상 기울기의 절댓값이 2배가 된다"},{id:"half",en:"The slope becomes half as steep",ko:"기울기가 절반으로 줄어든다"},{id:"changegain",en:"Only the magnitude changes",ko:"크기만 변한다"}]}},
   {id:"ch6-3-width",values:{m:9,n0:3},focus:["m"],
    en:{title:"Change pulse length",ask:"Does changing M have the same effect as shifting by n0?",answer:"No. M changes the shape of the underlying magnitude spectrum; n0 changes the linear phase factor without changing magnitude."},
    ko:{title:"펄스 길이 변경",ask:"M의 변화는 n₀의 지연과 같은 효과를 낼까요?",answer:"아닙니다. M은 원 신호의 크기 스펙트럼 모양을 바꾸고, n₀는 크기를 유지하면서 선형 위상 항을 추가합니다."},
    change:{en:"Use n0=3; change pulse length M from 7 to 9",ko:"n₀=3에서 펄스 길이 M을 7에서 9로 변경"},
    look:{en:"Look for a different spectral main lobe; distinguish it from the pure delay effect.",ko:"크기 스펙트럼의 주엽 변화를 관찰하고 순수 지연 효과와 구분하세요."},
    checkpoint:{correct:"shape",options:[{id:"shape",en:"M changes spectral shape; pure delay does not",ko:"M은 크기 스펙트럼을 바꾸지만 순수 지연은 그렇지 않다"},{id:"equal",en:"Both operations preserve magnitude",ko:"두 변화 모두 크기를 보존한다"},{id:"onlyphase",en:"M only changes the linear phase factor",ko:"M은 선형 위상만 바꾼다"}]}}
  ]
 },
 "ch6-5":{
  native:"filter",
  experiments:[
   {id:"ch6-5-baseline",values:{m:2,fu:2,fn:45,an:0.5,startup:"steady"},focus:["m"],
    en:{title:"Short moving average",ask:"Will a two-tap average pass the 2 Hz useful signal and attenuate 45 Hz noise?",answer:"At fs=100 Hz, the two-tap moving average has strong gain near 2 Hz and a small gain near 45 Hz. Exact attenuation depends on frequency."},
    ko:{title:"짧은 이동평균 필터",ask:"2탭 이동평균은 2 Hz 유효 신호를 통과시키고 45 Hz 잡음을 줄일까요?",answer:"fs=100 Hz에서 2탭 이동평균은 2 Hz의 이득이 크고 45 Hz 이득은 작습니다. 감쇠량은 주파수에 따라 달라집니다."},
    change:{en:"Keep useful 2 Hz, noise 45 Hz; set M=2",ko:"유효 2 Hz, 잡음 45 Hz 유지; M=2"},
    look:{en:"Compare input/output traces, then the response dots at 2 and 45 Hz.",ko:"입출력 파형을 비교하고 2 Hz와 45 Hz의 주파수 응답 점을 확인하세요."},
    checkpoint:{correct:"pass",options:[{id:"pass",en:"2 Hz is passed better than 45 Hz",ko:"2 Hz가 45 Hz보다 잘 통과한다"},{id:"both",en:"Both frequencies have identical gain",ko:"두 주파수 이득이 동일하다"},{id:"reverse",en:"45 Hz passes better",ko:"45 Hz가 더 잘 통과한다"}]}},
   {id:"ch6-5-four",values:{m:4,fu:2,fn:45,an:0.5,startup:"steady"},focus:["m"],
    en:{title:"Increase filter length",ask:"What changes when you raise M from 2 to 4?",answer:"A four-tap average changes the frequency response and introduces a group delay of (M−1)/2 samples. Compare gains rather than assuming every noise frequency decreases monotonically."},
    ko:{title:"필터 길이 증가",ask:"M을 2에서 4로 늘리면 무엇이 달라질까요?",answer:"4탭 이동평균은 주파수 응답이 달라지고 (M−1)/2 샘플 지연을 가집니다. 모든 잡음 주파수가 단조 감소한다고 가정하지 말고 이득을 비교하세요."},
    change:{en:"Keep both tones fixed; change M from 2 to 4",ko:"두 주파수를 고정하고 M을 2에서 4로 변경"},
    look:{en:"Compare noise and useful gains, and read the reported group delay.",ko:"유효/잡음 이득을 비교하고 표시된 군지연을 확인하세요."},
    checkpoint:{correct:"delay",options:[{id:"delay",en:"Group delay increases to 1.5 samples",ko:"군지연이 1.5 샘플로 증가한다"},{id:"zero",en:"Group delay becomes zero",ko:"군지연이 0이 된다"},{id:"constant",en:"Group delay remains 0.5 sample",ko:"군지연이 0.5 샘플로 유지된다"}]}},
   {id:"ch6-5-eight",values:{m:8,fu:2,fn:45,an:0.5,startup:"steady"},focus:["m"],
    en:{title:"Longer averaging window",ask:"Is a larger M always better for both signal fidelity and filtering?",answer:"Larger M typically smooths more and increases delay, but can attenuate some useful frequencies too. Read gain at both tones and the added latency."},
    ko:{title:"더 긴 이동평균",ask:"M이 커지면 신호 보존과 잡음 제거에 항상 유리할까요?",answer:"M이 커지면 일반적으로 더 평활해지고 지연이 늘지만 유효 주파수도 감쇠할 수 있습니다. 두 주파수의 이득과 지연을 함께 확인하세요."},
    change:{en:"Keep frequencies fixed; change M from 4 to 8",ko:"주파수를 고정하고 M을 4에서 8로 변경"},
    look:{en:"Inspect both gain markers and the larger group delay before deciding.",ko:"두 주파수 이득 표시와 더 커진 군지연을 비교한 후 판단하세요."},
    checkpoint:{correct:"tradeoff",options:[{id:"tradeoff",en:"Gain and delay must both be considered",ko:"이득과 지연을 함께 고려해야 한다"},{id:"always",en:"Larger M is always better",ko:"M은 클수록 무조건 좋다"},{id:"noeffect",en:"Changing M cannot affect phase delay",ko:"M은 위상 지연에 영향을 주지 않는다"}]}},
   {id:"ch6-5-startup",values:{m:8,fu:2,fn:45,an:0.5,startup:"startup"},focus:["startup"],
    en:{title:"Reveal the startup transient",ask:"Why does the early output differ from the steady-state part?",answer:"The demonstration assumes the samples before n=0 are zero. The moving-average sum initially includes fewer actual input samples, so startup behavior differs from steady state."},
    ko:{title:"시작 과도응답 관찰",ask:"출력 초반이 정상상태 구간과 다른 이유는 무엇일까요?",answer:"실습에서는 n=0 이전의 신호를 0으로 가정합니다. 이동평균 합에 초기에는 실제 입력 샘플이 적게 포함되어 과도응답이 나타납니다."},
    change:{en:"Keep M=8 and switch the time interval to Startup",ko:"M=8을 유지하고 시간 구간을 Startup으로 전환"},
    look:{en:"Observe the shaded early interval and compare with the steady-state trace.",ko:"음영 처리된 초기 구간을 정상상태 파형과 비교하세요."},
    checkpoint:{correct:"history",options:[{id:"history",en:"Zero-prehistory affects the first output samples",ko:"이전 입력을 0으로 두어 초기 출력이 달라진다"},{id:"frequency",en:"The sampling frequency is reduced at startup",ko:"초기에는 샘플링 주파수가 감소한다"},{id:"filter",en:"The filter has changed its coefficients",ko:"필터 계수가 갑자기 바뀐다"}]}}
  ]
 }
};
window.SSGuidedLessons=window.SSGuidedLessons||{};
Object.entries(specs).forEach(([id,entry])=>{
 window.SSGuidedLessons[id]={id,version:"2.0",native:entry.native,experiments:entry.experiments};
});
})();