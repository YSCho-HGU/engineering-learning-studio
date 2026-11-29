/* Full English teaching copy, paired with existing authored Korean lesson text. */
(function(window){'use strict';window.SSCh8AuthoredLessons=Object.freeze([
  {
    "desc": "Compare the time-domain exponential with its pole and ROC. Keep the sample interval fixed and vary a.",
    "steps": [
      "Write the bilateral Z-transform as a weighted sum over every integer sample.",
      "Because u[n] is zero for n < 0, only samples starting at n = 0 contribute.",
      "Use the geometric-series identity, which requires |az⁻¹| < 1.",
      "The pole is z = a and the ROC is the region outside that pole; check whether it contains the unit circle."
    ],
    "titles": [
      "Z 변환 정의에서 시작하기",
      "오른쪽 지수수열 대입하기",
      "기하급수 합 계산하기",
      "극점과 ROC 확인하기"
    ],
    "readings": [
      "Increasing a toward 1 makes the time-domain tail decay more slowly.",
      "The right-sided sequence has an ROC outside its pole.",
      "For a causal rational LTI system, stability requires poles strictly inside the unit circle."
    ],
    "readingTitles": [
      "극점 반지름",
      "인과성",
      "안정성"
    ],
    "check": [
      "Does the DTFT of x[n] = (1.05)ⁿu[n] exist as an ordinary convergent sum?",
      "No. The ROC |z| > 1.05 does not contain the unit circle."
    ]
  },
  {
    "desc": "Choose a right-sided or left-sided impulse response. Derive each transform from its summation limits, then compare the ROCs.",
    "steps": [
      "Select one impulse response in Change. The right-sided sequence has n ≥ 0; the left-sided sequence has n ≤ −1.",
      "Insert the selected h[n] into the bilateral Z-transform and identify the correct summation limits.",
      "For the left-sided sequence substitute k = −n. Both geometric sums simplify to the same rational expression, but in different regions.",
      "The transform alone is insufficient: the ROC identifies which of the two inverse sequences is intended."
    ],
    "titles": [
      "시간영역 수열 선택하기",
      "합산 범위 결정하기",
      "기하급수 전개하기",
      "ROC를 비교하여 결론 내리기"
    ],
    "readings": [
      "For the right-sided sequence the sum begins at n = 0; for the left-sided sequence it extends through n ≤ −1.",
      "Both sums simplify to H(z) = 1/(1−0.8z⁻¹), although their convergence conditions differ.",
      "The pole is z = 0.8 in either case. Only the exterior ROC includes the unit circle."
    ],
    "readingTitles": [
      "시간영역의 지지 구간",
      "동일한 대수식",
      "ROC가 주는 유일성"
    ],
    "check": [
      "For a = 0.8, what is identical and what differs between the two Z-transforms?",
      "Their rational expression and pole are identical. The right-sided ROC is |z| > 0.8; the left-sided ROC is |z| < 0.8."
    ]
  },
  {
    "desc": "Build a two-sided sequence by adding right-sided and left-sided components. Find the common region in which both transforms converge.",
    "steps": [
      "The right-sided exponential requires an exterior ROC |z| > a.",
      "The left-sided exponential requires an interior ROC |z| < b.",
      "The sum converges on the intersection a < |z| < b.",
      "When a < 1 < b, the unit circle is inside the ROC; a two-sided LTI impulse response can therefore be stable."
    ],
    "titles": [
      "오른쪽 수열의 ROC",
      "왼쪽 수열의 ROC",
      "수렴 영역 교집합",
      "단위원 포함 여부 확인"
    ],
    "readings": [
      "Both boundary circles are excluded from the ROC. Also identify the two zeros in the displayed Z-plane.",
      "The sequence contains samples on both n ≥ 0 and n ≤ −1.",
      "Causality depends on time support, while BIBO stability depends on absolute summability and the unit-circle ROC."
    ],
    "readingTitles": [
      "고리형 ROC",
      "양쪽 시간영역 지지",
      "인과성과 안정성 구분"
    ],
    "check": [
      "If a = 0.4 and b = 1.8, does the ROC contain the unit circle?",
      "Yes. The annular region 0.4 < |z| < 1.8 contains |z| = 1."
    ]
  },
  {
    "desc": "Factor a second-order rational transform, derive its partial-fraction coefficients, and use the ROC to reconstruct its time-domain sequence.",
    "steps": [
      "Identify the two distinct poles a and b, with a < b.",
      "Equate the constant and z⁻¹ coefficients to obtain A + B = 1 and bA + aB = 0. Thus A = −a/(b−a) and B = b/(b−a). For a = 0.5 and b = 2, A = −1/3 and B = 4/3.",
      "An exterior ROC makes both terms right-sided; an annular ROC makes one right-sided and one left-sided; an interior ROC makes both left-sided.",
      "Multiply each inverse sequence by its coefficient, add the terms, and verify that the ROC intersection matches the selected region."
    ],
    "titles": [
      "인수분해와 극점 식별",
      "부분분수 계수 계산",
      "각 항의 ROC 적용",
      "시간수열 복원 및 확인"
    ],
    "readings": [
      "Compute A and B explicitly; selecting the pole locations alone does not complete the inverse transform.",
      "The exterior, annular, and interior ROCs produce three distinct time-domain sequences.",
      "The component sequences are displayed on the same axes so their signed sum can be interpreted."
    ],
    "readingTitles": [
      "계수부터 계산하기",
      "세 가지 역변환 결과",
      "두 시간 그래프의 역할"
    ],
    "check": [
      "For a = 0.5, b = 2 and ROC 0.5 < |z| < 2, what is x[n]?",
      "A = −1/3 and B = 4/3, so x[n] = −(1/3)(0.5)ⁿu[n] − (4/3)(2)ⁿu[−n−1]."
    ]
  },
  {
    "desc": "Move a single real pole and compare the impulse-response decay with the frequency-response magnitude.",
    "steps": [
      "The recurrence uses the previous output y[n−1], so the filter has memory.",
      "With zero initial conditions, the Z-transform gives H(z) = (1−a)/(1−az⁻¹).",
      "For the causal response the ROC is |z| > |a|, and 0 < a < 1 puts the unit circle inside it.",
      "On the unit circle, increasing a toward 1 emphasizes low frequencies relative to high frequencies."
    ],
    "titles": [
      "차분방정식 확인",
      "Z 변환 적용",
      "극점과 ROC 식별",
      "단위원 응답 계산"
    ],
    "readings": [
      "A larger a produces a longer-decaying impulse response.",
      "The same pole movement changes the attenuation of high frequencies.",
      "An analogous recursive smoother is used with IoT sensor readings such as temperature and humidity."
    ],
    "readingTitles": [
      "임펄스 응답의 길이",
      "주파수 선택성",
      "실제 응용"
    ],
    "check": [
      "Which filter has a longer memory, a = 0.95 or a = 0.2?",
      "a = 0.95. Its impulse-response tail decays more slowly."
    ]
  },
  {
    "desc": "Use a moving-average filter to connect time-domain cancellation, a notch in frequency response, and zeros on the unit circle.",
    "steps": [
      "The output averages N consecutive input samples, which may cancel positive and negative contributions.",
      "The frequency response is the vector sum of N phasors. For Ω = 2πm/N, m = 1, …, N−1, the phasors sum to zero.",
      "At z = eʲΩ, a zero of H(z) on the unit circle corresponds to a notch for that sinusoidal frequency.",
      "The N-point moving-average FIR has finite support and is BIBO stable. Its DC gain is 1."
    ],
    "titles": [
      "시간영역 이동평균",
      "페이저 상쇄로 해석",
      "주파수 notch와 영점 연결",
      "FIR 구조와 안정성"
    ],
    "readings": [
      "With N = 4 and Ω = π/2, the average of four successive sinusoidal samples is zero.",
      "The selected frequency lies at a notch where the magnitude response is zero.",
      "The corresponding point z = eʲΩ is a zero on the unit circle; the origin carries the repeated pole in this representation."
    ],
    "readingTitles": [
      "시간영역 상쇄",
      "주파수 notch 찾기",
      "단위원 영점 식별"
    ],
    "check": [
      "Why is the output zero when N = 4 and Ω = π/2?",
      "The four phasors sum to 1 + j − 1 − j = 0. The time-domain average over a complete cycle is also zero."
    ]
  },
  {
    "desc": "Compare the absolute partial sums and ROCs of right-sided and left-sided exponentials. Distinguish causality from stability.",
    "steps": [
      "A right-sided impulse response is causal; a left-sided impulse response is anti-causal. Neither property alone proves stability.",
      "Increase M and observe whether the first M absolute-value terms approach a finite sum.",
      "For a right-sided exponential the sum converges when |a| < 1; for the corresponding left-sided exponential it converges when |a| > 1.",
      "A discrete-time LTI system is BIBO stable precisely when the ROC includes the unit circle."
    ],
    "titles": [
      "시간영역 지지 구간 판별",
      "절대 부분합 계산",
      "기하급수 수렴 조건",
      "ROC와 BIBO 안정성 연결"
    ],
    "readings": [
      "A right-sided sequence has samples at n ≥ 0; a left-sided sequence at n ≤ −1.",
      "Partial sums are numerical evidence, but the geometric-series condition determines convergence rigorously.",
      "The ROC differs between causal and anti-causal choices, which can change their stability."
    ],
    "readingTitles": [
      "A · 시간영역 지지",
      "B · 수렴 확인",
      "C · ROC로 확인"
    ],
    "check": [
      "Does the absolute sum converge for an anti-causal sequence with a = 1.2?",
      "Yes. The sum is Σₖ₌₁∞(1.2)⁻ᵏ = 1/(1.2−1) = 5."
    ]
  },
  {
    "desc": "Explore a recursive sensor smoother. Vary a and compare noise suppression, response speed, and the stored previous output.",
    "steps": [
      "The measured input combines the underlying signal and deterministic simulated noise. The previous output starts from y[−1] = 20.",
      "Update the stored state at every sample: compute the new output, then save it as y_prev.",
      "With zero initial conditions the transfer function is H(z) = (1−a)/(1−az⁻¹). The pole controls memory and stability.",
      "Increasing a smooths noise more strongly but makes the output follow a step change more slowly."
    ],
    "titles": [
      "센서 입력 모델링",
      "상태 업데이트 구현",
      "코드와 전달함수 연결",
      "공학적 절충 평가"
    ],
    "readings": [
      "The noise is generated by a reproducible simulation; these are not live sensor measurements.",
      "The underlying signal changes from 20 to 25 at n = 12. The filtered output approaches the new level with a delay.",
      "An MCU must preserve y_prev between samples. Sampling frequency also affects the response in physical time."
    ],
    "readingTitles": [
      "측정 데이터 관찰",
      "계단 변화 응답",
      "MCU 구현 시 고려사항"
    ],
    "check": [
      "What improves and what gets worse when a increases from 0.3 to 0.9?",
      "High-frequency noise suppression improves, but the filter tracks genuine signal changes more slowly."
    ]
  }
]);})(window);
