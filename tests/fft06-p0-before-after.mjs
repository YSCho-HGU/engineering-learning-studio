import {chromium} from "@playwright/test";
import assert from "node:assert/strict";
import {mkdir,writeFile} from "node:fs/promises";
const base=process.env.FFT06_BASELINE_URL||"https://yscho-hgu.github.io/engineering-learning-studio";
const candidate=process.env.FFT06_CANDIDATE_URL||"http://127.0.0.1:8765";
const browser=await chromium.launch({headless:true}),records=[],failures=[];
await mkdir("qa/fft06-p0",{recursive:true});
async function p(page,selector){
 return page.locator(selector).first().evaluate(el=>{const r=el.getBoundingClientRect();return{y:Math.round(r.top+scrollY),h:Math.round(r.height),w:Math.round(r.width)}});
}
async function check(site,variant,width,lang,theme){
 const page=await browser.newPage({viewport:{width,height:844},deviceScaleFactor:2,isMobile:width<=900,hasTouch:width<=900});
 const errs=[];page.on("pageerror",e=>errs.push(e.message));const rec={variant,width,lang,theme};
 try{
  const response=await page.goto(site+"/signals-systems/applications-fft-upload.html",{waitUntil:"domcontentloaded",timeout:45000});
  assert.equal(response?.status(),200);
  await page.locator("#fft-upload-demo").waitFor();
  await page.locator("#fft-upload-language").selectOption(lang);
  await page.locator("[data-els-theme-picker]").selectOption(theme);
  if(variant==="candidate")assert.equal(await page.locator("#fft06-quick-evidence").isVisible(),false);
  await page.locator("#fft-upload-demo").click();
  await page.waitForFunction(()=>!!window.SSRealFFT?.analysis);
  if(variant==="candidate"&&width<=900){
    await page.waitForFunction(()=>{const e=document.querySelector("#fft06-quick-evidence");if(!e||e.hidden)return false;const y=e.getBoundingClientRect().top;return y>=0&&y<240},{timeout:8000});
  }
  rec.demoToSpectrum=(await p(page,"#fft-upload-spectrum")).y-(await p(page,"#fft-upload-demo")).y;
  if(variant==="candidate"&&width<=900){
   assert.equal(await page.locator("#fft06-quick-evidence").isVisible(),true);
   assert.ok(await page.locator("#fft06-quick-fft path.ss-fft06-miniline").count()>0);
   rec.demoToMini=(await p(page,"#fft06-quick-fft")).y-(await p(page,"#fft-upload-demo")).y;
   const before=await page.locator("#fft06-quick-fft path.ss-fft06-miniline").getAttribute("d");
   await page.locator("#fft-upload-window").selectOption("rect");
   await page.waitForFunction(last=>document.querySelector("#fft06-quick-fft path.ss-fft06-miniline")?.getAttribute("d")!==last,before,{timeout:9000});
   await page.locator("#fft-upload-window").selectOption("hann");
   await page.locator("#fft-upload-fs").fill("0");
   await page.locator("#fft-upload-fs").dispatchEvent("input");
   await page.waitForFunction(()=>document.querySelector("#fft06-quick-note")?.textContent.includes("cycles/sample")||document.querySelector("#fft06-quick-note")?.textContent.includes("Hz"));
   assert.equal(await page.locator("#fft06-quick-stats").innerText().then(s=>s.includes("cycles/sample")),true,"unknown fs must use normalized unit");
   assert.equal(await page.locator("#fft06-quick-stats").innerText().then(s=>/\bHz\b/.test(s)),false,"unknown fs must never invent Hz");
   await page.locator("#fft-upload-fs").fill("512");
   await page.locator("#fft-upload-fs").dispatchEvent("input");
  }
  await page.locator("#fft-upload-segment-demo").click();
  const predict=page.locator("#fft-upload-segment-predict");
  if(variant==="candidate")assert.equal(await page.locator("#fft06-segment-quick").isVisible(),false,"no results before prediction");
  await predict.selectOption("different");
  await page.locator("#fft-upload-segment-run").click();
  assert.equal(await page.locator("#fft-upload-segment-results").isVisible(),true);
  rec.predictionToEvidence=(await p(page,"#fft-upload-segment-reason")).y-(await p(page,"#fft-upload-segment-run")).y;
  if(variant==="candidate"){
   const quick=page.locator("#fft06-segment-quick");
   if(width<=900){
    assert.equal(await quick.isVisible(),true);
    assert.ok(await page.locator("#fft06-segment-mini-a path.ss-fft06-miniline").count()===1);
    assert.ok(await page.locator("#fft06-segment-mini-b path.ss-fft06-miniline").count()===1);
    rec.predictionToMini=(await p(page,"#fft06-segment-quick")).y-(await p(page,"#fft-upload-segment-run")).y;
    assert.equal(await page.locator("#fft-upload-segment-reason").evaluate(el=>el.closest("#fft06-reason-slot")!==null),true);
   }else assert.equal(await quick.isVisible(),false);
  }
  await page.locator("#fft-upload-segment-reason").selectOption("time");
  await page.locator("#fft-upload-segment-check").click();
  assert.equal(await page.locator("#fft-upload-segment-conclusion").getAttribute("data-result"),"correct");
  await predict.selectOption("same");
  assert.equal(await page.locator("#fft-upload-segment-results").isVisible(),false,"changing prediction must re-hide evidence");
  if(variant==="candidate")assert.equal(await page.locator("#fft06-segment-quick").isVisible(),false);
  rec.overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  assert.ok(rec.overflow<=8);
  if(variant==="candidate"&&width<=900){
   const undersized=await page.locator("#fft-upload-main button,#fft-upload-main select,#fft-upload-main input[type=range],#fft-upload-main input[type=number]").evaluateAll(els=>els.filter(el=>{
    const r=el.getBoundingClientRect(),st=getComputedStyle(el);return r.width>0&&r.height>0&&st.visibility!=="hidden";
   }).map(el=>{const r=el.getBoundingClientRect();return{id:el.id,h:Math.round(r.height),w:Math.round(r.width)}}).filter(x=>x.h<44||x.w<44));
   assert.deepEqual(undersized,[],"effective touch controls");
  }
  assert.deepEqual(errs,[]);
  await page.screenshot({path:"qa/fft06-p0/"+variant+"-"+width+"-"+lang+".png",fullPage:true});
  console.log("FFT06_P0_CASE "+JSON.stringify(rec));
 }catch(e){rec.error=String(e?.stack||e);failures.push(rec);console.error("FFT06_P0_FAILURE "+JSON.stringify(rec))}
 finally{records.push(rec);await page.close()}
}
try{
 for(const [width,lang,theme] of [[390,"ko","white-clean"],[430,"mixed","neutral-dark"],[768,"en","warm-neutral"],[1280,"en","navy-dark"]]){
  await check(base,"baseline",width,lang,theme);
  await check(candidate,"candidate",width,lang,theme);
 }
 const results=[];
 for(const width of [390,430,768]){
  const a=records.find(x=>x.width===width&&x.variant==="baseline"),b=records.find(x=>x.width===width&&x.variant==="candidate");
  if(!a||!b||a.error||b.error)continue;
  const m={width,baselineSourceToSpectrum:a.demoToSpectrum,nearSourceToMini:b.demoToMini,
   baselinePredictionToReason:a.predictionToEvidence,candidatePredictionToReason:b.predictionToEvidence,
   firstReductionPercent:Math.round((1-b.demoToMini/a.demoToSpectrum)*100),
   reasonReductionPercent:Math.round((1-b.predictionToEvidence/a.predictionToEvidence)*100)};
  results.push(m);
  assert.ok(m.firstReductionPercent>=45,"source to first FFT should improve at "+width);
  if(width<=430)assert.ok(m.reasonReductionPercent>=35,"Phone A/B reasoning distance should improve at "+width);
  else assert.ok(m.reasonReductionPercent>=0,"Tablet A/B reasoning distance must not regress at "+width);
 }
 await writeFile("qa/fft06-p0/results.json",JSON.stringify({records,results,failures},null,2));
 console.log("FFT06_P0_SUMMARY "+JSON.stringify({results,failures:failures.length}));
 if(failures.length||results.length!==3)process.exitCode=1;
}catch(e){console.error("FFT06_P0_ASSERTION "+String(e?.stack||e));process.exitCode=1}
finally{await browser.close()}
