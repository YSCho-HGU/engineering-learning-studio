/* FFT08 evidence-based tradeoff journey, desktop and mobile. */
import {chromium} from "@playwright/test";
import assert from "node:assert/strict";
const browser=await chromium.launch({headless:true});
const root=process.env.SS_TEST_BASE||"http://127.0.0.1:8765";
try{
 for(const width of [390,768,1366]){
  const page=await browser.newPage({viewport:{width,height:844}});
  const errors=[];page.on("pageerror",e=>errors.push(String(e.message)));
  await page.goto(root+"/signals-systems/applications-chirp-stft.html",{waitUntil:"domcontentloaded"});
  await page.locator("#stft-spectrogram rect[fill^='rgb']").first().waitFor({timeout:20000});
  if(width<=860){
   assert.equal(await page.locator("#stft-settings").evaluate(el=>el.open),false);
   await page.locator("#stft-settings-summary").click();
  }
  const graph=page.locator("#stft-tradeoff-results");
  assert.equal(await graph.isVisible(),false,"independent prediction gate");
  await page.locator("#stft-tradeoff-prediction").selectOption("time");
  await page.locator("#stft-tradeoff-reveal").click();
  assert.equal(await graph.isVisible(),true,"window comparison revealed");
  assert.match(await page.locator("#stft-tradeoff-metrics").innerText(),/125.0 ms/);
  assert.match(await page.locator("#stft-tradeoff-metrics").innerText(),/500.0 ms/);
  await page.locator("#stft-tradeoff-explanation").selectOption("duration");
  await page.locator("#stft-tradeoff-check").click();
  assert.equal(await page.locator("#stft-tradeoff-feedback").getAttribute("data-result"),"correct");
  await page.locator("#stft-compare-kind").selectOption("overlap");
  assert.equal(await graph.isVisible(),false,"new prediction required when changing independent variable");
  await page.locator("#stft-tradeoff-prediction").selectOption("same");
  await page.locator("#stft-tradeoff-reveal").click();
  assert.match(await page.locator("#stft-tradeoff-metrics").innerText(),/H=128/);
  assert.match(await page.locator("#stft-tradeoff-metrics").innerText(),/H=32/);
  await page.locator("#stft-tradeoff-explanation").selectOption("overlap");
  await page.locator("#stft-tradeoff-check").click();
  assert.equal(await page.locator("#stft-tradeoff-feedback").getAttribute("data-result"),"correct");
  // Third experiment: M doubles while source samples, L and H stay identical.
  await page.locator("#stft-compare-kind").selectOption("padding");
  assert.equal(await graph.isVisible(),false,"padding must require fresh independent prediction");
  await page.locator("#stft-tradeoff-prediction").selectOption("grid");
  await page.locator("#stft-tradeoff-reveal").click();
  assert.equal(await graph.isVisible(),true,"zero-padding comparison revealed");
  const numbers=await page.evaluate(()=>{
   const opts={fs:512,duration:2,f0:20,f1:180,L:128,overlap:75,window:"hann",padding:1,shape:"rising"};
   const [a,b]=window.SSChirpSTFT.compareAnalyses(opts,"padding");
   return {L:[a.L,b.L],M:[a.M,b.M],H:[a.H,b.H],fsOverL:[a.binSpacing,b.binSpacing],fsOverM:[a.displaySpacing,b.displaySpacing],frames:[a.frameCount,b.frameCount],sameSamples:a.samples.every((x,i)=>x===b.samples[i]),sameTimes:a.centers.every((x,i)=>x===b.centers[i])};
  });
  assert.deepEqual(numbers.L,[128,128]);assert.deepEqual(numbers.M,[128,256]);
  assert.deepEqual(numbers.H,[32,32]);assert.deepEqual(numbers.fsOverL,[4,4]);
  assert.deepEqual(numbers.fsOverM,[4,2]);assert.deepEqual(numbers.frames,[29,29]);
  assert.ok(numbers.sameSamples&&numbers.sameTimes,"padding must not change observations");
  assert.match(await page.locator("#stft-tradeoff-metrics").innerText(),/fs\/M=2.00 Hz/);
  await page.locator("#stft-tradeoff-explanation").selectOption("interpolation");
  await page.locator("#stft-tradeoff-check").click();
  assert.equal(await page.locator("#stft-tradeoff-feedback").getAttribute("data-result"),"correct");
  await page.locator("#stft-tradeoff-reset").click();
  await page.locator("#stft-tradeoff-prediction").selectOption("same");
  await page.locator("#stft-tradeoff-reveal").click();
  await page.locator("#stft-tradeoff-explanation").selectOption("padding");
  await page.locator("#stft-tradeoff-check").click();
  assert.equal(await page.locator("#stft-tradeoff-feedback").getAttribute("data-result"),"retry","new data claim must not be accepted");
  // Changing fs must never leave hard-coded default-frequency explanations.
  await page.locator("#stft-tradeoff-reset").click();
  await page.locator("#stft-fs").selectOption("1024");
  await page.locator("#stft-compare-kind").selectOption("padding");
  await page.locator("#stft-tradeoff-prediction").selectOption("grid");
  await page.locator("#stft-tradeoff-reveal").click();
  const dynamic=await page.locator("#stft-compare-insight").innerText();
  assert.match(dynamic,/fs\/M from 8(?:\.00)? Hz to 4(?:\.00)? Hz/);
  assert.match(dynamic,/fs\/L=8(?:\.00)? Hz/);
  assert.doesNotMatch(dynamic,/from 4 Hz to 2 Hz/,"stale default sample-rate explanation");
  await page.locator("#stft-compare-kind").selectOption("window");
  await page.locator("#stft-tradeoff-prediction").selectOption("time");
  await page.locator("#stft-tradeoff-reveal").click();
  const windowExplanation=await page.locator("#stft-compare-insight").innerText();
  assert.match(windowExplanation,/62\.50 ms/);
  assert.match(windowExplanation,/250\.00 ms/);
  await page.locator("#stft-language").selectOption("ko");
  assert.match(await page.locator("#stft-tradeoff-question").innerText(),/FFT 길이|두 배|격자/);
  const axesKo=await page.locator("#stft-spectrogram .ss-stft-axis-label").allTextContents();
  assert.ok(axesKo.some(t=>t.includes("시간"))&&axesKo.some(t=>t.includes("주파수")),"STFT axes must localize in Korean mode");
  const eq4Ko=await page.locator("#stft-eq4-label").innerText();
  assert.match(eq4Ko,/상대 크기|dB/);
  assert.doesNotMatch(eq4Ko,/Power Spectrogram/);
  await page.locator("#stft-language").selectOption("en");
  const axesEn=await page.locator("#stft-spectrogram .ss-stft-axis-label").allTextContents();
  assert.ok(axesEn.some(t=>t.includes("Time"))&&axesEn.some(t=>t.includes("Frequency")),"STFT axes must localize in English mode");
  await page.locator("#stft-tradeoff-reset").click();
  assert.equal(await graph.isVisible(),false);
  const excess=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  assert.ok(excess<=8,"horizontal overflow at "+width+" px");
  assert.deepEqual(errors,[],"browser exceptions at "+width+" px");
  await page.close();
 }
}finally{await browser.close()}
