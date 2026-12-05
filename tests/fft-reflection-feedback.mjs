import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../signals-systems/assets/ss-fft-reflection-feedback.js',import.meta.url),'utf8');
const env={};
runInNewContext(source,env);
const evaluate=env.SSFFTReflection.evaluate;
const cases=[
 ['algorithm','Direct DFT and FFT have the same coefficients; maximum error is near zero because of finite precision rounding.',{error:'2.4e-14'},true],
 ['algorithm','The FFT looks interesting and produces a graph.',{error:'2.4e-14'},false],
 ['algorithm','The DFT and FFT are different and not the same, but the error is near zero due to rounding.',{error:'2.4e-14'},false],
 ['algorithm','DFT and FFT agree and the error is 12 because of rounding.',{error:'2.4e-14'},false],
 ['fingerprint','At f0 = 220 Hz, the harmonic peaks have different relative amplitudes and therefore timbre differs.',{f0:220,harmonicText:'Strongest partial h = 5'},true],
 ['fingerprint','The harmonic graph has a different amplitude at f0 = 330 Hz.',{f0:220,harmonicText:'Strongest partial h = 5'},false],
 ['fingerprint','고조파 h = 5의 상대 크기 차이로, 기본주파수의 음높이는 같아도 음색이 달라진다.',{f0:220,harmonicText:'Strongest partial h = 5'},true],
 ['upload','The FFT peak is 64 Hz at bin k = 64; with a known sampling rate its frequency is in Hz.',{peak:'64 Hz',bin:'k = 64',unit:'hz'},true],
 ['upload','The FFT peak is 64 cycles/sample at bin k = 64; without sampling rate metadata only cycles/sample is justified, not Hz.',{peak:'0.06250 cycles/sample',bin:'k = 64',unit:'unknown'},true],
 ['upload','The FFT shows a peak at 64 Hz and the sample rate is 1024.',{peak:'0.06250 cycles/sample',bin:'k = 64',unit:'unknown'},false],
 ['upload','A peak was found in the graph and looks meaningful.',{peak:'64 Hz',bin:'k = 64',unit:'hz'},false],
 ['algorithm','Both DFT and FFT agree; their coefficient error is approximately zero from floating point precision. The algorithms differ in speed, not in result.',{error:'2.4e-14'},true],
 ['algorithm','직접 DFT와 FFT의 계수는 동일하고 최대 오차는 거의 0으로, 부동 소수점 연산 정밀도 때문이다.',{error:'2.4e-14'},true],
 ['fingerprint','The spectrum exhibits harmonics at reference f0 = 220 Hz; their relative strengths shape the timbre, even at identical pitch.',{f0:220,harmonicText:'Strongest partial h = 5'},true],
 ['fingerprint','기음 220 Hz의 배음 세기 비율이 서로 달라 음색 차이가 생긴다.',{f0:220,harmonicText:'Strongest partial h = 5'},true],
 ['upload','At k = 64 the dominant spectral component is 64 Hz; this physical frequency is allowed because the sampling interval is known.',{peak:'64 Hz',bin:'k = 64',unit:'hz'},true],
 ['algorithm','DFT and FFT are identical but their coefficients are not the same. The error is near zero because of rounding.',{error:'2.4e-14'},false],
 ['fingerprint','At f0 = 220 Hz harmonics have different amplitudes, but harmonics do not affect timbre.',{f0:220,harmonicText:'Strongest partial h = 5'},false],
 ['upload','The FFT peak is at bin k = 64; because fs is missing the FFT automatically knows Hz from the samples.',{peak:'0.06250 cycles/sample',bin:'k = 64',unit:'unknown'},false]
];
for(const [id,answer,actual,expected] of cases){
 const result=evaluate(id,answer,actual);
 assert.equal(result.ok,expected,id+' '+answer+' -> '+JSON.stringify(result));
 assert.equal(result.checks.length,4);
 assert.equal(result.assessment,'formative-paraphrase-check');
}
assert.equal(evaluate('unknown','text',{}).ok,false);
console.log('PASS: '+cases.length+' contextual FFT reflection rubric test cases');
