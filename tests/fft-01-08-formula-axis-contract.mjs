/** FFT01–08 formulas, axis semantics and cross-module consistency.
 * Run from repository root: node tests/fft-01-08-formula-axis-contract.mjs
 * Source and numerical contract, NOT rendered-browser visual certification.
 */
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {resolve} from "node:path";
import {fileURLToPath} from "node:url";
import vm from "node:vm";

const root=resolve(fileURLToPath(new URL("..",import.meta.url)));
const file=async name=>readFile(resolve(root,"signals-systems",name),"utf8");
const expect=(text,fragment,context)=>assert.ok(text.includes(fragment),context+" missing "+fragment);
const close=(a,b,epsilon=1e-8)=>assert.ok(Math.abs(a-b)<=epsilon,`Expected ${a} ~= ${b}`);

const pagePaths=[
 "applications-fft-lab.html",
 "applications-fft-resolution.html",
 "applications-dft-fft.html",
 "applications-fft-dtmf.html",
 "applications-fft-sound-fingerprint.html",
 "applications-fft-upload.html",
 "applications-fft-image.html",
 "applications-chirp-stft.html"
];
for(const p of pagePaths){const src=await file(p);expect(src,'<main',p);assert.ok(!/\bundefined\b/.test(src.slice(0,250)),"bad heading "+p)}

const foundation=await file("assets/ss-app-fft-foundations.js");
const resolution=await file("assets/ss-app-fft-resolution.js");
const dftfft=await file("assets/ss-app-dft-fft-simple.js");
const dtmf=await file("assets/ss-dtmf-decoder.js");
const sound=await file("assets/ss-sound-fingerprint.js");
const upload=await file("assets/ss-fft-upload.js");
const image=await file("assets/ss-image-fft.js");
const stft=await file("assets/ss-app-chirp-stft.js");
const path=await file("assets/ss-fft-study-path.js");

expect(foundation,"normalizedSpacing:1/n","FFT01 dimensionless frequency");
expect(resolution,"grid:fs/M","FFT02 padded frequency grid");
expect(resolution,'Observed-record grid fs/N',"FFT02 original samples grid");
expect(resolution,'FFT display grid fs/M',"FFT02 output grid");
expect(dftfft,'Bin spacing fs/N',"FFT03 DFT-bin metric");
expect(dtmf,'plotLabel("Frequency (Hz)","주파수 (Hz)")',"FFT04 frequency axis locale");
expect(sound,'plotLabel("Frequency (Hz)","주파수 (Hz)")',"FFT05 frequency axis locale");
expect(upload,'a.fs===null?tr("Normalized frequency (cycles/sample)"',"FFT06 unknown-fs axis");
expect(image,'cycles/pixel',"FFT07 spatial frequency unit");
expect(stft,'binSpacing:fs/L,displaySpacing:fs/M',"FFT08 distinct STFT grids");
expect(stft,'labelX:plotLabel("Time (s)","시간 (s)")',"FFT08 localized time axis");
expect(stft,'labelY:plotLabel("Frequency (Hz)","주파수 (Hz)")',"FFT08 localized frequency axis");
expect(stft,'Relative STFT magnitude (dB), not calibrated power',"FFT08 magnitude dB is not PSD");
expect(path,"Neither grid spacing alone guarantees resolving two tones.","Shared frequency-resolution caution");

const window={ELSLanguage:{get:()=>"en"}};
const document={readyState:"loading",addEventListener(){}};
vm.runInNewContext(stft,{window,document},{filename:"ss-app-chirp-stft.js",timeout:5000});
const api=window.SSChirpSTFT;
assert.ok(api?.analyze&&api?.compareAnalyses,"STFT calculation API");

for(const fs of [512,1024]){
 const params={fs,duration:2,f0:20,f1:180,shape:"rising",L:128,overlap:75,window:"hann",padding:1};
 const [short,long]=api.compareAnalyses(params,"window");
 close(short.windowTime,64/fs);close(long.windowTime,256/fs);
 close(short.binSpacing,fs/64);close(long.binSpacing,fs/256);
 const [lo,hi]=api.compareAnalyses(params,"overlap");
 assert.equal(lo.H,128);assert.equal(hi.H,32);
 close(lo.windowTime,hi.windowTime);close(lo.binSpacing,hi.binSpacing);
 const [base,pad]=api.compareAnalyses(params,"padding");
 assert.equal(base.M,128);assert.equal(pad.M,256);
 close(base.binSpacing,pad.binSpacing);
 close(base.displaySpacing,2*pad.displaySpacing);
 assert.equal(base.H,pad.H);assert.equal(base.frameCount,pad.frameCount);
 assert.ok(base.samples.every((v,i)=>v===pad.samples[i]),"zero-padding must not change acquired samples");
 assert.ok(base.centers.every((v,i)=>v===pad.centers[i]),"zero-padding must not change analysis times");
 assert.ok(pad.frames.length>0);
}
console.log("PASS FFT01–08 axis/formula source contract and FFT08 mathematical invariants");
