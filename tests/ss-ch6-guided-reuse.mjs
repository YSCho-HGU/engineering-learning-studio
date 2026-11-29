import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdirSync,writeFileSync} from "node:fs";
const base=process.env.SS_TEST_BASE||"http://127.0.0.1:8765";
mkdirSync("qa/ch6-guided-reuse",{recursive:true});
const browser=await chromium.launch({headless:true});
const plans=[
 {module:"phase",id:"ch6-3",steps:[{m:7,n0:0},{m:7,n0:3},{m:7,n0:6},{m:9,n0:3}],focus:["n0","n0","n0","m"],plots:3},
 {module:"filter",id:"ch6-5",steps:[{m:2,fu:2,fn:45,an:.5,startup:"steady"},{m:4,fu:2,fn:45,an:.5,startup:"steady"},{m:8,fu:2,fn:45,an:.5,startup:"steady"},{m:8,fu:2,fn:45,an:.5,startup:"startup"}],focus:["m","m","m","startup"],plots:2}
];
const report=[];
for(const device of [{name:"desktop",width:1366},{name:"mobile",width:390}]){
 const page=await browser.newPage({viewport:{width:device.width,height:850},deviceScaleFactor:device.name==="mobile"?2:1});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 try{
  assert((await page.goto(base+"/signals-systems/chapter6.html",{waitUntil:"load"})).ok());
  for(const plan of plans){
   await page.evaluate(id=>document.querySelector('[data-nav="'+id+'"]')?.click(),plan.module);
   await page.waitForTimeout(400);
   assert.equal((await page.evaluate(()=>window.SS6GuidedLab?.inspect?.().id)),plan.id,"correct adapter");
   const steps=[];
   for(let i=0;i<plan.steps.length;i++){
    if(i)await page.locator("#ss6-guided-root [data-gl-step='"+i+"']").click();
    await page.waitForTimeout(250);
    const r=await page.evaluate(()=>{
     const plots=[...document.querySelectorAll(".ss6-guided-embedded canvas")].filter(c=>c.getBoundingClientRect().width>120&&c.getBoundingClientRect().height>100).map(c=>{
      const d=c.getContext("2d").getImageData(0,0,c.width,c.height).data;
      let nonGray=0;const colors=new Set();
      for(let j=0;j<d.length;j+=32){
       const r=d[j],g=d[j+1],b=d[j+2];if(Math.max(r,g,b)-Math.min(r,g,b)>35)nonGray++;
       colors.add([r>>4,g>>4,b>>4].join(":"));
      }
      return {w:c.getBoundingClientRect().width,h:c.getBoundingClientRect().height,nonGray,colors:colors.size};
     });
     return {state:window.SS6GuidedLab.inspect(),plots,
      focus:[...document.querySelectorAll(".ss6-guided-embedded .ctrl.ss6-gl-target-control")].map(e=>e.id.replace("wrap_","")),
      overflow:document.documentElement.scrollWidth-innerWidth,
      checkpoint:document.querySelectorAll("[data-gl-choice]").length,
      prediction:!!document.querySelector("[data-gl-prediction]")};
    });
    assert.equal(r.state.index,i);
    for(const [key,value] of Object.entries(plan.steps[i]))assert.equal(r.state.values[key],value,"native parameter "+key);
    assert.deepEqual(r.focus,[plan.focus[i]],"single focus control");
    assert(r.plots.length>=plan.plots&&r.plots.every(x=>x.w>=190&&x.h>=145&&x.colors>4&&x.nonGray>25),"native charts "+JSON.stringify(r.plots));
    assert(r.overflow<=8,"no x overflow");
    assert(r.checkpoint===3&&r.prediction,"prediction and checkpoint");
    const order=await page.evaluate(()=>{
      const chart=document.querySelector(".ss6-guided-embedded .charts"),check=document.getElementById("ss6-guided-check");
      return !!chart&&!!check&&!!(chart.compareDocumentPosition(check)&Node.DOCUMENT_POSITION_FOLLOWING)&&!check.closest(".controls");
    });
    assert(order,"native plots precede checkpoint in DOM/mobile reading order");
    assert.equal(await page.locator(".ss6-guided-embedded .controls>.btnrow:visible").count(),0,"duplicate reset/play buttons hidden in Guided mode");
    if(i===0){
     await page.locator("[data-gl-prediction]").fill("I expect the displayed spectrum to respond.");
     await page.locator("[data-gl-choice]").nth(1).check();
     await page.locator("[data-gl-verify]").click();
     assert.equal((await page.evaluate(()=>window.SS6GuidedLab.inspect().checkpoint)).correct,false);
     await page.locator("[data-gl-choice]").first().check();
     await page.locator("[data-gl-verify]").click();
     assert.equal((await page.evaluate(()=>window.SS6GuidedLab.inspect().checkpoint)).correct,true);
     await page.locator("[data-gl-reveal]").click();
     assert(await page.locator(".ss6-gl-answer").isVisible(),"reveal math explanation");
    }
    await page.locator(".ss6-guided-embedded canvas").first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    const h1=await page.evaluate(()=>document.documentElement.scrollHeight);
    await page.waitForTimeout(600);
    const h2=await page.evaluate(()=>document.documentElement.scrollHeight);
    assert(Math.abs(h2-h1)<=6,"page height drift "+(h2-h1));
    steps.push({step:i+1,plots:r.plots.length,height:h2});
   }
   await page.locator("[data-gl-mode=free]").click();
   assert(await page.locator("#wrap_m").isVisible(),"free restores native controls");
   assert(await page.locator(".ss6-guided-embedded .controls>.btnrow").isVisible(),"native reset/play returns in Free Exploration");
   assert.equal((await page.evaluate(()=>window.SS6GuidedLab.inspect().mode)),"free");
   await page.screenshot({path:"qa/ch6-guided-reuse/"+device.name+"-"+plan.module+".png",animations:"disabled"});
   report.push({device:device.name,module:plan.module,passed:true,steps});
  }
  assert(!errors.length,"JS exceptions "+JSON.stringify(errors));
 }catch(e){
  report.push({device:device.name,passed:false,error:String(e),errors});
  await page.screenshot({path:"qa/ch6-guided-reuse/"+device.name+"-failure.png"}).catch(()=>{});
 }finally{await page.close()}
}
await browser.close();
writeFileSync("qa/ch6-guided-reuse/report.json",JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
if(report.length!==4||report.some(x=>!x.passed))process.exitCode=1;
