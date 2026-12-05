/* Verify the real PUBLIC GitHub Pages FFT 01–06 student journey + dashboard.
 * Does not use synthetic SSFFTProgress.publish calls. Every record must be earned
 * through the actual native experiment controls and verified reflection.
 */
import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
import {mkdirSync,writeFileSync} from "node:fs";
const base=(process.env.SS_TEST_BASE||"https://yscho-hgu.github.io/engineering-learning-studio").replace(/\/$/,"");
const expected=process.env.RELEASE_SHA||"";
const folder="tests/screenshots/fft-live-journey";
mkdirSync(folder,{recursive:true});
const browser=await chromium.launch({headless:true});
const results=[];
async function run(width,lang){
 const context=await browser.newContext({viewport:{width,height:930},reducedMotion:"reduce"});
 const page=await context.newPage();
 const errors=[];page.on("pageerror",error=>errors.push(error.message));
 await page.addInitScript(language=>{try{localStorage.setItem("els-language",language)}catch(e){}},lang);
 const root=base+"/signals-systems/";
 const record=async(id,level)=>page.evaluate(({id,level})=>{
  const r=window.SSFFTProgress?.get().records[id];
  return !!r&&r.level===level;
 },{id,level});
 const dashboard=async(id,level,total)=>{
  const url=root+"applications-fft-progress.html";
  const response=await page.goto(url,{waitUntil:"load",timeout:50000});
  assert.ok(response?.ok(),"Dashboard HTTP "+response?.status());
  assert.equal(await page.locator(".fft-progress-row").count(),6);
  const items=await page.locator(".fft-progress-row").evaluateAll(els=>els.map(e=>e.dataset.level));
  assert.equal(items[Number(id)-1],level,id+" wrong dashboard state "+JSON.stringify(items));
  assert.equal(items.filter(s=>s==="transfer-confirmed").length,total,"Unexpected total completion");
  const horizontal=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  assert.ok(horizontal<=4,"Dashboard overflow "+horizontal+" at "+width);
  assert.match(await page.locator("#fft-progress-next").innerText(),/experiment|실습|modules|학습|근거/i);
 };
 const visit=async(file)=>{const response=await page.goto(root+file,{waitUntil:"load",timeout:50000});assert.ok(response?.ok(),file+" HTTP "+response?.status());};
 const mark=async(id,name,fn,count)=>{
  try{
   await fn();assert.equal(await record(id,"transfer-confirmed"),true,name+" failed to record verified transfer");
   await dashboard(id,"transfer-confirmed",count);
   results.push({id,name,width,lang,result:"PASS"});
  }catch(e){
   results.push({id,name,width,lang,result:"FAIL",error:String(e)});
   try{await page.screenshot({path:folder+"/"+id+"-"+width+"-"+lang+".png",fullPage:true})}catch(_){}
  }
 };
 try{
  await visit("applications-fft-progress.html");
  assert.equal(await page.locator(".fft-progress-row[data-level='transfer-confirmed']").count(),0,"Untouched profile shows mastery");
  await mark("01","samples",async()=>{
   await visit("applications-fft-lab.html");
   await page.locator("#fft01-answer").selectOption("1");await page.locator(".fft01-verify").click();
   assert.equal(await record("01","exploring"),true,"FFT01 prediction not tracked");
   await page.locator(".fft01-next").click();
   for(const value of ["3","1500","3000","3,7"]){
    await page.locator(".fft01-experiment").click();
    await page.locator("#fft01-answer").fill(value);
    await page.locator(".fft01-verify").click();
    assert.equal(await page.locator(".fft01-next").isVisible(),true,"FFT01 incorrect verification");
    await page.locator(".fft01-next").click();
   }
  },1);
  await mark("02","resolution",async()=>{
   await visit("applications-fft-resolution.html");
   for(let i=0;i<3;i++){
    await page.locator(".fft02-choice").selectOption("0");
    await page.getByRole("button",{name:/Submit prediction|예측 제출/}).click();
    if(i===0)assert.equal(await record("02","exploring"),true,"FFT02 prediction not tracked");
    const changes=[/Increase observed N|관측 표본 N/,/Move the tone off-bin|정현파를 Bin/,/Add 4×|4배 Zero-padding/];
    await page.getByRole("button",{name:changes[i]}).click();
    if(i===1)await page.getByRole("button",{name:/Apply Hann|Hann 창 적용/}).click();
    await page.getByRole("button",{name:/I observed both|두 결과를 관찰/}).click();
    await page.locator(".fft02-choice").selectOption("0");
    await page.getByRole("button",{name:/Check my explanation|내 설명 확인/}).click();
    await page.getByRole("button",{name:/Continue to next discovery|다음 발견|Finish FFT 02|FFT 02 완료/}).click();
   }
  },2);
  await mark("03","algorithm",async()=>{
   await visit("applications-dft-fft.html");
   await page.locator("#ss-fft-path-top select.ss-fft-path-select").selectOption("0");
   assert.equal(await record("03","exploring"),true,"FFT03 prediction not tracked");
   await page.locator("#same-run").click();
   await page.locator("#ss-fft-path-bridge select.ss-fft-path-select").selectOption("0");
   const obs=page.locator("[data-fft-path-observation-status]");
   await obs.locator("..").locator("button").click();
   const error=await page.locator("#same-error").innerText();
   await page.locator("[data-fft-path-explanation]").fill("Direct DFT and FFT yield identical complex coefficients, with numerical maximum error "+error+" near zero because floating-point precision and rounding differ.");
   await page.locator("#ss-fft-path-bridge .ss-fft-path-apply").last().locator(".ss-fft-path-check").click();
   assert.equal(await page.locator("#ss-fft-path-bridge .ss-fft-path-apply").last().locator(".ss-fft-path-feedback").getAttribute("data-status"),"correct");
  },3);
  await mark("04","dtmf",async()=>{
   await visit("applications-fft-dtmf.html");
   await page.locator("#dtmf-prediction").selectOption("two");
   await page.locator("#dtmf-prediction-check").click();
   assert.equal(await record("04","exploring"),true,"FFT04 prediction not tracked");
   await page.locator("#dtmf-fft").click();
   const pair=await page.evaluate(()=>window.SSDTMF.tones(window.SSDTMF.result.decoded));
   await page.locator("#dtmf-evidence-low").selectOption(String(pair.low));
   await page.locator("#dtmf-evidence-high").selectOption(String(pair.high));
   await page.locator("#dtmf-evidence-check").click();
   await page.locator('#dtmf-keypad [data-digit="'+pair.key+'"]').click();
   await page.locator("#dtmf-check").click();
   assert.equal(await page.locator("#dtmf-feedback").getAttribute("data-result"),"correct");
   await page.locator("#dtmf-reflection-answer").selectOption("peaks");
   await page.locator("#dtmf-reflection-check").click();
   await page.locator("#dtmf-next").click();
  },4);
  for(const lesson of ["05","06"]){
   await mark(lesson,lesson==="05"?"fingerprint":"upload",async()=>{
    await visit(lesson==="05"?"applications-fft-sound-fingerprint.html":"applications-fft-upload.html");
    await page.locator("#ss-fft-path-top select.ss-fft-path-select").selectOption("0");
    assert.equal(await record(lesson,"exploring"),true,"FFT"+lesson+" prediction not tracked");
    if(lesson==="05"){
     await page.locator("#finger-guess").selectOption("piano");
     await page.locator("#finger-guess-check").click();
     assert.equal(await page.locator("#finger-spectrum").isVisible(),true);
    }else await page.locator("#fft-upload-demo").click();
    await page.locator("#ss-fft-path-bridge select.ss-fft-path-select").selectOption("0");
    const obs=page.locator("[data-fft-path-observation-status]");
    await obs.locator("..").locator("button").click();
    const explanation=await page.evaluate(id=>{
     if(id==="05"){
      const f0=document.querySelector("#finger-note").value;
      return "The spectrum displays harmonic peaks. At fundamental f0 = "+f0+" Hz their relative amplitudes shape the timbre even when the pitch is unchanged.";
     }
     const stats=[...document.querySelectorAll("#fft-upload-stats .ss-fft-upload-stat strong")].map(e=>e.textContent.trim());
     return "The FFT peak is "+stats[2]+" at bin "+stats[5]+". The sampling rate metadata determines whether the observed frequency can be interpreted in Hz or cycles/sample.";
    },lesson);
    await page.locator("[data-fft-path-explanation]").fill(explanation);
    await page.locator("#ss-fft-path-bridge .ss-fft-path-apply").last().locator(".ss-fft-path-check").click();
    assert.equal(await page.locator("#ss-fft-path-bridge .ss-fft-path-apply").last().locator(".ss-fft-path-feedback").getAttribute("data-status"),"correct");
   },Number(lesson));
  }
  await page.goto(root+"applications-fft-progress.html",{waitUntil:"load"});
  await page.reload({waitUntil:"load"});
  assert.equal(await page.locator(".fft-progress-row[data-level='transfer-confirmed']").count(),6,"Session progress lost on reload");
  await page.locator("#fft-progress-persist").check();
  await page.reload({waitUntil:"load"});
  assert.equal(await page.locator(".fft-progress-row[data-level='transfer-confirmed']").count(),6,"Opt-in persistence lost");
  page.once("dialog",d=>d.accept());
  await page.locator("#fft-progress-reset").click();
  assert.equal(await page.locator(".fft-progress-row[data-level='transfer-confirmed']").count(),0,"Clear all did not clear");
  await page.reload({waitUntil:"load"});
  assert.equal(await page.locator(".fft-progress-row[data-level='transfer-confirmed']").count(),0,"Cleared records reappeared");
  results.push({id:"all",name:"persistence-and-clear",width,lang,result:"PASS"});
  assert.deepEqual(errors,[],"JavaScript page errors: "+JSON.stringify(errors));
 }finally{await context.close()}
}
try{
 const res=await fetch(base+"/build-info.json",{cache:"no-store"});
 assert.ok(res.ok,"Published build-info missing");
 const info=await res.json();
 assert.match(info.commit||"",/^[a-f0-9]{40}$/,"Published build identity is missing");
 if(expected)assert.equal(info.commit,expected,"Live site is not the expected release");
 for(const [width,lang] of [[390,"ko"],[1280,"en"]])await run(width,lang);
}finally{await browser.close()}
writeFileSync(folder+"/report.json",JSON.stringify({base,results},null,2));
console.log(results.map(x=>JSON.stringify(x)).join("\n"));
const errors=results.filter(x=>x.result!=="PASS");
console.log("LIVE FFT STUDENT JOURNEY "+(results.length-errors.length)+"/"+results.length+" passed");
if(errors.length)process.exitCode=1;
