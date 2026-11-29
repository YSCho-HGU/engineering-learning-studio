/* Chapter 6.1 pedagogical configuration; no DOM or plotting logic. */
(function(){
"use strict";
const experiments=[
 {values:{mode:"frequency",fs:100,f:10,ns:24},
  en:{title:"Reference: CT and DT",ask:"What changes when time t becomes sample index n?",answer:"Samples occur at t=n/fs. The CT waveform is continuous; the DT graph contains only integer-index samples."},
  ko:{title:"기준 신호: CT와 DT",ask:"연속시간 t가 샘플 인덱스 n으로 바뀌면 무엇이 달라질까요?",answer:"샘플 시점은 t=n/fs입니다. CT 파형은 연속적이고, DT 그래프는 정수 인덱스의 샘플만 나타냅니다."},
  change:{en:"Start: f = 10 Hz, fs = 100 Hz",ko:"기준: f = 10 Hz, fs = 100 Hz"},
  look:{en:"Compare the 0–200 ms CT wave with the first 21 DT samples.",ko:"CT 0–200 ms 파형과 DT의 처음 21개 샘플을 비교하세요."}},
 {values:{mode:"frequency",fs:100,f:20,ns:24},
  en:{title:"Change the signal frequency",ask:"Does the CT signal oscillate faster? What changes in x[n]?",answer:"Doubling f at fixed fs doubles CT cycles per second and doubles F=f/fs in the sampled sequence."},
  ko:{title:"신호 주파수 f 변경",ask:"CT 파형이 더 빠르게 진동하나요? x[n]은 어떻게 변하나요?",answer:"fs를 고정하고 f를 두 배로 하면 CT 진동수와 디지털 주파수 F=f/fs가 모두 두 배가 됩니다."},
  change:{en:"Change f only: 10 → 20 Hz",ko:"f만 변경: 10 → 20 Hz"},
  look:{en:"Compare CT cycles and DT sample values with Step 1.",ko:"1단계와 CT 진동 횟수 및 DT 샘플값을 비교하세요."}},
 {values:{mode:"rate",fs:160,f:20,ns:24},
  en:{title:"Change the sampling rate",ask:"Why does x(t) stay the same while x[n] changes?",answer:"The physical CT signal still has f=20 Hz. More samples per second reduce Ts and F=f/fs, changing the DT sequence."},
  ko:{title:"샘플링 주파수 fs 변경",ask:"x(t)는 같은데 x[n]은 왜 달라질까요?",answer:"CT 신호는 여전히 f=20 Hz입니다. 샘플 간격 Ts가 줄어 샘플링 시점과 F=f/fs가 달라지기 때문입니다."},
  change:{en:"Keep f=20 Hz; change fs: 100 → 160 Hz",ko:"f=20 Hz 유지, fs: 100 → 160 Hz"},
  look:{en:"CT curve stays fixed; sample dots become denser.",ko:"CT 곡선은 그대로이고 샘플 점만 더 촘촘해집니다."}},
 {values:{mode:"alias",fs:100,f:40,ns:24},
  en:{title:"Discover aliasing",ask:"Why do analog 40 Hz and 60 Hz cosines share every sample?",answer:"At integer n, cos(2π(100−40)n/100)=cos(2π40n/100). DTFT also repeats every 2π."},
  ko:{title:"Aliasing 발견",ask:"40 Hz와 60 Hz의 코사인 신호는 왜 모든 샘플이 같을까요?",answer:"정수 n에서 cos(2π(100−40)n/100)=cos(2π40n/100)이며, DTFT도 2π 주기로 반복됩니다."},
  change:{en:"Compare 40 and 60 Hz at fs=100 Hz",ko:"fs=100 Hz에서 40 Hz와 60 Hz 비교"},
  look:{en:"Look for shared black dots, then repeated DTFT peaks.",ko:"검은 샘플 점의 일치와 DTFT 스펙트럼 반복을 찾으세요."}}
];
const choices=[
  {
    "choice": {
      "en": "Only the time axis changes; DT contains integer-index samples",
      "ko": "시간축이 바뀌고 DT에는 정수 인덱스의 샘플만 존재"
    },
    "distractors": [
      {
        "en": "The CT wave disappears entirely",
        "ko": "CT 파형은 완전히 사라진다"
      },
      {
        "en": "Every real time point becomes an independent sample",
        "ko": "모든 실수 시간점이 샘플이 된다"
      }
    ]
  },
  {
    "choice": {
      "en": "The digital frequency F increases",
      "ko": "디지털 주파수 F가 증가한다"
    },
    "distractors": [
      {
        "en": "F stays unchanged",
        "ko": "F는 변하지 않는다"
      },
      {
        "en": "F decreases",
        "ko": "F가 감소한다"
      }
    ]
  },
  {
    "choice": {
      "en": "CT frequency stays fixed, but sample instants change",
      "ko": "CT 주파수는 일정하지만 샘플링 시점이 달라진다"
    },
    "distractors": [
      {
        "en": "The CT signal frequency also increases",
        "ko": "CT 주파수도 증가한다"
      },
      {
        "en": "DT samples are identical at every index",
        "ko": "DT 샘플이 모든 인덱스에서 동일하다"
      }
    ]
  },
  {
    "choice": {
      "en": "The two cosines produce identical integer-index samples",
      "ko": "두 코사인 신호는 동일한 정수 인덱스 샘플을 만든다"
    },
    "distractors": [
      {
        "en": "Their analog curves are identical at every time",
        "ko": "모든 시간에서 연속 파형이 동일하다"
      },
      {
        "en": "Their sampling rates are different",
        "ko": "샘플링 주파수가 서로 다르다"
      }
    ]
  }
];
experiments.forEach((s,i)=>{
 const e=choices[i];
 s.id="ch6-1-e"+(i+1);
 s.focus=[["f"],["f"],["fs"],["f","ns"]][i];
 s.checkpoint={correct:"yes",options:[
  {id:"yes",...e.choice},
  {id:"no1",...e.distractors[0]},
  {id:"no2",...e.distractors[1]}
 ]};
});
window.SSGuidedLessons=window.SSGuidedLessons||{};
window.SSGuidedLessons["ch6-1"]={id:"ch6-1",version:"2.0",experiments};
})();