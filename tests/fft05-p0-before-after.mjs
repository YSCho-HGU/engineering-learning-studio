/* FFT05 P0 baseline and candidate: real live mobile learning path + geometry */
import {chromium} from "@playwright/test";
import assert from "node:assert/strict";
import {mkdir,writeFile} from "node:fs/promises";
const browser=await chromium.launch({headless:true});
const base=process.env.FFT05_BASELINE_URL||"https://yscho-hgu.github.io/engineering-learning-studio";
const candidate=process.env.FFT05_CANDIDATE_URL||"http://127.0.0.1:8765";
const output=[],failures=[];
await mkdir("qa/fft05-p0",{recursive:true});
const point=async(p,id)=>p.locator(id).evaluate(el=>{const r=el.getBoundingClientRect();return{y:Math.round(r.top+scrollY),h:Math.round(r.height),w:Math.round(r.width)}});
async function run(label,width,lang,theme){
 const page=await browser.newPage({viewport:{width,height:844},deviceScaleFactor:2,isMobile:width<=880,hasTouch:width<=880});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 const rec={label,width,lang,theme};
 try{
  const resp=await page.goto((label==="baseline"?base:candidate)+"/signals-systems/applications-fft-sound-fingerprint.html",{waitUntil:"domcontentloaded",timeout:45000});
  assert.equal(resp?.status(),200);
  await page.locator("#finger-wave path.ss-finger-wave").first().waitFor({timeout:25000});
  await page.locator("#finger-language").selectOption(lang);
  await page.locator("[data-els-theme-picker]").selectOption(theme);
  if(label==="candidate"){
   assert.equal(await page.locator("#finger-quick-evidence").isVisible(),false,"independent reveal before guess");
   assert.equal(await page.locator("#finger-quick-bars rect").count(),0,"no spectral bars before prediction");
  }
  await page.locator("#finger-guess").selectOption("piano");
  await page.locator("#finger-guess-check").click();
  assert.equal(await page.locator("#finger-spectrum").isVisible(),true,"FFT evidence unlocked");
  const guess=await point(page,"#finger-guess-check");
  const graph=await point(page,"#finger-spectrum");
  rec.predictionToOriginalSpectrum=Math.abs(graph.y-guess.y);
  if(label==="candidate"&&width<=880){
   assert.equal(await page.locator("#finger-quick-evidence").isVisible(),true,"nearby FFT mini chart");
   assert.equal(await page.locator("#finger-quick-bars rect").count(),10,"actual ten harmonic partials");
   const mini=await point(page,"#finger-quick-bars");
   rec.predictionToNearbyEvidence=Math.abs(mini.y-guess.y);
   const target=await page.locator("#finger-quick-bars").innerHTML();
   await page.locator("#finger-note").selectOption("330");
   assert.notEqual(await page.locator("#finger-quick-bars").innerHTML(),target,"preview must change when FFT parameters change");
   await page.locator("#finger-note").selectOption("220");
   if(width<=880)assert.equal(await page.locator("#finger-evidence-stage").evaluate(el=>el.closest("#finger-quick-evidence-slot")!==null),true);
   if(width>880)assert.equal(await page.locator("#finger-evidence-stage").evaluate(el=>el.parentElement?.id==="finger-reveal"),true);
  }
  const evidence=await point(page,"#finger-evidence-choice");
  rec.predictionToEvidenceCheck=Math.abs(evidence.y-guess.y);
  const correct=await page.evaluate(()=>{
   const api=window.SSSoundFingerprint;
   const order={A:"guitar",B:"voice",C:"piano"};
   const type=order[api.state.selected];
   const a=api.analyze(api.synth(type,{f0:Number(document.querySelector("#finger-note").value)}),{
    N:Number(document.querySelector("#finger-fft-length").value),
    position:Number(document.querySelector("#finger-position").value)/100,
    window:document.querySelector("#finger-window").value,
    f0:Number(document.querySelector("#finger-note").value)
   });
   return a.dominant.h===1?"h1":a.dominant.h<=3?"h23":"h4";
  });
  await page.locator("#finger-evidence-choice").selectOption(correct);
  await page.locator("#finger-evidence-check").click();
  assert.equal(await page.locator("#finger-evidence-feedback").getAttribute("data-result"),"correct");
  assert.equal(await page.locator("#finger-reveal-btn").isEnabled(),true);
  await page.locator("#finger-reveal-btn").click();
  assert.equal(await page.locator("#finger-reveal-content").isVisible(),true);
  assert.equal(await page.locator("#finger-compare-task").isVisible(),true);
  rec.pageHeight=await page.evaluate(()=>document.documentElement.scrollHeight);
  rec.overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  if(label==="candidate"&&width<=880){
   // Effective interactive areas must be >=44px. Exclude collapsed details and hidden sections.
   rec.smallControls=await page.locator("#finger-main button,#finger-main select,#finger-main summary,#finger-main input[type=range]").evaluateAll(els=>els.filter(el=>{
     const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&!el.closest("details:not([open])");
    }).map(el=>{const r=el.getBoundingClientRect();return{id:el.id||el.tagName,h:Math.round(r.height),w:Math.round(r.width)}}).filter(x=>x.h<44||x.w<44));
   assert.deepEqual(rec.smallControls,[],"mobile primary touch targets");
  }
  assert.ok(rec.overflow<=8);
  assert.deepEqual(errors,[],"JS runtime");
  await page.screenshot({path:"qa/fft05-p0/"+label+"-"+width+"-"+lang+".png",fullPage:true});
  console.log("FFT05_P0_CASE "+JSON.stringify(rec));
 }catch(e){rec.error=String(e?.stack||e);failures.push(rec);console.log("FFT05_P0_FAILURE "+JSON.stringify(rec))}
 finally{output.push(rec);await page.close()}
}
try{
 for(const [width,lang,theme] of [[390,"ko","white-clean"],[430,"mixed","neutral-dark"],[768,"en","warm-neutral"],[1280,"en","navy-dark"]]){
  await run("baseline",width,lang,theme);
  await run("candidate",width,lang,theme);
 }
 const improvements=[];
 for(const width of [390,430,768]){
  const b=output.find(x=>x.width===width&&x.label==="baseline"),c=output.find(x=>x.width===width&&x.label==="candidate");
  if(b.error||c.error)continue;
  const reduction=Math.round((1-c.predictionToNearbyEvidence/b.predictionToOriginalSpectrum)*100);
  const evidenceReduction=Math.round((1-c.predictionToEvidenceCheck/b.predictionToEvidenceCheck)*100);
  improvements.push({width,original:b.predictionToOriginalSpectrum,nearby:c.predictionToNearbyEvidence,reductionPercent:reduction,
   originalToVerify:b.predictionToEvidenceCheck,nearbyToVerify:c.predictionToEvidenceCheck,verifyReductionPercent:evidenceReduction});
  assert.ok(reduction>=50,"first evidence not adequately closer at "+width);
  if(width<=880)assert.ok(evidenceReduction>=45,"evidence check must be close at "+width);
 }
 await writeFile("qa/fft05-p0/results.json",JSON.stringify({output,improvements,failures},null,2));
 console.log("FFT05_P0_SUMMARY "+JSON.stringify({improvements,failures:failures.length}));
 if(failures.length||improvements.length!==3)process.exitCode=1;
}finally{await browser.close()}
