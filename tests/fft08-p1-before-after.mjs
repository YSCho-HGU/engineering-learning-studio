import {chromium} from "@playwright/test";
import assert from "node:assert/strict";
import {mkdir,writeFile} from "node:fs/promises";
const browser=await chromium.launch({headless:true});
const bases={before:"https://yscho-hgu.github.io/engineering-learning-studio",after:"http://127.0.0.1:8765"};
const cases=[],failures=[];await mkdir("qa/fft08-p1",{recursive:true});
async function run(variant,width,mode,theme){
 const page=await browser.newPage({viewport:{width,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 const rec={variant,width,mode,theme};
 try{
  const response=await page.goto(bases[variant]+"/signals-systems/applications-chirp-stft.html",{waitUntil:"domcontentloaded",timeout:45000});
  assert.equal(response?.status(),200);
  await page.locator("#stft-spectrogram rect[fill^='rgb']").first().waitFor({timeout:25000});
  await page.locator("#stft-language").selectOption(mode);
  await page.locator("[data-els-theme-picker]").selectOption(theme);
  rec.height=await page.evaluate(()=>document.documentElement.scrollHeight);
  rec.overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  const selectors=["#stft-settings-summary","#stft-mobile-start","#stft-prediction",
   '[data-stft-position="start"]','[data-stft-position="middle"]','[data-stft-position="end"]',
   "#stft-prediction-check","#stft-map-frame","#stft-compare-kind",
   "#stft-tradeoff-prediction","#stft-tradeoff-reveal","#stft-tradeoff-reset",
   "#stft-tradeoff-explanation","#stft-tradeoff-check"];
  rec.targets=await page.evaluate(selectors=>selectors.map(sel=>{
   const el=document.querySelector(sel),r=el.getBoundingClientRect();
   return {sel,w:Math.round(r.width),h:Math.round(r.height),hidden:el.hidden||!el.getClientRects().length};
  }),selectors);
  if(variant==="after")assert.deepEqual(rec.targets.filter(t=>!t.hidden&&(t.w<44||t.h<44)),[],"touch targets");
  await page.locator("#stft-prediction").selectOption("rise");
  await page.locator('[data-stft-position="start"]').click();
  await page.locator('[data-stft-position="end"]').click();
  await page.locator("#stft-prediction-check").click();
  assert.equal(await page.locator("#stft-prediction-feedback").getAttribute("data-result"),"correct");
  for(const [kind,choice,reason]of [["window","time","duration"],["overlap","same","overlap"],["padding","grid","interpolation"]]){
   await page.locator("#stft-compare-kind").selectOption(kind);
   await page.locator("#stft-tradeoff-prediction").selectOption(choice);
   await page.locator("#stft-tradeoff-reveal").click();
   assert.equal(await page.locator("#stft-tradeoff-results").isVisible(),true);
   await page.locator("#stft-tradeoff-explanation").selectOption(reason);
   await page.locator("#stft-tradeoff-check").click();
   assert.equal(await page.locator("#stft-tradeoff-feedback").getAttribute("data-result"),"correct");
  }
  rec.intro=await page.locator("#stft-intro").innerText();
  rec.insight=await page.locator("#stft-insight-body").innerText();
  if(mode==="mixed"){
   assert.ok(rec.intro.includes("FFT")&&rec.intro.includes("전체"),"both languages");
   assert.match(rec.insight,/overlap|hop/i);assert.match(rec.insight,/padding/i);
  }
  assert.ok(rec.overflow<=8,"horizontal overflow");
  assert.deepEqual(errors,[],"browser errors");
  await page.screenshot({path:`qa/fft08-p1/${variant}-${width}-${mode}.png`,fullPage:true});
  console.log("FFT08_P1_CASE "+JSON.stringify({...rec,errors}));
 }catch(e){rec.error=String(e?.stack||e);failures.push(rec);console.error("FFT08_P1_FAILURE "+rec.error)}
 finally{cases.push(rec);await page.close()}
}
try{
 for(const [width,mode,theme]of [[390,"mixed","white-clean"],[430,"mixed","neutral-dark"],[390,"ko","warm-neutral"],[430,"en","navy-dark"],[768,"mixed","warm-dark"]]){
  await run("before",width,mode,theme);await run("after",width,mode,theme);
 }
 const comparisons=[];
 for(const [width,mode]of [[390,"mixed"],[430,"mixed"],[390,"ko"],[430,"en"],[768,"mixed"]]){
  const b=cases.find(x=>x.variant==="before"&&x.width===width&&x.mode===mode);
  const a=cases.find(x=>x.variant==="after"&&x.width===width&&x.mode===mode);
  if(b?.error||a?.error)continue;
  const c={width,mode,before:b.height,after:a.height,saved:b.height-a.height,percent:Math.round((b.height-a.height)/b.height*100)};
  comparisons.push(c);
  if(mode==="mixed")assert.ok(a.height<b.height,"mixed layout must shrink at "+width);
  if(mode!=="mixed")assert.ok(a.height<=b.height+280,"single-language regression");
 }
 await writeFile("qa/fft08-p1/results.json",JSON.stringify({cases,comparisons,failures},null,2));
 console.log("FFT08_P1_SUMMARY "+JSON.stringify({comparisons,failures:failures.length}));
 if(comparisons.length!==5||failures.length)process.exitCode=1;
}catch(e){console.error("FFT08_P1_ASSERTION "+String(e?.stack||e));process.exitCode=1}
finally{await browser.close()}
