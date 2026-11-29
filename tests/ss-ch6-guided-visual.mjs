import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdirSync,writeFileSync} from "node:fs";
const base=process.env.SS_TEST_BASE||"http://127.0.0.1:8765";
mkdirSync("qa/ch6-guided-visual",{recursive:true});
const browser=await chromium.launch({headless:true});
const configurations=[
 {name:"desktop",width:1366,dpr:1},
 {name:"mobile",width:390,dpr:2}
];
const expected=[
 {mode:"frequency",fs:100,f:10},
 {mode:"frequency",fs:100,f:20},
 {mode:"rate",fs:160,f:20},
 {mode:"alias",fs:100,f:40,ns:24}
];
const report=[];
const capture=()=>document.querySelectorAll("#plot0,#plot1");
async function read(page){
 return page.evaluate(()=>{
  const canvases=[...document.querySelectorAll("#plot0,#plot1")];
  const plotHealth=canvases.map(c=>{
   const ctx=c.getContext("2d"),d=ctx.getImageData(0,0,c.width,c.height).data;
   let nonGray=0,opaque=0,tones=new Set(),colorful=0;
   for(let i=0;i<d.length;i+=16){
    const r=d[i],g=d[i+1],b=d[i+2],a=d[i+3];
    if(a>180)opaque++;
    if(Math.max(r,g,b)-Math.min(r,g,b)>30)nonGray++;
    if(Math.max(r,g,b)-Math.min(r,g,b)>48)colorful++;
    tones.add((r>>4)+":"+(g>>4)+":"+(b>>4));
   }
   const r=c.getBoundingClientRect();
   return {width:r.width,height:r.height,opaque,nonGray,colorful,tones:tones.size};
  });
  return {inspect:window.SS6GuidedLab?.inspect?.(),
   plotHealth,notes:document.querySelectorAll(".ss6-gl-visual-note").length,
   overlays:document.querySelectorAll(".ss6-gl-svg-overlay").length,
   markers:document.querySelectorAll(".ss6-gl-focus-ring").length,
   guideInsideControls:!!document.querySelector(".controls #ss6-guided-root"),
   checkpointAfterPlots:(()=>{const chart=document.querySelector(".ss6-guided-embedded .charts"),check=document.getElementById("ss6-guided-check");return !!chart&&!!check&&!!(chart.compareDocumentPosition(check)&Node.DOCUMENT_POSITION_FOLLOWING)&&!check.closest(".controls");})(),
   duplicateGuide:!!document.getElementById("ss6-guided-near-plots"),
   viewport:innerWidth,docWidth:document.documentElement.scrollWidth,
   docHeight:document.documentElement.scrollHeight};
 });
}
async function checkCircle(page,which,x,y){
 return page.evaluate(({which,x,y})=>{
  const canvas=document.getElementById(which),fig=canvas?.closest(".figure");
  if(!canvas||!fig)return {ok:false,reason:"missing plot figure"};
  const cr=canvas.getBoundingClientRect();
  const rings=[...fig.querySelectorAll(".ss6-gl-focus-ring")].map(el=>{
   const r=el.getBoundingClientRect();return {x:r.left+r.width/2-cr.left,y:r.top+r.height/2-cr.top,
    bg:getComputedStyle(el).backgroundColor};
  });
  const match=rings.some(r=>Math.hypot(r.x-x,r.y-y)<4);
  const mid=document.elementFromPoint(cr.left+cr.width/2,cr.top+cr.height/2);
  const nativeVisible=!!mid&&(mid===canvas||canvas.contains(mid)||!!mid.closest?.(".ss6-gl-focus-ring")||!!mid.closest?.(".ss6-gl-focus"));
  return {ok:match&&nativeVisible,rings,midTag:mid?.tagName,midClass:mid?.className};
 },{which,x,y});
}

for(const conf of configurations){
 const page=await browser.newPage({viewport:{width:conf.width,height:850},deviceScaleFactor:conf.dpr});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 try{
  const response=await page.goto(base+"/signals-systems/chapter6.html",{waitUntil:"load",timeout:45000});
  assert(response?.ok(),"chapter6 must load");
  await page.waitForFunction(()=>window.SS6GuidedLab?.inspect?.()&&document.querySelector("#plot0")?.width>200);
  await page.waitForTimeout(700);
  const initial=await read(page);
  assert(initial.guideInsideControls&&initial.checkpointAfterPlots&&!initial.duplicateGuide,"predict/change before plots, checkpoint after plots");
  const testResults=[];
  for(let step=0;step<4;step++){
   if(step>0){await page.locator("#ss6-guided-check [data-gl-next]").click();await page.waitForTimeout(600);}
   const a=await read(page),e=expected[step],v=a.inspect?.values;
   assert.equal(a.inspect?.index,step,"guided step index");
   assert.equal(a.inspect?.version,"2.0","Chapter 6 must run shared Guided Lab 2.0");
   assert.equal(await page.locator("#ss6-guided-root [data-gl-prediction]").count(),1,"prediction input available");
   assert.equal(await page.locator("#ss6-guided-check [data-gl-choice]").count(),3,"single-choice checkpoint available");
   if(step===0){
     await page.locator("#ss6-guided-root [data-gl-prediction]").fill("I expect discrete points at integer sample indices.");
     assert((await page.evaluate(()=>window.SS6GuidedLab.inspect().prediction)).includes("integer"),"prediction retained");
     await page.locator("#ss6-guided-check [data-gl-choice=no1]").check();
     await page.locator("#ss6-guided-check [data-gl-verify]").click();
     assert.equal((await page.evaluate(()=>window.SS6GuidedLab.inspect().checkpoint)).correct,false,"incorrect answer gives feedback");
     await page.locator("#ss6-guided-check [data-gl-choice=yes]").check();
     await page.locator("#ss6-guided-check [data-gl-verify]").click();
     assert.equal((await page.evaluate(()=>window.SS6GuidedLab.inspect().checkpoint)).correct,true,"correct answer recognized");
     await page.locator("#ss6-guided-check [data-gl-reveal]").click();
     assert(await page.locator("#ss6-guided-check .ss6-gl-answer").isVisible(),"explanation revealed on demand");
   }

   for(const [k,value] of Object.entries(e))assert.equal(v[k],value,"step "+step+" "+k);
   assert(a.docWidth<=conf.width+8,"horizontal overflow: "+a.docWidth);
   assert.equal(a.notes,2,"graph captions");
   const mathCheck=await page.evaluate(()=>{
     const items=[...document.querySelectorAll(".ss6-guided-embedded .figure .legend-item")];
     const ax=[...document.querySelectorAll(".ss6-guided-embedded .axis-key")];
     const ct=items.find(e=>e.textContent.includes("CT signal"));
     const dt=items.find(e=>e.textContent.includes("First 21 samples"));
     return {
       ctMath:!!ct?.querySelector(".ss6-math-inline math,.ss6-math-inline .katex"),
       dtMath:!!dt?.querySelector(".ss6-math-inline math,.ss6-math-inline .katex"),
       axisMath:ax.filter(e=>e.querySelector(".ss6-math-inline math,.ss6-math-inline .katex")).length,
       badCt:ct?.textContent.includes("\\\\cos")||ct?.textContent.includes("cos(2 π"),
       ctText:ct?.textContent.slice(0,130),
       dtText:dt?.textContent.slice(0,130),
       mathErrors:[...document.querySelectorAll("[data-math-error]")].map(e=>e.dataset.mathError),
       hoverHintVisible:[...document.querySelectorAll(".ss6-guided-embedded .ss-hover-hint")].some(e=>getComputedStyle(e).display!=="none")
     };
   });
   if(step<3){
     assert(mathCheck.ctMath&&mathCheck.dtMath&&mathCheck.axisMath>=2,"CT and DT math rendered "+JSON.stringify(mathCheck));
     assert(!mathCheck.badCt&&!mathCheck.hoverHintVisible&&mathCheck.mathErrors.length===0,"math legibility "+JSON.stringify(mathCheck));
   }

   const reading=await page.evaluate(()=>{
     const displayed=selector=>{
       const el=document.querySelector(selector);
       return !!el&&getComputedStyle(el).display!=="none"&&el.getBoundingClientRect().height>0;
     };
     return {
       guide:displayed("#ss6-guided-root"),
       observe:displayed("#ss6-guided-check .ss6-gl-target"),
       predict:displayed(".ss6-step-predict"),
       derivation:!!document.getElementById("derivationPanel"),
       graphTitles:document.querySelectorAll(".figure h3").length,
       legacyStepNav:displayed(".ss6-step-nav"),
       nativeInstruction:displayed(".ss6-compact-instruction"),
       readingCue:displayed("#ss6-reading-cue"),
       frequencyNote:displayed("#frequency-learning-note"),
       graphDescription:displayed(".figure > p:not(.ss6-gl-visual-note)"),
       duplicateQuestion:displayed(".body-col > .question"),
       focusNote:displayed(".ss6-gl-visual-note")
     };
   });
   assert(reading.guide&&reading.observe&&reading.predict&&reading.derivation&&reading.graphTitles>=2,"essential explanation hierarchy "+JSON.stringify(reading));
   assert(!reading.legacyStepNav&&!reading.nativeInstruction&&!reading.readingCue&&!reading.frequencyNote&&!reading.graphDescription&&!reading.duplicateQuestion&&!reading.focusNote,"duplicate guidance suppressed "+JSON.stringify(reading));
   assert.equal(a.overlays,0,"no full-surface SVG layers may cover graphs");
   assert(a.markers>=4,"highlight marker-only overlay");
   assert(a.plotHealth.every(h=>h.opaque>500&&h.tones>5&&h.nonGray>100),"native graph must contain waveform and axes "+JSON.stringify(a.plotHealth));
   const ctrl=await page.evaluate(()=>{
     const visible=id=>{const el=document.getElementById(id);return !!el&&getComputedStyle(el).display!=="none"&&el.getBoundingClientRect().height>0;};
     return {f:visible("wrap_f"),fs:visible("wrap_fs"),n:visible("wrap_ns"),mode:visible("wrap_mode")};
   });
   assert(ctrl.f===([true,true,false,true][step]),"focused f visibility: "+JSON.stringify(ctrl));
   assert(ctrl.fs===([false,false,true,false][step]),"focused fs visibility: "+JSON.stringify(ctrl));
   assert(!ctrl.mode,"native learning selector hidden during Guided Lab");
   if(step===0){
     await page.locator("#ss6-control-more [data-gl-more]").click();
     assert(await page.locator("#wrap_fs").isVisible(),"secondary sampling frequency expands");
     await page.locator("#ss6-control-more [data-gl-more]").click();
     assert(!(await page.locator("#wrap_fs").isVisible()),"secondary sampling frequency collapses");
   }
   await page.screenshot({path:"qa/ch6-guided-visual/"+conf.name+"-step"+(step+1)+".png",fullPage:false,animations:"disabled"});
   const top=a.plotHealth[0],bottom=a.plotHealth[1],p=step===3?24:21;
   const X=(n,min,max,w)=>77+(n-min)/(max-min)*(w-96);
   const Y=(value,h)=>25+(1.15-value)/2.3*(h-81);
   const n=2,val=Math.cos(2*Math.PI*e.f*n/e.fs);
   const x=step===3?X(n,0,p-1,top.width):X(n/e.fs*1000,0,200,top.width);
   await page.locator("#plot0").scrollIntoViewIfNeeded();
   const topMark=await checkCircle(page,"plot0",x,Y(val,top.height));
   assert(topMark.ok,"top focus must match native axis "+JSON.stringify({step,topMark}));
   if(step<3){
    await page.locator("#plot1").scrollIntoViewIfNeeded();
    const dtMark=await checkCircle(page,"plot1",X(n,0,20,bottom.width),Y(val,bottom.height));
    assert(dtMark.ok,"DT focus must match index axis "+JSON.stringify({step,dtMark}));
   }
   await page.waitForTimeout(250);const h1=(await read(page)).docHeight;await page.waitForTimeout(700);
   const h2=(await read(page)).docHeight;
   const layout=await page.evaluate(()=>{
    const selectors=["#content",".ss6-guided-embedded",".ss6-guided-embedded .controls",".ss6-guided-embedded .body-col",".ss6-guided-embedded .charts",".ss6-guided-embedded .figure","#plot0","#plot1","#ss6-guided-root","#ss6-guided-check",".ss6-standard-predict",".ss6-standard-followup"];
    return Object.fromEntries(selectors.map(q=>[q,[...document.querySelectorAll(q)].map(el=>Math.round(el.getBoundingClientRect().height))]));
   });
   console.log("GUIDED HEIGHT",conf.name,step+1,JSON.stringify({h1,h2,delta:h2-h1,layout}));
   assert(Math.abs(h1-h2)<=5,"page height must stabilize: "+JSON.stringify({h1,h2,delta:h2-h1}));
   testResults.push({step:step+1,mode:e.mode,graph:top,docHeight:h2});
  }
  const theme=page.locator("#ss6-theme-picker");
  if(await theme.count()){
   const choices=await theme.locator("option").evaluateAll(options=>options.map(x=>x.value));
   if(choices.includes("neutral-dark")){
    await theme.selectOption("neutral-dark");await page.waitForTimeout(600);
    const dark=await read(page);
    assert(dark.plotHealth.every(h=>h.nonGray>100&&h.tones>5),"native graphs must remain visible in neutral dark "+JSON.stringify(dark.plotHealth));
    testResults.push({theme:"neutral-dark",graphHealth:dark.plotHealth});
   }
  }
  await page.locator("#ss6-guided-root [data-gl-mode=free]").click();
  await page.waitForTimeout(350);
  const free=await read(page);
  assert.equal(free.notes,0,"free mode removes captions");
  assert.equal(free.overlays,0,"free mode retains no SVG overlays");
  assert.equal(free.markers,0,"free mode removes focus markers");
  assert(await page.locator("#wrap_mode").isVisible(),"native mode selector available in free mode");
  const exploreReading=await page.evaluate(()=>{
   const isVisible=selector=>{const e=document.querySelector(selector);return !!e&&getComputedStyle(e).display!=="none"&&e.getBoundingClientRect().height>0;};
   return {instruction:isVisible(".ss6-compact-instruction"),graphCue:isVisible("#ss6-reading-cue"),nativeQuestion:isVisible(".body-col > .question")};
  });
  assert(exploreReading.graphCue,"native graph reading cue restored in Free Exploration "+JSON.stringify(exploreReading));
  await page.screenshot({path:"qa/ch6-guided-visual/"+conf.name+".png",fullPage:true,animations:"disabled"});
  assert.equal(errors.length,0,"JavaScript errors "+JSON.stringify(errors));
  report.push({device:conf.name,passed:true,results:testResults});
 }catch(e){
  report.push({device:conf.name,passed:false,error:String(e),errors});
  await page.screenshot({path:"qa/ch6-guided-visual/"+conf.name+"-failure.png",fullPage:true}).catch(()=>{});
 }finally{await page.close();}
}
await browser.close();
writeFileSync("qa/ch6-guided-visual/report.json",JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
if(report.some(x=>!x.passed))process.exitCode=1;
