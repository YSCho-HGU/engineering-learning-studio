import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdirSync,writeFileSync} from "node:fs";
const base=process.env.SS_TEST_BASE||"http://127.0.0.1:8765";
mkdirSync("qa/guided-ch2-3",{recursive:true});
const browser=await chromium.launch({headless:true});
const plans=[
 {ch:2,module:"dtflip",id:"ch2-dtflip",steps:[{n:0,b:.5},{n:1,b:.5},{n:2,b:.5},{n:2,b:1}],focus:["n","n","n","b"],plots:3},
 {ch:3,module:"gibbs",id:"ch3-gibbs",steps:[{M:1},{M:3},{M:8},{M:24}],focus:["M","M","M","M"],plots:2}
];
const results=[];
for(const device of [{name:"desktop",width:1366},{name:"mobile",width:390}]){
 for(const plan of plans){
  const page=await browser.newPage({viewport:{width:device.width,height:850},deviceScaleFactor:device.name==="mobile"?2:1});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  try{
   const response=await page.goto(base+"/signals-systems/chapter"+plan.ch+".html",{waitUntil:"load",timeout:40000});
   assert(response?.ok(),"page reachable");
   await page.evaluate(module=>{
    const i=MODULES.findIndex(m=>m.id===module);
    if(i<0)throw Error("missing module "+module);
    document.querySelector('[data-nav="'+i+'"]').click();
   },plan.module);
   await page.waitForTimeout(350);
   const steps=[];
   for(let n=0;n<plan.steps.length;n++){
    if(n)await page.locator("#ss6-guided-root [data-gl-step='"+n+"']").click();
    await page.waitForTimeout(240);
    const observed=await page.evaluate(()=>{
     const graphs=[...document.querySelectorAll("#content .ss-foundation-guided canvas")]
      .filter(c=>c.getBoundingClientRect().width>120&&c.getBoundingClientRect().height>100)
      .map(c=>{
       const pixels=c.getContext("2d").getImageData(0,0,c.width,c.height).data;
       const unique=new Set();
       for(let i=0;i<pixels.length;i+=40)unique.add([pixels[i]>>5,pixels[i+1]>>5,pixels[i+2]>>5].join(":"));
       return {width:c.getBoundingClientRect().width,height:c.getBoundingClientRect().height,colors:unique.size};
      });
     const root=document.getElementById("ss6-guided-root"),check=document.getElementById("ss6-guided-check"),charts=document.querySelector(".ss-foundation-guided .charts");
     return {
      inspect:window.SSFoundationGuided?.inspect(),plots:graphs,
      prediction:!!document.querySelector("#ss6-guided-root [data-gl-prediction]"),
      choices:document.querySelectorAll("#ss6-guided-check [data-gl-choice]").length,
      focused:[...document.querySelectorAll(".ss-foundation-guided .ctrl.ss6-gl-target-control")].map(c=>c.id.replace("wrap_","")),
      ordered:!!(root&&check&&charts&&charts.compareDocumentPosition(check)&Node.DOCUMENT_POSITION_FOLLOWING)&&!check.closest(".controls"),
      overflow:document.documentElement.scrollWidth-innerWidth,
      duplicate:!!document.querySelector(".ss-foundation-guided .controls>.btnrow:not([style*='display:none'])")
     };
    });
    assert.equal(observed.inspect?.id,plan.id,"correct section controller");
    assert.equal(observed.inspect.index,n);
    for(const [k,v] of Object.entries(plan.steps[n]))assert.equal(observed.inspect.values[k],v,"reference value "+k);
    assert.deepEqual(observed.focused,[plan.focus[n]],"single active control "+JSON.stringify(await page.evaluate(()=>({all:[...document.querySelectorAll(".ctrl")].slice(0,12).map(e=>({id:e.id,cls:e.className,input:e.querySelector("[data-key]")?.dataset.key,parents:[...function*(n){for(let i=0;n&&i<4;i++,n=n.parentElement)yield n.className||n.id||n.tagName}(e)]})),native:[...document.querySelectorAll("[data-key]")].slice(0,5).map(e=>({id:e.id,parent:e.parentElement?.outerHTML.slice(0,350)})),root:document.querySelector("#ss6-guided-root")?.textContent.slice(0,120)}))));
    assert(observed.prediction&&observed.choices===3&&observed.ordered,"guided flow uses plots before checkpoint");
    assert(observed.plots.length>=plan.plots&&observed.plots.every(p=>p.width>190&&p.height>145&&p.colors>=4),"original canvases remain populated");
    assert(observed.overflow<=8,"no horizontal overflow "+observed.overflow);
    if(n===0){
     await page.locator("[data-gl-prediction]").fill("I expect a specific change in the plot.");
     await page.locator("[data-gl-choice]").nth(1).check();
     await page.locator("[data-gl-verify]").click();
     assert.equal((await page.evaluate(()=>window.SSFoundationGuided.inspect().checkpoint)).correct,false);
     await page.locator("[data-gl-choice]").first().check();
     await page.locator("[data-gl-verify]").click();
     assert.equal((await page.evaluate(()=>window.SSFoundationGuided.inspect().checkpoint)).correct,true);
     await page.locator("[data-gl-reveal]").click();
     assert(await page.locator(".ss-foundation-guided .ss6-gl-answer").isVisible());
    }
    const first=page.locator(".ss-foundation-guided canvas").first();
    await first.scrollIntoViewIfNeeded();
    await page.waitForTimeout(260);
    const h1=await page.evaluate(()=>document.documentElement.scrollHeight);
    await page.waitForTimeout(580);
    const h2=await page.evaluate(()=>document.documentElement.scrollHeight);
    assert(Math.abs(h2-h1)<=8,"document height drift "+(h2-h1));
    steps.push({step:n+1,focus:observed.focused,plotCount:observed.plots.length});
   }
   await page.locator("[data-gl-mode=free]").click();
   assert.equal((await page.evaluate(()=>window.SSFoundationGuided.inspect().mode)),"free");
   assert(await page.locator("#ctl_"+plan.focus[0]).isVisible(),"native controls restored");
   assert(await page.locator(".ss-foundation-guided .controls .btnrow").isVisible(),"native buttons restored");
   await page.screenshot({path:"qa/guided-ch2-3/"+device.name+"-ch"+plan.ch+".png",animations:"disabled"});
   assert(!errors.length,"uncaught JS errors "+JSON.stringify(errors));
   results.push({device:device.name,chapter:plan.ch,passed:true,steps});
  }catch(e){
   results.push({device:device.name,chapter:plan.ch,passed:false,error:String(e),errors});
   await page.screenshot({path:"qa/guided-ch2-3/"+device.name+"-ch"+plan.ch+"-failure.png",animations:"disabled"}).catch(()=>{});
  }finally{await page.close();}
 }
}
await browser.close();
writeFileSync("qa/guided-ch2-3/report.json",JSON.stringify(results,null,2));
console.log(JSON.stringify(results,null,2));
if(results.length!==4||results.some(r=>!r.passed))process.exitCode=1;
