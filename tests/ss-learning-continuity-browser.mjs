/* Guided lesson continuity after the restored native chapter migration.
   A single experiment state must connect controls, observed graph and explanation.
   The historical .ss-continuity-explain wrapper was replaced by chapter stages. */
import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
import {mkdir,writeFile} from "node:fs/promises";
const base=process.env.SS_TEST_BASE||"http://127.0.0.1:8765";
const cases=[
 {ch:5,nav:"#tabs [data-lab]",controls:".controlgrid [data-key],#controls input,#controls select",explain:"#insight,#derivationPanel",plots:".charts canvas,.figure canvas,.plot-card svg"},
 {ch:7,nav:"#ss7-lesson-nav button",controls:"#controls [data-param]",explain:".ss7-stage-explain",plots:".ss7-stage-observe canvas,.ss7-stage-observe svg"},
 {ch:8,nav:"#nav [data-exp]",controls:"#controls [data-param]",explain:".ss8-stage-explain",plots:".ss8-stage-observe canvas,.ss8-stage-observe svg"}
];
const browser=await chromium.launch({headless:true}),results=[],failures=[];
await mkdir("qa/ss-continuity",{recursive:true});
try{
 for(const width of [390,1366]){
  const ctx=await browser.newContext({viewport:{width,height:850},reducedMotion:"reduce"});
  for(const cfg of cases){
   const page=await ctx.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
   try{
    const response=await page.goto(base+"/signals-systems/chapter"+cfg.ch+".html",{waitUntil:"domcontentloaded",timeout:25000});
    assert.equal(response?.status(),200,"Chapter HTTP");
    const nav=page.locator(cfg.nav);
    await nav.first().waitFor({state:"attached",timeout:12000});
    const count=await nav.count();assert.ok(count>=3,"Module navigation present");
    for(const index of [...new Set([0,Math.floor(count/2),count-1])]){
     await nav.nth(index).evaluate(el=>el.click());
     await page.waitForTimeout(180);
     const state=await page.evaluate(({exp,plot})=>{
      const explanation=[...document.querySelectorAll(exp)].find(x=>x.getClientRects().length&&getComputedStyle(x).display!=="none");
      const charts=[...document.querySelectorAll(plot)].filter(x=>x.getBoundingClientRect().width>=90&&x.getBoundingClientRect().height>=60);
      return {explain:!!explanation,text:explanation?.innerText?.trim()?.length||0,
        charts:charts.length,overflow:document.documentElement.scrollWidth-innerWidth};
     },{exp:cfg.explain,plot:cfg.plots});
     assert.ok(state.explain&&state.text>=30,"Step-by-step explanation visible");
     assert.ok(state.charts>=1,"Observe stage contains readable plots");
     assert.ok(state.overflow<=12,"No responsive overflow");
     const controls=page.locator(cfg.controls);
     if(await controls.count()){
       const before=await controls.evaluateAll(els=>els.map(x=>x.value));
       const first=controls.first();
       await first.evaluate(el=>{if(el.tagName==="SELECT"&&el.options.length>1){el.selectedIndex=(el.selectedIndex+1)%el.options.length;}else if(el.min!==undefined){let a=Number(el.min),b=Number(el.max);el.value=String(Number(el.value)===a?b:a);}el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));});
       await page.waitForTimeout(120);
       const after=await controls.evaluateAll(els=>els.map(x=>x.value));
       assert.notDeepEqual(after,before,"Change controls update current experiment settings");
     }
     results.push({chapter:cfg.ch,width,section:index+1,state});
    }
    assert.deepEqual(errors,[],"No JS runtime exceptions");
    if(width===390)await page.screenshot({path:"qa/ss-continuity/ch"+cfg.ch+"-mobile.png",fullPage:false});
   }catch(e){failures.push({chapter:cfg.ch,width,error:String(e.message||e),pageErrors:errors.slice(0,3)});}
   finally{await page.close();}
  }
  await ctx.close();
 }
}finally{await browser.close();}
await writeFile("qa/ss-continuity/results.json",JSON.stringify({results,failures},null,2));
failures.forEach(x=>console.error("CONTINUITY FAIL",JSON.stringify(x)));
console.log("Guided continuity: "+results.length+" pass, "+failures.length+" fail");
assert.equal(failures.length,0,"Chapter 5/7/8 guided learning continuity");
