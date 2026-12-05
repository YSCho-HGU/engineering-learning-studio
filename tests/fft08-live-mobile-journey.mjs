/* FFT08 live Pages mobile learning journey audit.
 * Measures actual viewport scroll displacement, control-to-observation distances,
 * touch target geometry, 3 independent experiments and runtime exceptions.
 * Against a published URL; reports measurements without inventing pass thresholds.
 */
import {chromium} from "@playwright/test";
import {mkdir,writeFile} from "node:fs/promises";
import assert from "node:assert/strict";
const base=process.env.STUDIO_LIVE_URL||"https://yscho-hgu.github.io/engineering-learning-studio";
const browser=await chromium.launch({headless:true});
const reports=[],failures=[];
await mkdir("qa/fft08-live-mobile",{recursive:true});
async function pos(page,selector){
 return page.locator(selector).first().evaluate(el=>{
  const r=el.getBoundingClientRect();
  return {y:Math.round(r.top+scrollY),h:Math.round(r.height),w:Math.round(r.width),
   top:Math.round(r.top),bottom:Math.round(r.bottom)};
 });
}
async function go(page,selector){
 const before=await page.evaluate(()=>scrollY);
 await page.locator(selector).first().scrollIntoViewIfNeeded();
 const after=await page.evaluate(()=>scrollY);
 return {selector,from:Math.round(before),to:Math.round(after),pixels:Math.round(Math.abs(after-before))};
}
async function walk(width,language,theme){
 const page=await browser.newPage({viewport:{width,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 const report={width,language,theme,steps:[],comparison:[],touch:[],errors};
 try{
  const response=await page.goto(base+"/signals-systems/applications-chirp-stft.html",{waitUntil:"domcontentloaded",timeout:40000});
  assert.equal(response?.status(),200);
  await page.locator("#stft-spectrogram rect[fill^='rgb']").first().waitFor({timeout:30000});
  await page.locator("#stft-language").selectOption(language);
  await page.locator("[data-els-theme-picker]").selectOption(theme);
  const build=await page.request.get(base+"/build-info.json");
  report.buildInfo=build.ok()?await build.json():null;
  report.settingsInitiallyOpen=await page.locator("#stft-settings").evaluate(el=>el.open);
  report.documentHeight=await page.evaluate(()=>document.documentElement.scrollHeight);
  report.overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  report.positionsInitial=Object.fromEntries(await Promise.all([
   "#stft-mobile-start","#stft-quick-start","#stft-signal","#stft-local-section",
   "#stft-map","#stft-contrast-section","#stft-compare-kind","#stft-tradeoff-prediction"
  ].map(async id=>[id,await pos(page,id)])));
  report.initialComparisonDistance=report.positionsInitial["#stft-contrast-section"].y-report.positionsInitial["#stft-quick-start"].y;
  report.steps.push(await go(page,"#stft-mobile-start"));
  await page.locator("#stft-mobile-start").click();
  report.steps.push({selector:"mobile-start-anchor",to:Math.round(await page.evaluate(()=>scrollY))});
  report.steps.push(await go(page,"#stft-prediction"));
  await page.locator("#stft-prediction").selectOption("rise");
  report.steps.push(await go(page,'[data-stft-position="start"]'));
  await page.locator('[data-stft-position="start"]').click();
  await page.locator('[data-stft-position="end"]').click();
  await page.locator("#stft-prediction-check").click();
  report.peakPrediction=await page.locator("#stft-prediction-feedback").getAttribute("data-result");
  report.quickToTime= (await pos(page,"#stft-time-plot")).y-(await pos(page,"#stft-prediction-check")).y;
  report.quickToSpectrogram=(await pos(page,"#stft-spectrogram")).y-(await pos(page,"#stft-prediction-check")).y;
  report.steps.push(await go(page,"#stft-spectrogram"));
  report.steps.push(await go(page,"#stft-map-frame"));
  await page.locator("#stft-map-frame").evaluate(el=>{el.value="12";el.dispatchEvent(new Event("input",{bubbles:true}))});
  report.frameSynced=await page.locator("#stft-frame").inputValue()==="12";
  for(const [kind,choice,reason] of [
   ["window","time","duration"],["overlap","same","overlap"],["padding","grid","interpolation"]
  ]){
   const obj={kind};
   obj.steps=[];
   obj.steps.push(await go(page,"#stft-compare-kind"));
   await page.locator("#stft-compare-kind").selectOption(kind);
   obj.steps.push(await go(page,"#stft-tradeoff-prediction"));
   await page.locator("#stft-tradeoff-prediction").selectOption(choice);
   obj.steps.push(await go(page,"#stft-tradeoff-reveal"));
   await page.locator("#stft-tradeoff-reveal").click();
   obj.resultsVisible=await page.locator("#stft-tradeoff-results").isVisible();
   obj.resultsA=await pos(page,"#stft-compare-a");
   obj.resultsB=await pos(page,"#stft-compare-b");
   obj.reason=await pos(page,"#stft-tradeoff-explanation");
   obj.reveal=await pos(page,"#stft-tradeoff-reveal");
   obj.revealToLastGraphBottom=obj.resultsB.y+obj.resultsB.h-obj.reveal.y;
   obj.lastGraphToReason=obj.reason.y-(obj.resultsB.y+obj.resultsB.h);
   obj.steps.push(await go(page,"#stft-compare-a"));
   obj.steps.push(await go(page,"#stft-compare-b"));
   obj.steps.push(await go(page,"#stft-tradeoff-explanation"));
   await page.locator("#stft-tradeoff-explanation").selectOption(reason);
   obj.steps.push(await go(page,"#stft-tradeoff-check"));
   await page.locator("#stft-tradeoff-check").click();
   obj.verified=await page.locator("#stft-tradeoff-feedback").getAttribute("data-result");
   report.comparison.push(obj);
  }
  const selectors=["#stft-mobile-start","#stft-prediction",'[data-stft-position="start"]',
   '[data-stft-position="middle"]','[data-stft-position="end"]',"#stft-prediction-check",
   "#stft-settings-summary","#stft-map-frame","#stft-compare-kind",
   "#stft-tradeoff-prediction","#stft-tradeoff-reveal","#stft-tradeoff-reset",
   "#stft-tradeoff-explanation","#stft-tradeoff-check"];
  for(const selector of selectors){
   const d=await pos(page,selector);
   report.touch.push({selector,height:d.h,width:d.w,meets44px:d.h>=44&&d.w>=44});
  }
  report.stepTotal=report.steps.reduce((n,a)=>n+(a.pixels||0),0)+report.comparison.reduce((n,v)=>n+v.steps.reduce((m,a)=>m+a.pixels,0),0);
  report.peakPredictionOk=report.peakPrediction==="correct";
  report.allComparisonsOk=report.comparison.every(v=>v.verified==="correct"&&v.resultsVisible);
  await page.screenshot({path:`qa/fft08-live-mobile/fft08-${width}-${language}-${theme}.png`,fullPage:true});
  if(!report.peakPredictionOk||!report.allComparisonsOk||!report.frameSynced||report.overflow>8||errors.length)
   failures.push({width,language,theme,peak:report.peakPrediction,comparisons:report.comparison.map(x=>x.verified),frame:report.frameSynced,overflow:report.overflow,errors});
  console.log("FFT08_LIVE_MEASUREMENT "+JSON.stringify(report));
 }catch(error){
  report.failure=String(error?.stack||error);failures.push({width,language,theme,error:report.failure});
  console.error("FFT08_LIVE_FAILURE "+JSON.stringify({width,language,theme,error:report.failure}));
 }finally{reports.push(report);await page.close()}
}
try{
 for(const [width,lang,theme] of [[390,"ko","white-clean"],[430,"mixed","neutral-dark"],[768,"en","warm-neutral"]])
  await walk(width,lang,theme);
 await writeFile("qa/fft08-live-mobile/results.json",JSON.stringify({base,reports,failures},null,2));
 console.log("FFT08_LIVE_SUMMARY "+JSON.stringify({count:reports.length,passed:reports.length-failures.length,failed:failures.length,scroll:reports.map(r=>({width:r.width,stepTotal:r.stepTotal,quickToTime:r.quickToTime,quickToSpectrogram:r.quickToSpectrogram,comparison:r.comparison.map(c=>({kind:c.kind,revealToLastGraphBottom:c.revealToLastGraphBottom,lastGraphToReason:c.lastGraphToReason}))})),smallTargets:reports.map(r=>({width:r.width,targets:r.touch.filter(x=>!x.meets44px).map(x=>x.selector)}))}));
}finally{await browser.close()}
if(failures.length)process.exitCode=1;
