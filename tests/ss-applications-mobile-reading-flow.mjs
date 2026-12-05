/* Audit existing Applications mobile reading flow without adding/changing UI.
 * Uses page geometry, stage order, plot sizes and live screenshots.
 */
import assert from "node:assert/strict";
import {mkdirSync,writeFileSync} from "node:fs";
import {chromium} from "playwright";
const base=process.env.SS_TEST_BASE||"http://127.0.0.1:8765";
const suites=[
 ...["harmonics","chirp","helix","beats","amfm","sampling"].map(lab=>({id:"A-"+lab,path:"applications-lab.html?lab="+lab,control:".ss-al-controls",plot:".ss-al-charts .ss-al-plot",family:"A"})),
 ...["rc","moving-average"].map(lab=>({id:"B-"+lab,path:"applications-system-lab.html?lab="+lab,control:".ss-sys-controls",plot:".ss-sys-plots .ss-sys-plot",family:"B"})),
 {id:"B-compare",path:"applications-system-compare.html",control:".ss-sys-controls",plot:".cmp-plots .cmp-plot",family:"B"},
 ...[
 ["samples","applications-fft-lab.html",".ss-fft-controls",".ss-fft-graphs .ss-fft-graph-card"],
 ["resolution","applications-fft-resolution.html",".ss-fft-r-controls",".ss-fft-r-graphs > *"],
 ["algorithm","applications-dft-fft.html","#panel-same .dft-controls","#panel-same .dft-plot-card"],
 ["dtmf","applications-fft-dtmf.html",".ss-dtmf-controls","#dtmf-spectrum"],
 ["fingerprint","applications-fft-sound-fingerprint.html",".ss-finger-controls","#finger-wave"],
 ["upload","applications-fft-upload.html",".ss-fft-upload-controls","#fft-upload-spectrum"],
 ["image","applications-fft-image.html",".ss-image-controls","#image-input-canvas"],
 ["stft","applications-chirp-stft.html",".ss-stft-controls","#stft-time-plot"]
 ].map(([id,path,control,plot])=>({id:"C-"+id,path,control,plot,family:"C"})),
 {id:"D-audio",path:"applications-audio-filter.html",control:"#experiment",plot:"#observe #specplot",family:"D"},
 {id:"D-radar",path:"applications-chirp-echo.html",control:"#experiment",plot:"#observe #echo-plot",family:"D"}
];
assert.equal(suites.length,19);
const browser=await chromium.launch({headless:true});
mkdirSync("qa/applications-mobile-flow",{recursive:true});
const report=[];
for(const vp of [{width:390,height:844},{width:768,height:900},{width:1280,height:900}]){
 for(const spec of (vp.width===1280?suites.filter(x=>["C-samples","C-resolution"].includes(x.id)):suites)){
  const page=await browser.newPage({viewport:vp});
  const pageErrors=[];
  page.on("pageerror",e=>pageErrors.push(e.message));
  const label=spec.id+"-"+vp.width;
  try{
   const res=await page.goto(base+"/signals-systems/"+spec.path,{waitUntil:"load",timeout:35000});
   assert(res?.ok(),label+" HTTP error");
   await page.waitForTimeout(240);
   // FFT 01 deliberately hides its graph until an independent prediction.
   // Exercise the whole five-step discovery before measuring mobile geometry.
   if(spec.id==="C-samples"){
     const graph=page.locator(".ss-fft-graphs");
     assert.equal(await graph.isVisible(),false,"FFT 01 should start with hidden graphs");
     assert.equal(await page.locator("#ss-fft-path-top").count(),0,"legacy study path must not mount");
     assert.equal(await page.locator(".fft01-journey").count(),1,"only one FFT discovery flow");
     const answer=page.locator("#fft01-answer");
     const reset=page.locator("#fft-reset");
     assert.equal(await reset.isVisible(),true,"FFT 01 restore defaults must be visible");
     assert.match(await reset.innerText(),/Restore default settings|기본값 복원/);
     // First-step restoration must not reveal the spectrum before prediction.
     if(!(await page.locator("#fft-known").isChecked()))await page.locator(".ss-fft-check").click();
     assert.equal(await page.locator("#fft-known").isChecked(),true,"Known sampling checkbox must respond to label click");
     await page.locator("#fft-fs").fill("1234");
     await reset.click();
     assert.equal(await graph.isVisible(),false,"initial restore cannot reveal hidden FFT");
     assert.equal(await page.locator("#fft-known").isChecked(),false,"step 1 fs must be unknown");
     assert.equal(await page.locator("#fft-fs").inputValue(),"8000","numeric default fs stored for later");
     const restoreStage=async(expectedStep,preset,fs)=>{
       // Edit signal, sampling information, and an already verified answer,
       // then confirm stage-specific restoration invalidates the old evidence.
       await page.locator("#fft-samples").fill(Array.from({length:16},()=>0).join(", "));
       if(!(await page.locator("#fft-known").isChecked()))await page.locator(".ss-fft-check").click();
       assert.equal(await page.locator("#fft-known").isChecked(),true,"Sampling checkbox must respond to label click");
       await page.locator("#fft-fs").fill("1234");
       await reset.click();
       assert.match(await page.locator(".fft01-heading h2").innerText(),new RegExp(expectedStep),"reset must retain learning stage");
       assert.equal(await page.locator("#fft-preset").inputValue(),preset,"restore must select step's dataset");
       assert.equal(await page.locator("#fft-known").isChecked(),fs!==null,"restore must select proper known fs");
       if(fs!==null)assert.equal(await page.locator("#fft-fs").inputValue(),String(fs));
       assert.equal(await page.locator("#fft01-answer").inputValue(),"","stale answer must clear");
       assert.equal(await page.locator(".fft01-next").isVisible(),false,"previously verified completion must clear");
       assert.match(await page.locator("#fft01-feedback").innerText(),/Default settings restored|기본 설정을 복원/);
       assert.equal(await graph.isVisible(),true,"FFT stays visible after prediction");
       await page.locator(".fft01-experiment").click();
     };
     await answer.selectOption("1");
     await page.locator(".fft01-verify").click();
     assert.match(await page.locator("#fft01-feedback").innerText(),/Correct|정답/);
     await page.locator(".fft01-next").click();
     assert.equal(await graph.isVisible(),true,"prediction should unlock the FFT graph");
     // Step 2: dominant bin k=3, 16 samples, unknown fs.
     await restoreStage("02", "one", null);
     await answer.fill("3");await page.locator(".fft01-verify").click();
     assert.equal(await page.locator(".fft01-next").isVisible(),true,"bin discovery validated");
     await page.locator(".fft01-next").click();
     // Step 3: fs=8000, k=3 -> 1500 Hz.
     await restoreStage("03", "one", 8000);
     await answer.fill("1500");await page.locator(".fft01-verify").click();
     assert.equal(await page.locator(".fft01-next").isVisible(),true,"Hz conversion validated");
     await page.locator(".fft01-next").click();
     // Step 4: same samples and fs=16000 -> 3000 Hz.
     await restoreStage("04", "one", 16000);
     await answer.fill("3000");await page.locator(".fft01-verify").click();
     assert.equal(await page.locator(".fft01-next").isVisible(),true,"transfer validated");
     await page.locator(".fft01-next").click();
     // Step 5: two-tone sample data with unknown fs yields k=3,7.
     await restoreStage("05", "two", null);
     await answer.fill("3,7");await page.locator(".fft01-verify").click();
     assert.equal(await page.locator(".fft01-next").isVisible(),true,"independent challenge validated");
     await page.locator(".fft01-next").click();
     assert.match(await page.locator("#fft01-feedback").innerText(),/Completed|완료/);
     assert.equal(await page.locator(".ss-fft-practice").isVisible(),false,"duplicate practice hidden");
     assert.equal(await page.locator(".ss-fft-checkpoint").isVisible(),false,"duplicate checkpoint hidden");
   }
   // FFT 02 must hide its answer until prediction and complete three discoveries.
   if(spec.id==="C-resolution"){
     assert.equal(await page.locator(".ss-fft-r-results").isVisible(),false,"FFT 02 must hide plots before prediction");
     assert.equal(await page.locator("#ss-fft-path-top").count(),0,"FFT 02 duplicate guided path");
     assert.equal(await page.locator(".fft02-journey").count(),1,"FFT 02 unique guided path");
     for(let i=0;i<3;i++){
       const predict=page.locator(".fft02-choice");
       await predict.selectOption("0");
       await page.getByRole("button",{name:/Submit prediction|예측 제출/}).click();
       assert.equal(await page.locator(".ss-fft-r-results").isVisible(),true,"FFT 02 must reveal plots after prediction");
       // Student QA: edit settings, restore this stage's defaults, and keep
       // the current discovery available without exposing old comparisons.
       const defaults=[
         {name:"resolution",N:"64",separation:"3.5",fs:"256",window:"rect",padding:"1",offset:"0.35"},
         {name:"leakage",N:"64",separation:"4",fs:"256",window:"rect",padding:"1",offset:"0"},
         {name:"padding",N:"64",separation:"4",fs:"256",window:"rect",padding:"1",offset:"0.35"}
       ][i];
       const reset=page.locator("#fft02-reset-settings");
       assert.equal(await reset.isVisible(),true,"restore defaults must be visible in controls");
       await page.locator("#fft-r-fs").selectOption("512");
       await page.locator("#fft-r-n").selectOption("128");
       if(i===0)await page.locator("#fft-r-separation").evaluate(el=>{el.value="9";el.dispatchEvent(new Event("input",{bubbles:true}))});
       if(i===1)await page.locator("#fft-r-window").selectOption("hann");
       if(i===2)await page.locator("#fft-r-padding").selectOption("4");
       await reset.click();
       const restored=await page.evaluate(()=>({
         experiment:document.querySelector("#fft-r-experiment").value,
         N:document.querySelector("#fft-r-n").value,fs:document.querySelector("#fft-r-fs").value,
         separation:document.querySelector("#fft-r-separation").value,
         offset:document.querySelector("#fft-r-offset").value,
         window:document.querySelector("#fft-r-window").value,
         padding:document.querySelector("#fft-r-padding").value,
         count:document.querySelectorAll("#fft02-comparison .fft02-compare-card").length,
         phase:document.querySelector(".fft02-journey h2")?.textContent
       }));
       for(const key of ["N","fs","separation","offset","window","padding"])assert.equal(restored[key],defaults[key],
         "default restore "+key+" in discovery "+(i+1));
       assert.equal(restored.experiment,defaults.name,"current discovery must remain selected");
       assert.equal(restored.count,1,"reset should show baseline only, not stale comparison panels");
       assert.match(await page.locator("#fft02-feedback").innerText(),/Default settings restored|기본 설정을 복원/);
       // Guided learning should stay close to the controls and the evidence.
       const flow=await page.evaluate(()=>{
         const r=id=>document.querySelector(id)?.getBoundingClientRect();
         const guide=r(".fft02-journey"),ctl=r(".ss-fft-r-controls"),cmp=r("#fft02-comparison");
         return {guide:guide&&{top:guide.top,bottom:guide.bottom},ctl:ctl&&{top:ctl.top,bottom:ctl.bottom},cmp:cmp&&{top:cmp.top,bottom:cmp.bottom},
          visible:[...document.querySelectorAll(".ss-fft-r-controls label")].filter(e=>getComputedStyle(e).display!=="none").map(e=>e.querySelector("input,select")?.id)};
       });
       assert(flow.guide.bottom<=flow.ctl.top+12,"guide must precede experiment controls: "+JSON.stringify(flow));
       if(vp.width<=768)assert(flow.ctl.bottom<=flow.cmp.top+12,"controls must precede comparison on mobile: "+JSON.stringify(flow));
       const expectedControls=i===0?["fft-r-fs","fft-r-n","fft-r-separation"]:i===1?
          ["fft-r-fs","fft-r-n","fft-r-offset","fft-r-window"]:
          ["fft-r-fs","fft-r-n","fft-r-offset","fft-r-padding"];
       assert.deepEqual(flow.visible,expectedControls,"only relevant experiment settings should be shown");

       assert.ok((await page.locator("#fft-r-spectrum").locator("path").count())>0,"FFT spectrum has plotted data");
       if(i===0){
         const before=page.locator("#fft02-comparison .fft02-compare-card");
         assert.equal(await before.count(),1,"one baseline chart before comparing");
         const n=await page.locator("#fft-r-separation").inputValue();
         assert.equal(Number(n),3.5,"close-tone separation must be 3.5 Hz");
         assert.equal(await page.locator("#fft02-comparison").isVisible(),true,"comparison should appear after predicting");
       }
       await page.getByRole("button",{name:/Increase observed N|관측 표본 N|Move the tone off-bin|정현파를 Bin|Add 4×|4배 Zero-padding/}).click();
       if(i===0){
         const charts=page.locator("#fft02-comparison .fft02-compare-card");
         assert.equal(await charts.count(),2,"both comparison charts visible after extending N");
         const measured=await page.evaluate(()=>{
           const svgs=[...document.querySelectorAll("#fft02-comparison .fft02-compare-card svg")];
           const bars=svgs.map(el=>[...el.querySelectorAll(".fft02-stem")].map(node=>({
             x:+node.getAttribute("x1"),height:+node.getAttribute("y1")-(+node.getAttribute("y2"))
           })));
           const boxes=svgs.map(el=>el.getBoundingClientRect());
           return {viewboxes:svgs.map(el=>el.getAttribute("viewBox")),bars,boxes:boxes.map(b=>({top:b.top,left:b.left,width:b.width}))};
         });
         assert.deepEqual(measured.viewboxes,["0 0 460 240","0 0 460 240"],"identical axes/viewBox");
         assert(measured.bars[0].length>0&&measured.bars[1].length>0,"both computed FFT spectra must render");
         if(vp.width===390)assert(measured.boxes[1].top>measured.boxes[0].top+50,"phone comparison must stack");
         if(vp.width===1280)assert(Math.abs(measured.boxes[1].top-measured.boxes[0].top)<8,"desktop comparison must be side-by-side");
         const bins=await page.evaluate(()=>{
           const core=window.SSFFTResolution;
           const short=core.analyze({fs:256,N:64,experiment:"resolution",separation:3.5,window:"rect",padding:1});
           const longer=core.analyze({fs:256,N:128,experiment:"resolution",separation:3.5,window:"rect",padding:1});
           const get=(a,hz)=>a.bins.find(b=>Math.abs(b.hz-hz)<1e-9).amplitude;
           return {short48:get(short,48),short52:get(short,52),long48:get(longer,48),long50:get(longer,50),long52:get(longer,52)};
         });
         assert(bins.long50<bins.long48*.5&&bins.long50<bins.long52*.5,
           "long observation should reveal a trough between peaks: "+JSON.stringify(bins));
         assert(bins.short48>bins.short52*.7,"short observation should show adjacent bins without clear intervening valley");
       }

       if(i===1){
         const charts=page.locator("#fft02-comparison .fft02-compare-card");
         assert.equal(await charts.count(),2,"on-bin and off-bin Rectangular plots shown");
         const data=await page.evaluate(()=>{
           const a=window.SSFFTResolution;
           const base=a.analyze({experiment:"leakage",fs:256,N:64,offset:0,window:"rect"});
           const off=a.analyze({experiment:"leakage",fs:256,N:64,offset:.35,window:"rect"});
           return {base:base.f1,off:off.f1,offNeighbor:off.bins.find(x=>x.hz===44).amplitude,
             baseNeighbor:base.bins.find(x=>x.hz===44).amplitude};
         });
         assert.equal(data.base,40,"on-bin baseline tone");
         assert.equal(data.off,41.4,"off-bin experiment tone");
         assert(data.offNeighbor>data.baseNeighbor+.05,"off-bin spectral leakage must spread energy");
         await page.getByRole("button",{name:/Apply Hann|Hann 창 적용/}).click();
         assert.equal(await charts.count(),3,"Hann comparison must appear beside Rectangular result");
         const modes=await charts.evaluateAll(nodes=>nodes.map(n=>n.dataset.window));
         assert.deepEqual(modes,["rect","rect","hann"],"Hann experiment must retain same off-bin source");
         const done=await page.evaluate(()=>[...document.querySelectorAll("#fft02-comparison svg")].map(el=>el.getAttribute("viewBox")));
         assert.deepEqual(done,["0 0 460 240","0 0 460 240","0 0 460 240"],"equal axes for leakage/Hann panels");
       }
       if(i===2){
         const charts=page.locator("#fft02-comparison .fft02-compare-card");
         assert.equal(await charts.count(),2,"padding must expose two spectra");
         const data=await page.evaluate(()=>{
           const a=window.SSFFTResolution;
           const b=a.analyze({experiment:"padding",fs:256,N:64,offset:.35,padding:1});
           const c=a.analyze({experiment:"padding",fs:256,N:64,offset:.35,padding:4});
           const plots=[...document.querySelectorAll("#fft02-comparison svg")];
           return {sameSamples:b.raw.every((v,j)=>v===c.raw[j]),T1:b.duration,T2:c.duration,
             N1:b.N,N2:c.N,M1:b.M,M2:c.M,grid1:b.grid,grid2:c.grid,df1:b.df,df2:c.df,
             plottedBins:plots.map(el=>el.querySelectorAll(".fft02-stem").length),
             axes:plots.map(el=>el.getAttribute("viewBox"))};
         });
         assert.equal(data.sameSamples,true,"zero padding must not change measured data");
         assert.equal(data.N1,data.N2);assert.equal(data.T1,data.T2);
         assert.deepEqual([data.M1,data.M2,data.grid1,data.grid2,data.df1,data.df2],[64,256,4,1,4,4]);
         assert(data.plottedBins[1]>data.plottedBins[0],"4x padding must display more evaluated bins");
         assert.deepEqual(data.axes,["0 0 460 240","0 0 460 240"]);
       }
       await page.getByRole("button",{name:/I observed both|두 결과를 관찰/}).click();       const review=page.getByRole("button",{name:/Review the Before|결과 다시 보기/});

       assert.equal(await review.count(),1,"evidence review control must appear near the explanation");
       assert.equal(await page.locator("#fft02-comparison .fft02-return").count(),1,"return to explanation link must appear alongside evidence");
       await page.locator(".fft02-choice").selectOption("0");
       await page.getByRole("button",{name:/Check my explanation|내 설명 확인/}).click();
       assert.match(await page.locator("#fft02-feedback").innerText(),/At N=64|Longer observation|Off-bin|Zero-padding|N=64에서는|긴 관측|유한 관측/);
       await page.getByRole("button",{name:/Continue to next discovery|다음 발견|Finish FFT 02|FFT 02 완료/}).click();
       if(i<2)assert.equal(await page.locator(".ss-fft-r-results").isVisible(),false,"next discovery hides prior plots");
     }
     assert.ok(await page.getByRole("link",{name:/FFT 03|DFT vs FFT/}).count(),"FFT 03 onward link");
     assert.equal(await page.locator(".ss-fft-r-challenge").isVisible(),false,"old challenge hidden");
     assert.equal(await page.locator(".ss-fft-r-quiz").isVisible(),false,"old quiz hidden");
   }
   // DTMF deliberately hides the FFT until the student clicks Analyze FFT.
   if(spec.id==="C-dtmf"){
     await page.locator("#dtmf-fft").click();
     await page.locator("#dtmf-spectrum").waitFor({state:"visible",timeout:10000});
   }
   // Inspect only existing elements; tolerate plots that are populated after user runs an experiment.
   const data=await page.evaluate(({control,plot})=>{
    const firstVisible=selector=>[...document.querySelectorAll(selector)].find(x=>x.getClientRects().length&&!x.hidden);
    const c=firstVisible(control),p=firstVisible(plot);
    const rect=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
    const chart=p?.matches("canvas,svg")?p:p?.querySelector("canvas,svg");
    const plotbox=rect(p),ctl=rect(c),ch=rect(chart);
    const textNodes=[...p?.querySelectorAll("h2,h3,figcaption,p,.ss-al-plot-note")||[]].filter(x=>x.getClientRects().length).map(x=>({tag:x.tagName,len:x.textContent.trim().length,rect:rect(x)})).slice(0,8);
    return {foundControl:!!c,foundPlot:!!p,control:ctl,plot:plotbox,chart:ch,description:textNodes,
      overflowElements:document.documentElement.scrollWidth>innerWidth+4?
       [...document.querySelectorAll("body *")].filter(e=>{
        const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=="hidden"&&(r.right>innerWidth+4||r.left< -4)
       }).slice(0,12).map(e=>({tag:e.tagName,cls:String(e.className).slice(0,80),id:e.id,left:Math.round(e.getBoundingClientRect().left),right:Math.round(e.getBoundingClientRect().right)})):[],
      viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,
      documentHeight:document.documentElement.scrollHeight,
      fixedStack:ctl&&plotbox?plotbox.top-ctl.bottom:null};
   },spec);
   if(!data.foundControl||!data.foundPlot)throw Error("Missing control/plot "+JSON.stringify(data));
   assert(data.scrollWidth<=data.viewport+4,"horizontal overflow "+JSON.stringify(data));
   assert(data.control.width>260&&data.plot.width>255,"collapsed panel width "+JSON.stringify(data));
   assert(data.plot.left>=-2&&data.plot.right<=vp.width+3,"plot off-screen "+JSON.stringify(data));
   assert(data.chart&&data.chart.width>235,"small/collapsed plot graphic "+JSON.stringify(data));
   if(vp.width===390&&spec.family==="A"&&spec.id!=="A-sampling"){
     const order=await page.evaluate(()=>{
       const g=document.querySelector(".ss-al-charts").getBoundingClientRect();
       const m=document.querySelector(".ss-al-metrics").getBoundingClientRect();
       return {graphBottom:g.bottom,metricTop:m.top};
     });
     assert(order.graphBottom<=order.metricTop+5,"secondary metrics should follow the phone graph: "+JSON.stringify(order));
   }
   if(vp.width===390){
    assert(data.control.bottom<=data.plot.top+5,"plot appears before controls in mobile reading order "+JSON.stringify(data));
    assert(data.description.every(x=>x.rect.right<=vp.width+5),"plot description clips horizontally "+JSON.stringify(data));
   }
   if(pageErrors.length)throw Error("Uncaught errors "+pageErrors.join(" | "));
   // Preserve selected representative screenshots, not all 38 full pages.
   if(vp.width===390&&["A-sampling","B-moving-average","B-compare","C-samples","C-dtmf","C-image","D-audio","D-radar"].includes(spec.id))
    await page.screenshot({path:"qa/applications-mobile-flow/"+spec.id+".png",fullPage:true,animations:"disabled"});
   report.push({label,ok:true,...data});
   console.log("PASS",label,JSON.stringify({controlWidth:data.control.width,plotWidth:data.plot.width,verticalGap:Math.round(data.fixedStack),chartWidth:Math.round(data.chart.width)}));
  }catch(e){report.push({label,ok:false,error:String(e)});console.error("FAIL",label,String(e))}
  finally{await page.close()}
 }
}
await browser.close();
writeFileSync("qa/applications-mobile-flow/report.json",JSON.stringify(report,null,2));
console.log("Applications reading-flow audit",report.filter(x=>x.ok).length+"/"+report.length);
if(report.some(x=>!x.ok))process.exitCode=1;
