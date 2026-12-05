import {chromium} from "@playwright/test";
import assert from "node:assert/strict";
import {mkdir,writeFile} from "node:fs/promises";
const baseOriginal=process.env.FFT08_BASELINE_URL||"https://yscho-hgu.github.io/engineering-learning-studio";
const baseCandidate=process.env.FFT08_CANDIDATE_URL||"http://127.0.0.1:8765";
const browser=await chromium.launch({headless:true});
const results=[];
const failures=[];
await mkdir("qa/fft08-p0",{recursive:true});
const point=async(p,sel)=>p.locator(sel).first().evaluate(e=>{const r=e.getBoundingClientRect();return {top:Math.round(r.top+scrollY),bottom:Math.round(r.bottom+scrollY),height:Math.round(r.height),width:Math.round(r.width)};});
async function test(base,variant,width,lang,theme){
 const page=await browser.newPage({viewport:{width,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 const errors=[];page.on("pageerror",e=>errors.push(String(e.message)));
 const record={variant,width,lang,theme};
 try{
  const response=await page.goto(base+"/signals-systems/applications-chirp-stft.html",{waitUntil:"domcontentloaded",timeout:45000});
  assert.equal(response?.status(),200);
  await page.locator("#stft-spectrogram rect[fill^='rgb']").first().waitFor({timeout:30000});
  await page.locator("#stft-language").selectOption(lang);
  await page.locator("[data-els-theme-picker]").selectOption(theme);
  const prediction=page.locator("#stft-prediction");
  if(variant==="improved"){
   assert.equal(await page.locator("#stft-quick-evidence").isVisible(),false,"independent prediction gate");
  }
  await prediction.selectOption("rise");
  await page.locator('[data-stft-position="start"]').click();
  const startPeak=await page.locator("#stft-quick-observation").innerText();
  if(variant==="improved")record.previewStart=await page.locator("#stft-quick-ridge").innerHTML();
  await page.locator('[data-stft-position="end"]').click();
  await page.locator("#stft-prediction-check").click();
  assert.equal(await page.locator("#stft-prediction-feedback").getAttribute("data-result"),"correct");
  const check=await point(page,"#stft-prediction-check");
  const source=await point(page,"#stft-spectrogram");
  record.originalDistance=source.top-check.top;
  if(variant==="improved"){
   assert.equal(await page.locator("#stft-quick-evidence").isVisible(),true);
   record.preview=await point(page,"#stft-quick-evidence");
   record.previewDistance=Math.abs(record.preview.top-check.top);
   assert.notEqual(record.previewStart,await page.locator("#stft-quick-ridge").innerHTML(),"moving frame must change measured preview");
  }
  record.comparisons=[];
  for(const [kind,answer,reason] of [["window","time","duration"],["overlap","same","overlap"],["padding","grid","interpolation"]]){
   await page.locator("#stft-compare-kind").selectOption(kind);
   await page.locator("#stft-tradeoff-prediction").selectOption(answer);
   await page.locator("#stft-tradeoff-reveal").click();
   assert.equal(await page.locator("#stft-tradeoff-results").isVisible(),true);
   const reveal=await point(page,"#stft-tradeoff-reveal");
   const graph=await point(page,"#stft-compare-a");
   const reasonPos=await point(page,"#stft-tradeoff-explanation");
   const comparison={kind,revealToGraph:graph.top-reveal.top,revealToReason:reasonPos.top-reveal.top};
   if(variant==="improved"){
    assert.ok((await page.locator("#stft-tradeoff-mini-a rect").count())>100,"mini A heatmap must use computed values");
    assert.ok((await page.locator("#stft-tradeoff-mini-b rect").count())>100,"mini B heatmap must use computed values");
    comparison.mini=await point(page,"#stft-tradeoff-mini");
    comparison.revealToMini=comparison.mini.top-reveal.top;
   }
   await page.locator("#stft-tradeoff-explanation").selectOption(reason);
   await page.locator("#stft-tradeoff-check").click();
   assert.equal(await page.locator("#stft-tradeoff-feedback").getAttribute("data-result"),"correct");
   comparison.returnToKind=Math.abs((await point(page,"#stft-compare-kind")).top-(await point(page,"#stft-tradeoff-feedback")).bottom);
   if(variant==="improved"&&kind!=="padding"){
    const next=page.locator("#stft-next-concept");
    assert.equal(await next.isVisible(),true);
    comparison.feedbackToNext=Math.abs((await point(page,"#stft-next-concept")).top-(await point(page,"#stft-tradeoff-feedback")).bottom);
    await next.click();
    const expected=kind==="window"?"overlap":"padding";
    assert.equal(await page.locator("#stft-compare-kind").inputValue(),expected);
    assert.equal(await page.locator("#stft-tradeoff-results").isVisible(),false,"new concept must require independent prediction");
   }
   record.comparisons.push(comparison);
  }
  record.noOverflow=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+8);
  assert.equal(record.noOverflow,true);
  assert.deepEqual(errors,[]);
  record.errors=errors;
  await page.screenshot({path:"qa/fft08-p0/"+variant+"-"+width+"-"+lang+".png",fullPage:true});
  console.log("FFT08_P0_CASE "+JSON.stringify(record));
 }catch(e){record.error=String(e?.stack||e);failures.push(record);console.error("FFT08_P0_FAILURE "+record.error)}
 finally{results.push(record);await page.close()}
}
try{
 for(const [width,lang,theme] of [[390,"ko","white-clean"],[430,"mixed","neutral-dark"],[768,"en","warm-neutral"]]){
  await test(baseOriginal,"baseline",width,lang,theme);
  await test(baseCandidate,"improved",width,lang,theme);
 }
 const comparisons=[];
 for(const width of [390,430,768]){
  const base=results.find(x=>x.width===width&&x.variant==="baseline"),after=results.find(x=>x.width===width&&x.variant==="improved");
  if(!base||!after||base.error||after.error)continue;
  const beforeReason=base.comparisons.reduce((s,x)=>s+x.revealToReason,0)/3;
  const afterReason=after.comparisons.reduce((s,x)=>s+x.revealToReason,0)/3;
  const beforeBack=base.comparisons.slice(0,2).reduce((s,x)=>s+x.returnToKind,0)/2;
  const afterNext=after.comparisons.slice(0,2).reduce((s,x)=>s+x.feedbackToNext,0)/2;
  const c={width,sourceDistance:base.originalDistance,previewDistance:after.previewDistance,
   sourceReductionPercent:Math.round((1-after.previewDistance/base.originalDistance)*100),
   reasonBefore:Math.round(beforeReason),reasonAfter:Math.round(afterReason),
   reasonReductionPercent:Math.round((1-afterReason/beforeReason)*100),
   nextRoundBefore:Math.round(beforeBack),nextRoundAfter:Math.round(afterNext),
   nextRoundReductionPercent:Math.round((1-afterNext/beforeBack)*100)};
  comparisons.push(c);
  assert.ok(c.sourceReductionPercent>=45,"primary evidence not sufficiently closer at "+width);
  assert.ok(c.reasonReductionPercent>=35,"reason control not sufficiently closer at "+width);
  assert.ok(c.nextRoundReductionPercent>=60,"next-concept action not sufficiently closer at "+width);
 }
 await writeFile("qa/fft08-p0/results.json",JSON.stringify({baseline:baseOriginal,candidate:baseCandidate,results,comparisons,failures},null,2));
 console.log("FFT08_P0_SUMMARY "+JSON.stringify({comparisons,failures:failures.length}));
 if(failures.length||comparisons.length!==3)process.exitCode=1;
}catch(e){console.error("FFT08_P0_ASSERTION "+String(e?.stack||e));process.exitCode=1}
finally{await browser.close()}
