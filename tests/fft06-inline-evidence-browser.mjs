import {chromium} from "@playwright/test";
import assert from "node:assert/strict";
const browser=await chromium.launch({headless:true});
const base=process.env.SS_TEST_BASE||"http://127.0.0.1:8765";
let failures=0;
for(const [width,lang]of [[390,"ko"],[430,"mixed"],[768,"en"],[1280,"en"]]){
 const page=await browser.newPage({viewport:{width,height:844},isMobile:width<=900,hasTouch:width<=900});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 try{
  const response=await page.goto(base+"/signals-systems/applications-fft-upload.html",{waitUntil:"domcontentloaded"});
  assert.equal(response.status(),200);
  await page.locator("#fft-upload-language").selectOption(lang);
  assert.equal(await page.locator("#fft06-quick-evidence").isVisible(),false);
  await page.locator("#fft-upload-demo").click();
  if(width<=900){
   assert.equal(await page.locator("#fft06-quick-evidence").isVisible(),true);
   assert.equal(await page.locator("#fft06-quick-fft path.ss-fft06-miniline").count(),1);
  }else assert.equal(await page.locator("#fft06-quick-evidence").isVisible(),false);
  await page.locator("#fft-upload-fs").fill("0");
  await page.locator("#fft-upload-fs").dispatchEvent("input");
  if(width<=900){
   const label=await page.locator("#fft06-quick-stats").innerText();
   assert.ok(label.includes("cycles/sample"));
   assert.ok(!label.includes("Hz"),"physical units must not be inferred without fs");
  }
  await page.locator("#fft-upload-segment-demo").click();
  assert.equal(await page.locator("#fft06-segment-quick").isVisible(),false);
  await page.locator("#fft-upload-segment-predict").selectOption("different");
  await page.locator("#fft-upload-segment-run").click();
  assert.equal(await page.locator("#fft-upload-segment-results").isVisible(),true);
  if(width<=900){
   assert.equal(await page.locator("#fft06-segment-quick").isVisible(),true);
   assert.equal(await page.locator("#fft06-segment-mini-a path.ss-fft06-miniline").count(),1);
   assert.equal(await page.locator("#fft06-segment-mini-b path.ss-fft06-miniline").count(),1);
   assert.ok(await page.locator("#fft-upload-segment-reason").evaluate(el=>el.closest("#fft06-reason-slot")!==null));
  }else assert.ok(await page.locator("#fft-upload-segment-reason").evaluate(el=>el.closest("#fft-upload-segment-results")!==null));
  await page.locator("#fft-upload-segment-reason").selectOption("time");
  await page.locator("#fft-upload-segment-check").click();
  assert.equal(await page.locator("#fft-upload-segment-conclusion").getAttribute("data-result"),"correct");
  await page.locator("#fft-upload-segment-b").evaluate(el=>{el.value="0";el.dispatchEvent(new Event("input",{bubbles:true}))});
  assert.equal(await page.locator("#fft-upload-segment-results").isVisible(),false);
  assert.equal(await page.locator("#fft06-segment-quick").isVisible(),false);
  assert.ok((await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth))<=8);
  assert.deepEqual(errors,[]);
  console.log("FFT06 P0 REGRESSION PASS "+width+" "+lang);
 }catch(e){failures++;console.error("FFT06 P0 REGRESSION FAIL "+width+" "+lang+" "+String(e?.stack||e))}
 finally{await page.close()}
}
await browser.close();
if(failures)process.exitCode=1;
