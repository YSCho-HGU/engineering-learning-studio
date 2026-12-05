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
  await page.locator("#stft-language").selectOption("ko");
  assert.match(await page.locator("#stft-tradeoff-question").innerText(),/분해능/);
  await page.locator("#stft-tradeoff-reset").click();
  assert.equal(await graph.isVisible(),false);
  const excess=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  assert.ok(excess<=8,"horizontal overflow at "+width+" px");
  assert.deepEqual(errors,[],"browser exceptions at "+width+" px");
  await page.close();
 }
}finally{await browser.close()}
