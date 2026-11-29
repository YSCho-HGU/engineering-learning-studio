/* Complete authored educational paragraphs in English and Korean. */
(function(w){'use strict';w.SSCh567Authored=Object.freeze({
  "5": [
    {
      "background": {
        "en": "Exponential weighting changes whether the Laplace integral converges. Fix x(t) = u(t), vary σ, and compare the weighted signal with the accumulated integral.",
        "ko": "지수 가중은 라플라스 적분의 수렴 여부를 바꿉니다. x(t)=u(t)를 고정하고 σ를 바꾸면서 가중 신호와 누적 적분을 비교하세요."
      },
      "question": {
        "en": "For σ = 0, does the accumulated integral converge as T increases?",
        "ko": "σ=0에서 T가 증가할 때 누적 적분이 수렴할까요?"
      },
      "answer": {
        "en": "No. At σ=0 and ω=0 the integral of 1 over t≥0 diverges. For u(t), the ROC of X(s)=1/s is Re(s)>0.",
        "ko": "아닙니다. σ=0, ω=0에서 t≥0에 대한 1의 적분은 발산합니다. u(t)의 X(s)=1/s에서 ROC는 Re(s)>0입니다."
      }
    },
    {
      "background": {
        "en": "The same Laplace transform expression can represent different time signals. Select the right- or left-sided signal and compare its support, pole, and ROC.",
        "ko": "같은 라플라스 변환식도 ROC에 따라 다른 시간 신호를 나타낼 수 있습니다. 오른쪽·왼쪽 수열을 선택해 시간영역 지지, 극점, ROC를 비교하세요."
      },
      "question": {
        "en": "Does X(s)=1/(s+1) uniquely determine x(t) without an ROC?",
        "ko": "ROC가 없어도 X(s)=1/(s+1)만으로 x(t)가 유일하게 결정될까요?"
      },
      "answer": {
        "en": "No. An exterior ROC gives a right-sided exponential; an interior ROC gives a left-sided exponential.",
        "ko": "아닙니다. 바깥쪽 ROC는 오른쪽 지수신호, 안쪽 ROC는 왼쪽 지수신호를 나타냅니다."
      }
    },
    {
      "background": {
        "en": "Explore elementary Laplace transform pairs. Compare each time-domain signal with its transform and ROC.",
        "ko": "기본 라플라스 변환쌍을 살펴봅니다. 각 시간 신호의 모양, 변환식, ROC를 함께 비교하세요."
      },
      "question": {
        "en": "Why must a transform pair include the ROC as well as the algebraic expression?",
        "ko": "변환쌍에 대수식뿐 아니라 ROC도 필요한 이유는 무엇일까요?"
      },
      "answer": {
        "en": "The ROC tells us where the integral converges and helps determine the time-domain signal.",
        "ko": "ROC는 변환 적분의 수렴 영역을 나타내며 시간 신호를 결정하는 데 필요합니다."
      }
    },
    {
      "background": {
        "en": "Test linearity, time shifting, and other Laplace properties by observing the corresponding signal and s-domain changes.",
        "ko": "선형성, 시간 이동 등 라플라스 변환 성질을 시간 신호 및 s-영역의 변화와 연결해 확인하세요."
      },
      "question": {
        "en": "How does delaying x(t) by t₀ affect X(s)?",
        "ko": "x(t)를 t₀만큼 지연시키면 X(s)는 어떻게 변할까요?"
      },
      "answer": {
        "en": "A time delay multiplies the transform by e^(−st₀), within the applicable ROC.",
        "ko": "시간 지연은 해당 ROC에서 변환식에 e^(−st₀)를 곱합니다."
      }
    },
    {
      "background": {
        "en": "An inverse Laplace transform depends on the ROC. Compare right-sided, left-sided, and two-sided results for the same rational expression.",
        "ko": "역 라플라스 변환은 ROC에 따라 달라집니다. 동일한 유리식에서 오른쪽·왼쪽·양쪽 시간 신호를 비교하세요."
      },
      "question": {
        "en": "How can one rational X(s) produce three different time-domain sequences?",
        "ko": "하나의 유리식 X(s)에서 세 가지 시간영역 신호가 나오는 이유는 무엇일까요?"
      },
      "answer": {
        "en": "Each ROC selects different causal or anti-causal terms in the partial-fraction expansion.",
        "ko": "각 ROC가 부분분수항의 오른쪽 또는 왼쪽 시간방향을 다르게 결정하기 때문입니다."
      }
    },
    {
      "background": {
        "en": "Inspect poles, zeros, and the ROC of a transfer function. Relate them to causality and BIBO stability.",
        "ko": "전달함수의 극점·영점·ROC를 관찰하고 인과성과 BIBO 안정성의 관계를 확인하세요."
      },
      "question": {
        "en": "For a causal continuous-time LTI system, what pole condition ensures BIBO stability?",
        "ko": "인과적 연속시간 LTI 시스템에서 BIBO 안정성은 극점에 어떤 조건을 요구할까요?"
      },
      "answer": {
        "en": "For a proper rational causal transfer function with no unstable pole-zero cancellation, all poles must lie strictly in the left half-plane.",
        "ko": "불안정한 극점·영점 상쇄가 없는 적절한 유리형 인과 시스템에서는 모든 극점이 엄격히 좌반평면에 있어야 합니다."
      }
    },
    {
      "background": {
        "en": "Explore the first-order RC step response. Change the time constant and connect its transient waveform to the system pole.",
        "ko": "1차 RC 시스템의 계단 응답을 관찰합니다. 시정수를 바꾸고 과도 응답과 시스템 극점의 관계를 확인하세요."
      },
      "question": {
        "en": "What happens to the response speed when the RC time constant increases?",
        "ko": "RC 시정수가 커지면 응답 속도는 어떻게 달라질까요?"
      },
      "answer": {
        "en": "The response becomes slower; the pole moves toward the origin on the negative real axis.",
        "ko": "응답이 느려지고 극점은 음의 실수축에서 원점 쪽으로 이동합니다."
      }
    },
    {
      "background": {
        "en": "Vary the damping ratio and natural frequency of a second-order system. Compare overshoot, oscillation, and settling behavior.",
        "ko": "2차 시스템의 감쇠비와 고유진동수를 바꾸면서 오버슈트, 진동, 정착 특성을 비교하세요."
      },
      "question": {
        "en": "How does increasing damping change the step response?",
        "ko": "감쇠비가 증가하면 계단 응답은 어떻게 달라질까요?"
      },
      "answer": {
        "en": "Stronger damping generally reduces overshoot; the exact settling behavior also depends on natural frequency.",
        "ko": "감쇠가 강해지면 일반적으로 오버슈트가 감소하며, 정착 특성은 고유진동수에도 영향을 받습니다."
      }
    }
  ],
  "6": [
    {
      "background": {
        "en": "Digital frequency is periodic with period 2π. Compare samples of two analog cosines and the finite-record DTFT computed from those samples.",
        "ko": "디지털 주파수는 2π 주기성을 가집니다. 두 아날로그 코사인의 표본과 그 표본으로 계산한 유한 길이 DTFT를 비교하세요."
      },
      "question": {
        "en": "Why do Ω and Ω+2π describe the same discrete-time exponential?",
        "ko": "Ω와 Ω+2π가 동일한 이산시간 복소지수를 나타내는 이유는 무엇일까요?"
      },
      "answer": {
        "en": "For integer n, e^(j(Ω+2π)n)=e^(jΩn)e^(j2πn)=e^(jΩn).",
        "ko": "정수 n에 대해 e^(j2πn)=1이므로 두 복소지수는 같습니다."
      }
    },
    {
      "background": {
        "en": "Start from the DTFT definition and compare elementary time-domain sequences with their magnitude and phase spectra.",
        "ko": "DTFT 정의에서 출발해 기본 시간 수열과 크기·위상 스펙트럼의 관계를 비교하세요."
      },
      "question": {
        "en": "Why is X(e^(j0)) a sum of samples rather than automatically their average?",
        "ko": "X(e^(j0))가 자동으로 평균이 아니라 표본의 합이 되는 이유는 무엇일까요?"
      },
      "answer": {
        "en": "At Ω=0 the exponential factor equals 1, so X(e^(j0))=Σx[n]. An average additionally divides by the sample count.",
        "ko": "Ω=0에서는 지수 인자가 1이므로 X(e^(j0))=Σx[n]입니다. 평균을 구하려면 표본 개수로 한 번 더 나누어야 합니다."
      }
    },
    {
      "background": {
        "en": "Delay a signal and compare its spectrum before and after the shift. Magnitude remains unchanged while phase changes linearly.",
        "ko": "신호를 지연시킨 뒤 이동 전후의 스펙트럼을 비교하세요. 크기는 유지되고 위상은 선형으로 변합니다."
      },
      "question": {
        "en": "Can equal magnitude spectra correspond to different time sequences?",
        "ko": "크기 스펙트럼이 같아도 시간 수열이 다를 수 있을까요?"
      },
      "answer": {
        "en": "Yes. Time shift preserves magnitude but changes phase, so phase carries time alignment information.",
        "ko": "그렇습니다. 시간 이동은 크기를 보존하지만 위상을 바꾸므로 시간 위치 정보는 위상에 포함됩니다."
      }
    },
    {
      "background": {
        "en": "A moving-average filter adds rotating phasors. Adjust tap count and digital frequency to see when those phasors cancel.",
        "ko": "이동평균 필터는 회전하는 페이저들을 합합니다. 탭 수와 디지털 주파수를 조절하여 상쇄 조건을 관찰하세요."
      },
      "question": {
        "en": "Why does a four-tap moving average cancel an alternating sequence?",
        "ko": "4탭 이동평균이 교대 부호 수열을 제거하는 이유는 무엇일까요?"
      },
      "answer": {
        "en": "At Ω=π, the four phasors are +1, −1, +1, −1, and their sum is zero.",
        "ko": "Ω=π에서 네 페이저가 +1, −1, +1, −1이므로 합이 0입니다."
      }
    },
    {
      "background": {
        "en": "Apply an M-point moving average to a sampled signal. Compare how useful signal and interference change as the filter length varies.",
        "ko": "M점 이동평균을 표본 신호에 적용합니다. 필터 길이를 바꾸면서 유효 신호와 간섭 성분의 변화를 비교하세요."
      },
      "question": {
        "en": "How does increasing filter length affect noise suppression and time delay?",
        "ko": "필터 길이를 늘리면 잡음 억제와 시간 지연은 어떻게 달라질까요?"
      },
      "answer": {
        "en": "A longer average can suppress rapid variations more strongly, but it may increase delay and blur faster changes.",
        "ko": "더 긴 이동평균은 빠른 변화를 더 억제할 수 있지만 지연과 빠른 변화의 왜곡이 커질 수 있습니다."
      }
    },
    {
      "background": {
        "en": "Compare a sinusoid aligned with a DFT bin to an off-bin sinusoid. Then test a window and zero padding without changing the underlying samples.",
        "ko": "DFT bin에 정렬된 정현파와 정렬되지 않은 정현파를 비교한 뒤, 윈도와 영점 채우기의 효과를 관찰하세요."
      },
      "question": {
        "en": "Does zero padding remove spectral leakage or only sample the spectrum more densely?",
        "ko": "영점 채우기는 스펙트럼 누설을 제거할까요, 아니면 스펙트럼을 더 촘촘히 표시할까요?"
      },
      "answer": {
        "en": "Zero padding increases frequency-grid density but does not eliminate leakage. Windowing changes the leakage pattern.",
        "ko": "영점 채우기는 주파수 격자를 촘촘하게 하지만 누설을 제거하지는 않습니다. 윈도는 누설의 형태를 바꿉니다."
      }
    }
  ],
  "7": [
    {
      "background": {
        "en": "Compare continuous-time waveforms and discrete-time samples on a fixed time axis. Change sampling rate and inspect the relation between sampling frequency and signal bandwidth.",
        "ko": "고정된 시간축에서 연속시간 파형과 이산 표본을 비교합니다. 샘플링률을 바꾸며 신호 대역폭과의 관계를 확인하세요."
      },
      "question": {
        "en": "Would a 50 Hz sampling rate be sufficient for a bandlimited 30 Hz tone?",
        "ko": "30 Hz 성분을 포함한 대역제한 신호에 50 Hz 샘플링률이 충분할까요?"
      },
      "answer": {
        "en": "No. For ideal recovery of a signal with maximum frequency 30 Hz, the sampling rate must exceed 60 Hz.",
        "ko": "아닙니다. 최대 주파수가 30 Hz인 신호의 이상적 복원을 위해서는 샘플링률이 60 Hz보다 커야 합니다."
      },
      "stepsEn": [
        "Uniform samples are taken at t=nTₛ with Tₛ=1/fₛ.",
        "Substitute the sample instants into the continuous-time cosine. Its digital frequency is Ω=2πf/fₛ rad/sample.",
        "When the original signal is bandlimited and the replicas do not overlap, an ideal reconstruction is possible.",
        "Under ideal assumptions, all shifted sinc functions sum to the original continuous-time waveform."
      ],
      "readingsEn": [
        "The time axis is fixed so only the density of samples changes.",
        "Nyquist rate is 2fmax; Nyquist frequency is fₛ/2.",
        "At the Nyquist boundary, phase and amplitude can remain ambiguous."
      ],
      "stepsKo": [
        "연속시간 t에서 정수 sample index n으로 변환합니다.",
        "디지털 주파수는 Ω=2πf/fₛ rad/sample입니다.",
        "신호가 fmax 아래로 대역 제한되어 있으면 복제 스펙트럼이 겹치지 않습니다.",
        "이상적인 sinc interpolation은 대역제한 조건에서 연속신호를 복원합니다."
      ],
      "readingsKo": [
        "시간축을 바꾸지 않아 sampling density만 달라지는 것을 직접 비교합니다.",
        "Nyquist rate=2fmax; Nyquist frequency=fₛ/2입니다.",
        "fₛ=2fmax에서는 경계 정현파의 위상·진폭 복원이 모호할 수 있습니다."
      ]
    },
    {
      "background": {
        "en": "Observe replicated spectra produced by uniform sampling. Adjust sampling rate and signal bandwidth while keeping the frequency axis fixed.",
        "ko": "일정 간격의 표본화로 반복되는 스펙트럼을 관찰합니다. 주파수축을 고정하고 샘플링률과 대역폭을 바꾸세요."
      },
      "question": {
        "en": "What happens when the spacing between spectral replicas becomes smaller than twice the signal bandwidth?",
        "ko": "스펙트럼 복제 간격이 신호 대역폭의 두 배보다 작아지면 어떻게 될까요?"
      },
      "answer": {
        "en": "The replicas overlap, causing aliasing that cannot be uniquely undone from the samples alone.",
        "ko": "복제 스펙트럼이 겹치면서 표본만으로는 유일하게 되돌릴 수 없는 앨리어싱이 발생합니다."
      },
      "stepsEn": [
        "Model ideal sampling as multiplication by a periodic impulse train.",
        "The train has a line spectrum spaced by the sampling angular frequency ωₛ=2π/Tₛ.",
        "Multiplication in time becomes convolution in frequency.",
        "Copies of the original spectrum appear at multiples of ωₛ; they must not overlap for ideal recovery."
      ],
      "readingsEn": [
        "Replicas arise from convolving the signal spectrum with the impulse-train line spectrum.",
        "When sampling frequency changes, the spacing between replicas changes.",
        "An analog anti-alias filter removes unwanted high frequencies before the ADC."
      ],
      "stepsKo": [
        "이상적 sampling을 impulse train의 곱셈으로 표현합니다.",
        "ωₛ=2π/Tₛ이며 CTFS를 통해 유도할 수 있습니다.",
        "시간영역의 곱은 주파수영역의 convolution에 대응합니다.",
        "원본 스펙트럼이 kωₛ마다 반복되며 겹치지 않으면 이상적 복원이 가능합니다."
      ],
      "readingsKo": [
        "주기적 impulse train의 line spectrum과 원신호 스펙트럼을 convolution하기 때문입니다.",
        "샘플링률이 바뀌면 복제본 사이의 거리만 변합니다.",
        "ADC 전에 고주파 성분을 제거해야 겹침을 예방할 수 있습니다."
      ]
    },
    {
      "background": {
        "en": "Compare an analog cosine with its aliased counterpart. Different analog frequencies can produce identical samples at integer sampling instants.",
        "ko": "원래 아날로그 코사인과 앨리어스 코사인을 비교하세요. 서로 다른 주파수가 정수 표본 시각에서 동일한 값을 만들 수 있습니다."
      },
      "question": {
        "en": "Why can a 90 Hz cosine sampled at 100 Hz look like a 10 Hz cosine?",
        "ko": "100 Hz로 표본화한 90 Hz 코사인이 10 Hz 코사인처럼 보이는 이유는 무엇일까요?"
      },
      "answer": {
        "en": "Their sample phases differ by integer multiples of 2π (and cosine is even), so their sample values are identical.",
        "ko": "표본 위상의 차이가 2π의 정수배이고 코사인은 짝함수이므로 표본값이 동일합니다."
      },
      "stepsEn": [
        "Start from a continuous-time cosine with frequency f.",
        "Sampling keeps only the phase at integer sample indices.",
        "Adding an integer multiple of fₛ changes the sample phase by 2π times an integer, which leaves the samples unchanged.",
        "For a real cosine, the apparent frequency can fold into the Nyquist interval."
      ],
      "readingsEn": [
        "Different analog curves can yield the same samples.",
        "An FFT cannot recover analog frequency information that sampling already destroyed.",
        "The same ambiguity can occur in audio, motor vibration, and image moiré."
      ],
      "stepsKo": [
        "연속시간에서는 원래 주파수 f가 파형의 빠르기를 결정합니다.",
        "표본화 후에는 정수 n에서의 위상만 남습니다.",
        "2πmn은 정수 회전이므로 모든 표본이 같습니다.",
        "실수 코사인은 Nyquist 범위 안의 주파수와 구별되지 않을 수 있습니다."
      ],
      "readingsKo": [
        "연속 곡선은 다르지만 표본은 동일할 수 있습니다.",
        "표본 수열에 원래 아날로그 주파수를 식별할 정보가 남지 않습니다.",
        "오디오, 모터 진동, 영상 moiré 등에서 같은 원리가 발생합니다."
      ]
    },
    {
      "background": {
        "en": "Reconstruct a continuous signal from discrete samples with sinc interpolation under ideal bandlimited assumptions.",
        "ko": "대역제한 가정 아래 sinc 보간을 사용해 이산 표본으로부터 연속시간 신호를 복원해 보세요."
      },
      "question": {
        "en": "Why does an ideal sinc interpolator recover a bandlimited signal when the sampling rate is sufficient?",
        "ko": "충분한 샘플링률에서 이상적인 sinc 보간이 대역제한 신호를 복원하는 이유는 무엇일까요?"
      },
      "answer": {
        "en": "Nonoverlapping spectral replicas permit an ideal low-pass filter to isolate the original spectrum.",
        "ko": "겹치지 않은 복제 스펙트럼에서 이상적 저역통과 필터가 원래 스펙트럼만 추출할 수 있기 때문입니다."
      },
      "stepsEn": [
        "Choose an ideal low-pass reconstruction filter that extracts the original baseband and compensates for sampling amplitude scaling.",
        "The corresponding impulse response has the shape of a normalized sinc function.",
        "Every sample contributes a shifted sinc pulse; add all contributions.",
        "The infinite sinc interpolation sum recovers the original waveform under ideal bandlimited sampling assumptions."
      ],
      "readingsEn": [
        "At sampling instants, shifted sinc functions are zero at other integer sample indices.",
        "Between samples, interpolation uses weighted contributions from many samples rather than joining dots with straight lines.",
        "Using only 101 samples approximates the infinite sum; edge errors may reflect truncation."
      ],
      "stepsKo": [
        "이상적 LPF는 baseband를 선택하고 impulse-train sampling의 1/Tₛ 배율을 보상합니다.",
        "정규화 sinc(x)=sin(πx)/(πx)를 사용합니다.",
        "각 표본이 shifted sinc 함수를 만들고 모두 더해집니다.",
        "대역제한과 fₛ>2fmax 등 이상적 가정 아래 무한합이 원신호를 복원합니다."
      ],
      "readingsKo": [
        "sinc(k)=0 for nonzero integer k이므로 다른 표본의 기여가 사라집니다.",
        "단순 직선 연결이 아니라 주변 모든 표본의 sinc 가중합입니다.",
        "이 그래프는 101개 표본만 사용한 근사입니다. 가장자리 오차는 truncation 때문일 수 있습니다."
      ]
    },
    {
      "background": {
        "en": "Place an anti-alias filter before the ADC. Compare passband preservation and stopband suppression at different cutoff frequencies.",
        "ko": "ADC 앞에 안티앨리어싱 필터를 배치합니다. 차단 주파수에 따른 통과대역 보존과 저지대역 감쇠를 비교하세요."
      },
      "question": {
        "en": "Why must anti-alias filtering occur before, not after, sampling?",
        "ko": "안티앨리어싱 필터링을 표본화 이후가 아니라 이전에 해야 하는 이유는 무엇일까요?"
      },
      "answer": {
        "en": "Once unwanted frequencies have aliased into the sampled band, digital filtering cannot generally identify their original analog frequencies.",
        "ko": "원하지 않는 고주파 성분이 표본 대역에 접혀 들어오면 디지털 필터만으로 원래 아날로그 주파수를 일반적으로 구분할 수 없기 때문입니다."
      },
      "stepsEn": [
        "Identify the wanted 25 Hz signal and unwanted 140 Hz interference; the ADC Nyquist frequency is 80 Hz.",
        "Without filtering, 140 Hz interference aliases to 20 Hz after sampling at 160 Hz.",
        "An analog filter suppresses unwanted frequencies before the ADC.",
        "After sampling, digital processing cannot generally distinguish two analog frequencies that have folded to the same sample sequence."
      ],
      "readingsEn": [
        "The sequence is analog filter, then ADC, then digital processing.",
        "The filter transition band must be planned relative to the ADC Nyquist frequency.",
        "A high-frequency vibration should not appear as a low-frequency sensor fault."
      ],
      "stepsKo": [
        "ADC의 Nyquist frequency는 80 Hz입니다.",
        "140 Hz 간섭은 20 Hz 저주파 간섭으로 나타납니다.",
        "아날로그 anti-alias filter가 간섭의 크기를 줄입니다.",
        "ADC 이후 디지털 필터는 이미 겹친 원래 성분을 식별하지 못합니다."
      ],
      "readingsKo": [
        "아날로그 필터 → ADC → 디지털 필터의 순서가 중요합니다.",
        "필터의 통과대역과 전이대역은 Nyquist frequency 아래에서 설계합니다.",
        "기계 센서의 고주파 진동이 저주파 고장 성분처럼 보이는 오류를 막습니다."
      ]
    },
    {
      "background": {
        "en": "Keep the sampling rate fixed and vary ADC bit depth. Distinguish sampling in time from quantization of amplitude.",
        "ko": "샘플링률을 고정하고 ADC 비트 수를 변경하세요. 시간 표본화와 진폭 양자화를 구분해 관찰합니다."
      },
      "question": {
        "en": "What changes when ADC bit depth increases while sampling frequency stays fixed?",
        "ko": "샘플링률을 유지한 채 ADC 비트 수를 늘리면 무엇이 달라질까요?"
      },
      "answer": {
        "en": "Amplitude resolution improves and quantization error usually decreases, while the sample times remain unchanged.",
        "ko": "진폭 분해능이 향상되고 일반적으로 양자화 오차가 줄어들지만 표본 시각은 그대로 유지됩니다."
      },
      "stepsEn": [
        "Sampling selects when to measure the analog signal.",
        "Quantization maps each sampled amplitude to one of a finite number of levels.",
        "Nearest-level rounding has an error bound of half a step when the signal does not saturate.",
        "The familiar ideal SQNR formula assumes a full-scale sinusoid and ideal quantization noise; finite simulation values can differ."
      ],
      "readingsEn": [
        "Sampling affects time resolution; quantization affects amplitude resolution.",
        "Increasing bit depth decreases the spacing between amplitude levels.",
        "Real ADCs also exhibit thermal noise, jitter, nonlinearity, and saturation."
      ],
      "stepsKo": [
        "시간축에서 언제 측정할지를 결정합니다.",
        "이 예제는 입력 범위 [−1,1]에서 2ᴮ개 균일한 레벨을 사용합니다.",
        "포화되지 않고 최근접 레벨로 반올림할 때의 오차 상한입니다.",
        "이상적인 full-scale 정현파, 고해상도 균일 양자화 및 백색 양자화 잡음 가정에 따른 근사입니다. 현재 화면의 끝점 포함 양자화기와 유한 표본의 실측 SQNR은 다를 수 있습니다."
      ],
      "readingsKo": [
        "Sampling은 시간 분해능, Quantization은 진폭 분해능과 관련됩니다.",
        "비트 수를 늘리면 레벨 간격이 줄어듭니다.",
        "실제 ADC에는 열잡음, 지터, 비선형성, 포화 등 다른 오차도 있습니다."
      ]
    },
    {
      "background": {
        "en": "Compare a zero-order hold DAC waveform with ideal bandlimited reconstruction. Observe staircase behavior and spectral imaging.",
        "ko": "영차 유지(ZOH) DAC 출력과 이상적 대역제한 복원을 비교하세요. 계단형 파형과 스펙트럼 영상을 관찰합니다."
      },
      "question": {
        "en": "Why does a zero-order hold produce a staircase waveform instead of the ideal reconstructed signal?",
        "ko": "영차 유지 출력이 이상적인 복원 신호가 아니라 계단형 파형이 되는 이유는 무엇일까요?"
      },
      "answer": {
        "en": "It holds each sample constant for one sampling interval rather than using an ideal sinc reconstruction kernel.",
        "ko": "각 표본을 한 샘플링 구간 동안 일정하게 유지하기 때문이며, 이상적인 sinc 복원 커널을 사용하지 않습니다."
      },
      "stepsEn": [
        "The DAC converts digital sample values into a physical output.",
        "A zero-order hold keeps each value constant until the next sample arrives.",
        "The hold has a frequency-dependent sinc-shaped attenuation and a delay.",
        "A reconstruction filter removes images, but exact sinc interpolation also requires compensation for ZOH passband droop and delay."
      ],
      "readingsEn": [
        "A stair-step DAC output differs from the original sine wave and includes spectral images.",
        "At a fixed time scale, increasing sampling rate makes each held step narrower.",
        "A physical analog reconstruction filter smooths the DAC output."
      ],
      "stepsKo": [
        "DAC는 이산시간 표본을 전압·전류 출력으로 변환합니다.",
        "각 값을 다음 샘플이 올 때까지 유지하여 계단형 파형을 만듭니다.",
        "ZOH는 주파수에 따른 magnitude droop과 지연을 갖습니다.",
        "ZOH에 의한 passband의 sinc droop과 지연을 정확히 보상하려면 equalization이 추가로 필요합니다. 이상적 sinc 보간은 impulse-sampled 신호에 대한 별도 모델입니다."
      ],
      "readingsKo": [
        "계단형 출력은 원래 정현파와 다르며 고주파 image를 포함합니다.",
        "샘플링률만 바꾸면 계단 폭이 달라집니다.",
        "실제 DAC 뒤의 analog reconstruction filter가 계단 성분을 완화합니다."
      ]
    }
  ]
});})(window);
