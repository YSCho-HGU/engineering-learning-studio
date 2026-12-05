/* FFT08 mobile guided interaction smoke and responsive QA. */
import {chromium} from "@playwright/test";
import assert from "node:assert/strict";
const browser=await chromium.launch({headless:true});
const root=process.env.SS_TEST_BASE||"http://127.0.0.1:8765";
try {
 for (const width of [390,768,1366]) {
  const page=await browser.newPage({viewport:{width,height:844}});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.goto(root+"/signals-systems/applications-chirp-stft.html",{waitUntil:"domcontentloaded"});
  await page.locator("#stft-spectrogram rect[fill^='rgb']").first().waitFor({timeout:20000});
  assert.equal(await page.locator("#stft-settings").evaluate(el=>el.open),width>860);
  assert.equal(await page.locator("#stft-prediction-check").isVisible(),true);
  assert.equal(await page.locator("#stft-mobile-start").isVisible(),width<=860);
  assert.equal(await page.locator("#stft-quick-evidence").isVisible(),false,"measured preview must stay hidden until prediction");
  await page.locator("#stft-prediction").selectOption("rise");
  await page.locator('[data-stft-position="start"]').click();
  await page.locator('[data-stft-position="end"]').click();
  await page.locator("#stft-prediction-check").click();
  assert.equal(await page.locator("#stft-quick-evidence").isVisible(),true,"nearby measured preview missing");
  assert.ok(await page.locator("#stft-quick-spectrum path.ss-stft-mini-trace").count()>0,"local FFT mini chart missing");
  assert.ok(await page.locator("#stft-quick-ridge path.ss-stft-mini-trace").count()>0,"STFT peak mini chart missing");
  assert.equal(await page.locator("#stft-prediction-feedback").getAttribute("data-result"),"correct");
  await page.locator("#stft-map-frame").evaluate(el=>{el.value="12";el.dispatchEvent(new Event("input",{bubbles:true}));});
  assert.equal(await page.locator("#stft-frame").inputValue(),"12");
  await page.locator("#stft-compare-kind").selectOption("window");
  await page.locator("#stft-tradeoff-prediction").selectOption("time");
  await page.locator("#stft-tradeoff-reveal").click();
  assert.ok(await page.locator("#stft-tradeoff-mini-a rect").count()>100,"computed heatmap A missing");
  assert.ok(await page.locator("#stft-tradeoff-mini-b rect").count()>100,"computed heatmap B missing");
  await page.locator("#stft-tradeoff-explanation").selectOption("duration");
  await page.locator("#stft-tradeoff-check").click();
  assert.equal(await page.locator("#stft-tradeoff-feedback").getAttribute("data-result"),"correct");
  assert.equal(await page.locator("#stft-next-concept").isVisible(),true,"next concept must appear after verified reasoning");
  await page.locator("#stft-next-concept").click();
  assert.equal(await page.locator("#stft-compare-kind").inputValue(),"overlap");
  assert.equal(await page.locator("#stft-tradeoff-results").isVisible(),false,"next concept must gate evidence again");
  const excess=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  assert.ok(excess<=8,"horizontal overflow "+width+"px");
  assert.deepEqual(errors,[],"browser exceptions "+width+"px");
  await page.close();
 }
}finally{await browser.close()}
