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
 ['upload','A peak was found in the graph and looks meaningful.',{peak:'64 Hz',bin:'k = 64',unit:'hz'},false]
];
for(const [id,answer,actual,expected] of cases){
 const result=evaluate(id,answer,actual);
 assert.equal(result.ok,expected,id+' '+answer+' -> '+JSON.stringify(result));
 assert.equal(result.checks.length,4);
 assert.equal(result.assessment,'formative-paraphrase-check');
}
assert.equal(evaluate('unknown','text',{}).ok,false);
console.log('PASS: '+cases.length+' contextual FFT reflection rubric test cases');
