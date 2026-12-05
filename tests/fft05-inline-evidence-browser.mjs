import {chromium} from "@playwright/test";
import assert from "node:assert/strict";
const browser=await chromium.launch({headless:true});
const base=process.env.SS_TEST_BASE||"http://127.0.0.1:8765";
let failures=0;
for(const [width,lang] of [[390,"ko"],[430,"mixed"],[768,"en"],[1280,"en"]]){
 const page=await browser.newPage({viewport:{width,height:844},isMobile:width<=880,hasTouch:width<=880});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 try{
  const res=await page.goto(base+"/signals-systems/applications-fft-sound-fingerprint.html",{waitUntil:"domcontentloaded"});
  assert.equal(res.status(),200);
  await page.locator("#finger-wave path.ss-finger-wave").first().waitFor({timeout:20000});
  await page.locator("#finger-language").selectOption(lang);
  assert.equal(await page.locator("#finger-quick-evidence").isVisible(),false,"before hypothesis inline evidence hidden");
  assert.equal(await page.locator("#finger-quick-bars rect").count(),0);
  await page.locator("#finger-guess").selectOption("piano");
  await page.locator("#finger-guess-check").click();
  if(width<=880){
   assert.equal(await page.locator("#finger-quick-evidence").isVisible(),true);
   assert.equal(await page.locator("#finger-quick-bars rect").count(),10);
   assert.equal(await page.locator("#finger-evidence-stage").evaluate(el=>el.closest("#finger-quick-evidence-slot")!==null),true);
  }else{
   assert.equal(await page.locator("#finger-quick-evidence").isVisible(),false);
   assert.equal(await page.locator("#finger-evidence-stage").evaluate(el=>el.parentElement?.id==="finger-reveal"),true);
  }
  const expected=await page.evaluate(()=>{
   const f0=Number(document.querySelector("#finger-note").value);
   const h=window.SSSoundFingerprint.analyze(window.SSSoundFingerprint.synth("guitar",{f0}),{
    N:Number(document.querySelector("#finger-fft-length").value),
    position:Number(document.querySelector("#finger-position").value)/100,
    window:document.querySelector("#finger-window").value,f0
   }).dominant.h;
   return h===1?"h1":h<=3?"h23":"h4";
  });
  await page.locator("#finger-evidence-choice").selectOption(expected);
  await page.locator("#finger-evidence-check").click();
  assert.equal(await page.locator("#finger-evidence-feedback").getAttribute("data-result"),"correct");
  await page.locator("#finger-reveal-btn").click();
  assert.equal(await page.locator("#finger-reveal-content").isVisible(),true);
  await page.locator("#finger-reset").click();
  assert.equal(await page.locator("#finger-quick-evidence").isVisible(),false);
  if(width<=880)assert.equal(await page.locator("#finger-quick-bars rect").count(),0);
  assert.deepEqual(errors,[]);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=8);
  console.log("FFT05 P0 REGRESSION PASS "+width+" "+lang);
 }catch(e){failures++;console.error("FFT05 P0 REGRESSION FAIL "+width+" "+lang+" "+String(e?.stack||e))}
 finally{await page.close()}
}
await browser.close();
if(failures)process.exitCode=1;
