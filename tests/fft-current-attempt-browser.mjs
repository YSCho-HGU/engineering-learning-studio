/* Current FFT attempt must never be confused with a previously verified lesson.
 * Synthetic historical completion is only a fixture: the invalidating action
 * itself is a real click/change on the native lesson controls.
 */
import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
const base=(process.env.SS_TEST_BASE||"http://127.0.0.1:8765").replace(/\/$/,"");
const lessons=[
 ["01","applications-fft-lab.html","reset"],
 ["02","applications-fft-resolution.html","reset"],
 ["03","applications-dft-fft.html","experiment"],
 ["04","applications-fft-dtmf.html","new"],
 ["05","applications-fft-sound-fingerprint.html","experiment"],
 ["06","applications-fft-upload.html","experiment"]
];
const browser=await chromium.launch({headless:true});
try{
 for(const width of [390,1280])for(const [id,file,action] of lessons){
  const context=await browser.newContext({viewport:{width,height:900}});
  const page=await context.newPage();
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  const site=base+"/signals-systems/";
  try{
   let resp=await page.goto(site+file,{waitUntil:"load"});
   assert.ok(resp?.ok(),file+" did not load");
   const initialized=await page.evaluate(id=>window.SSFFTProgress?.publish({lesson:id,level:"transfer-confirmed",evidence:{nativeResult:true,transfer:true,measurement:{completedStages:1}}}),id);
   assert.equal(initialized,true,"Fixture milestone not accepted");
   if(id==="01")await page.locator("#fft-reset").click();
   if(id==="02")await page.locator("#fft02-reset-settings").click();
   if(id==="03"){
    await page.locator("#ss-fft-path-top select.ss-fft-path-select").selectOption("0");
    await page.locator("#same-run").click();
   }
   if(id==="04")await page.locator("#dtmf-new").click();
   if(id==="05"){
    await page.locator("#ss-fft-path-top select.ss-fft-path-select").selectOption("0");
    await page.locator("#finger-guess").selectOption("piano");
    await page.locator("#finger-guess-check").click();
   }
   if(id==="06"){
    await page.locator("#ss-fft-path-top select.ss-fft-path-select").selectOption("0");
    await page.locator("#fft-upload-demo").click();
   }
   if(id==="01"||id==="02"){
    // A fresh verified fixture followed by a real manually selected parameter
    // must mark the newly displayed experiment as unverified once more.
    await page.evaluate(id=>window.SSFFTProgress.publish({lesson:id,level:"transfer-confirmed",evidence:{nativeResult:true,transfer:true}}),id);
    const nativeSelect=page.locator(id==="01"?"#fft-preset":"#fft-r-n");
    await nativeSelect.focus();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    assert.equal(await nativeSelect.inputValue(),id==="01"?"two":"128","Keyboard must change native setting");
    assert.equal(await page.evaluate(id=>window.SSFFTProgress.get().current[id]?.status,id),
      "needs-recheck","Manual parameter change must invalidate "+id);
   }
   const status=await page.evaluate(id=>window.SSFFTProgress.get(),id);
   assert.equal(status.records[id].level,"transfer-confirmed","Past achievement was erased by "+action);
   assert.equal(status.current[id]?.status,"needs-recheck","Native "+action+" did not invalidate current experiment for "+id);
   resp=await page.goto(site+"applications-fft-progress.html",{waitUntil:"load"});
   assert.ok(resp?.ok(),"Dashboard did not load");
   assert.equal(await page.locator(".fft-progress-row").nth(Number(id)-1).getAttribute("data-level"),"transfer-confirmed");
   assert.equal(await page.locator(".fft-progress-row").nth(Number(id)-1).locator('[data-current-status="needs-recheck"]').count(),1,"Dashboard lacks stale-evidence warning for "+id);
   await page.reload({waitUntil:"load"});
   assert.equal(await page.locator(".fft-progress-row").nth(Number(id)-1).locator('[data-current-status="needs-recheck"]').count(),1,"Recheck state lost on reload");
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
   assert.ok(overflow<=4,"Dashboard horizontal overflow "+overflow);
   page.once("dialog",d=>d.accept());await page.locator("#fft-progress-reset").click();
   assert.equal(await page.locator('[data-current-status="needs-recheck"]').count(),0,"Clear all must clear current attempts");
   assert.equal(await page.locator('.fft-progress-row[data-level="transfer-confirmed"]').count(),0,"Clear all must clear past milestone");
   assert.deepEqual(errors,[],"Browser errors "+JSON.stringify(errors));
   console.log("PASS FFT "+id+" current reset vs historical achievement at "+width);
  }finally{await context.close()}
 }
}finally{await browser.close()}
