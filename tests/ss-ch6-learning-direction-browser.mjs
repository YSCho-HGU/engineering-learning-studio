/* Chapter 6.1–6.6: four-stage guided model.
   Verify one numerical state links Step 2 controls, Step 3 plots, Step 4 interpretation. */
import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
import {mkdir,writeFile} from "node:fs/promises";
const base=process.env.SS_TEST_BASE||"http://127.0.0.1:8765";
const modules=["periodic","pairs","phase","phasor","filter","fft"];
const browser=await chromium.launch({headless:true});
await mkdir("qa/ch6-learning-direction",{recursive:true});
const records=[],failures=[];
try{
 for(const width of [390,1280]){
  const page=await browser.newPage({viewport:{width,height:850},reducedMotion:"reduce"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  try{
    const response=await page.goto(base+"/signals-systems/chapter6.html",{waitUntil:"domcontentloaded",timeout:25000});
    assert.equal(response?.status(),200,"Chapter 6 HTTP");
    await page.locator("[data-nav]").first().waitFor({state:"attached",timeout:12000});
    for(const id of modules){
      await page.locator('[data-nav="'+id+'"]').evaluate(el=>el.click());
      await page.locator(".ss6-step-controls").waitFor({state:"attached",timeout:12000});
      const before=await page.evaluate(()=>JSON.parse(JSON.stringify(window.__dtftApp?.state||{})));
      const stage=await page.evaluate(()=>{
        const controls=document.querySelector(".ss6-step-controls");
        const graph=document.querySelector(".ss6-step-graphs");
        const interpretation=document.querySelector(".ss6-interpretation");
        const plots=[...(graph?.querySelectorAll("canvas,svg")||[])].filter(e=>e.getBoundingClientRect().width>85);
        return {controls:!!controls,graph:!!graph,interpretation:!!interpretation,
          charts:plots.length,guide:!!document.querySelector(".ss6-guide-details"),
          cue:document.querySelector("#ss6-compact-instruction")?.textContent?.length||0,
          overflow:document.documentElement.scrollWidth-innerWidth};
      });
      assert.ok(stage.controls&&stage.graph&&stage.interpretation,"Four-stage learning order");
      assert.ok(stage.charts>=2,"Two or more graphs share selected state");
      assert.ok(stage.cue>=12,"Concrete current-setting instruction");
      assert.ok(stage.overflow<=12,"Responsive chapter width");
      const first=page.locator(".ss6-step-controls select,.ss6-step-controls input").first();
      if(await first.count()){
        await first.evaluate(el=>{if(el.tagName==="SELECT"&&el.options.length>1)el.selectedIndex=(el.selectedIndex+1)%el.options.length;else if(el.type==="range"){el.value=String(Number(el.value)===Number(el.min)?Number(el.max):Number(el.min));}el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));});
        await page.waitForTimeout(120);
        const after=await page.evaluate(()=>window.__dtftApp?.state||{});
        assert.notDeepEqual(after[id],before[id],"Controls must change active experiment state");
      }
      records.push({width,module:id,stage});
      if(["periodic","fft"].includes(id))await page.screenshot({path:"qa/ch6-learning-direction/"+id+"-"+width+".png",fullPage:false});
    }
    assert.deepEqual(errors,[],"Chapter 6 page JS errors");
  }catch(e){failures.push({width,error:String(e.message||e),pageErrors:errors.slice(0,5)});}
  finally{await page.close();}
 }
}finally{await browser.close();}
await writeFile("qa/ch6-learning-direction/results.json",JSON.stringify({records,failures},null,2));
failures.forEach(x=>console.error("CH6 FAIL",JSON.stringify(x)));
console.log("Chapter 6 guided stages: "+records.length+" pass, "+failures.length+" fail");
assert.equal(failures.length,0,"Chapter 6 instructional continuity");
