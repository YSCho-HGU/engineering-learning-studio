/* 2D image FFT student journeys — Chromium, responsive and numerical checks.
 * Run from repo root after serving: node tests/image-fft-browser.mjs
 */
import {chromium} from "@playwright/test";
import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
const base=process.env.SS_TEST_BASE||"http://127.0.0.1:8765";
const output="tests/screenshots/image-fft";
await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true}),issues=[];
const check=(v,msg)=>assert.ok(v,msg);
const near=(x,y,eps=1e-8)=>Math.abs(x-y)<eps;
async function range(page,id,value){
 await page.locator(id).evaluate((el,v)=>{el.value=String(v);el.dispatchEvent(new Event("input",{bubbles:true}));},value);
 await page.waitForTimeout(150);
}
try{
 for(const width of [1440,390]){
  const page=await browser.newPage({viewport:{width,height:880},reducedMotion:"reduce"});
  const errors=[];page.on("pageerror",error=>errors.push(error.message));
  try{
   await page.goto(base+"/signals-systems/applications.html#part-c",{waitUntil:"domcontentloaded"});
   await page.locator("#topics-c a.ss-app-lesson-row").first().waitFor();
   check(await page.locator("#topics-c .ss-app-lesson-group[data-fft-phase=discovery] a.ss-app-lesson-row").count()===4,"Expected discovery lessons 04–07");
   const rows=page.locator("#topics-c .ss-app-lesson-group[data-fft-phase=discovery] a.ss-app-lesson-row");
   check((await rows.nth(2).getAttribute("href"))==="./applications-fft-upload.html","Lesson 06 moved");
   check((await rows.nth(3).getAttribute("href"))==="./applications-fft-image.html","Lesson 07 must follow 06");
   if(width===1440){
    const result=await rows.nth(2).evaluate(el=>{
     const next=el.nextElementSibling,a=el.getBoundingClientRect(),b=next.getBoundingClientRect();
     return {rightOf:b.x>a.x,sharedRow:Math.abs(b.y-a.y)<12};
    });
    check(result.rightOf&&result.sharedRow,"Lesson 07 must be directly right of 06 in desktop grid: "+JSON.stringify(result));
   }
   await page.goto(base+"/signals-systems/applications-fft-image.html",{waitUntil:"domcontentloaded"});
   await page.waitForFunction(()=>window.SSImageFFTApp?.result?.output?.pixels?.length===65536,null,{timeout:20000});
   check(await page.locator("#ss-fft-path").isVisible(),"Missing common FFT module selector");
   check(await page.locator(".ss-fft-path-header, .ss-fft-path-observation, .ss-fft-path-note, .ss-fft-path-predict").count()===0,"FFT07 must have only its native prediction and reflection flow");
   check(await page.locator(".ss-image-preflight").count()===1,"FFT07 should present one independent prediction task");
   check((await page.locator("#ss-fft-path [aria-current=page] .ss-fft-path-number").textContent())==="07","Module picker not on 07");
   check(await page.locator("header.ss-common-header").isVisible(),"Standard header missing");
   const settings=page.locator("#image-settings");
   check(await settings.count()===1,"Optional settings disclosure missing");
   if(width===390){
    check(!(await settings.evaluate(el=>el.open)),"Mobile settings must start collapsed");
    check(await page.locator("#image-settings-summary").isVisible(),"Settings disclosure must be accessible");
    const geometry=await page.evaluate(()=>{
     const side=document.querySelector(".ss-image-controls").getBoundingClientRect();
     const prediction=document.querySelector(".ss-image-preflight").getBoundingClientRect();
     return {sidebarHeight:side.height,predictionTop:prediction.top,viewport:innerWidth};
    });
    check(geometry.sidebarHeight<110,"Mobile optional settings still occupy too much vertical space: "+JSON.stringify(geometry));
    check(await page.locator("#image-mobile-start").isVisible(),"Mobile direct prediction link must be visible");
    await page.locator("#image-mobile-start").click();
    await page.waitForFunction(()=>{const r=document.querySelector("#image-start").getBoundingClientRect();return r.top>=40&&r.top<innerHeight*.5;});
    check(await page.locator("#image-mobile-start").getAttribute("href")==="#image-start","Mobile start must lead directly to the prediction gate");
    await page.screenshot({path:output+"/00-mobile-compact-"+width+".png",fullPage:true,animations:"disabled"});
    await page.locator("#image-settings-summary").click();
    check(await settings.evaluate(el=>el.open),"Mobile additional controls did not open");
   }else{
    check(await settings.evaluate(el=>el.open),"Desktop full settings must remain open");
   }
   const canvases=["image-input-canvas","image-spectrum-canvas","image-mask-canvas","image-output-canvas"];
   for(const id of canvases){
    const c=page.locator("#"+id);
    check(await c.count()===1,"Missing canvas "+id);
    check((await c.boundingBox())?.width>150,"Canvas too narrow "+id);
    check((await c.boundingBox())?.height>150,"Canvas too short "+id);
    check(await c.isVisible()===(id==="image-input-canvas"),"Prediction gate visibility mismatch for "+id);
   }
   const initial=await page.evaluate(()=>window.SSImageFFTApp.result);
   check(initial.peak.u===0&&Math.abs(initial.peak.v)===8,"Horizontal stripes FFT peaks incorrect");
   const capture=(name)=>page.screenshot({path:output+"/"+name+"-"+width+".png",fullPage:true,animations:"disabled"});
   check((await page.locator(".ss-image-results").getAttribute("data-awaiting-prediction"))==="true","FFT evidence must be hidden before prediction");
   check(await page.locator("#image-begin").isDisabled(),"Prediction should precede experiment");
   await page.locator("#image-prediction").selectOption("a");
   await page.locator("#image-begin").click();
   check((await page.locator(".ss-image-results").getAttribute("data-awaiting-prediction"))==="false","Experiment should reveal FFT evidence");
   for(const id of canvases)check(await page.locator("#"+id).isVisible(),"Reveal did not show "+id);
   check(await page.locator("#image-orientation-guide").isVisible(),"Direction controls should appear after reveal");
   await page.locator('[data-image-cycles="4"]').click();
   check(await page.locator("#image-cycles").inputValue()==="4","Inline cycle and original control out of sync");
   await capture("01-stripes");
   await page.locator('[data-image-cycles="20"]').click();
   await page.waitForFunction(()=>Math.abs(window.SSImageFFTApp.result?.peak?.v)===20);
   await page.locator('[data-image-angle="90"]').click();
   check(await page.locator("#image-angle").inputValue()==="90","Inline angle and original control out of sync");
   await page.waitForFunction(()=>Math.abs(window.SSImageFFTApp.result?.peak?.u)===20);
   check(Math.abs((await page.evaluate(()=>window.SSImageFFTApp.result.peak)).v)<1,"Rotated vertical stripes peak not horizontal");
   check((await page.locator("#image-orientation-measured").innerText()).includes("peak"),"Measured peak caption missing");
   await page.locator("#image-check").click();
   check((await page.locator("#image-feedback").getAttribute("data-result"))==="correct","Stage 1 reasoning");
   check(await page.locator("#image-next").isEnabled(),"Stage 1 completion not unlocked");
   await page.locator('[data-stage="2"]').click();
   await page.waitForFunction(()=>window.SSImageFFTApp.state.kind==="checker"&&window.SSImageFFTApp.result);
   await page.locator("#image-prediction").selectOption("a");
   await page.locator("#image-begin").click();
   check(await page.locator("#image-comparison-guide").isVisible(),"Stage 2 quick comparison controls missing");
   check((await page.locator("#image-controls-help").textContent()).includes("Compare patterns"),"Stage 2 sidebar repeats Stage 1 instructions");
   await page.locator('[data-image-pattern="stripes"]').click();
   check(await page.locator("#image-preset").inputValue()==="stripes","Stage 2 quick pattern button failed");
   await page.locator('[data-image-pattern="checker"]').click();
   check(await page.locator("#image-preset").inputValue()==="checker","Stage 2 second pattern button failed");
   await range(page,"#image-cycles",12);
   await page.locator("#image-check").click();
   check((await page.locator("#image-feedback").getAttribute("data-result"))==="correct","Stage 2 checkerboard reasoning");
   await capture("02-checkerboard");
   await page.locator('[data-stage="3"]').click();
   await page.waitForFunction(()=>window.SSImageFFTApp.result?.input?.kind==="scene" && Number.isFinite(window.SSImageFFTApp.result?.output?.maxDifference) && document.querySelectorAll("#image-kernel-pixels .ss-image-kernel-cell").length===9);
   check(await page.locator("#image-filter").inputValue()==="kernel","Stage 3 must begin with an actual spatial kernel");
   const inspector=page.locator("#image-kernel-panel");
   check(await inspector.isVisible(),"3x3 kernel selector should be displayed");
   await page.locator("#image-prediction").selectOption("a");
   await page.locator("#image-begin").click();
   check(await page.locator("#image-filter-guide").isVisible(),"Stage 3 local kernel controls missing");
   check(await page.locator(".ss-image-kernel-learning-map span").count()===3,"Stage 3 must expose three learning phases");
   check(await page.locator("#image-kernel-phase-one").isVisible(),"Spatial kernel phase missing");
   await page.locator('[data-image-kernel="gaussian"]').click();
   check(await page.locator("#image-kernel-choice").inputValue()==="gaussian","Local kernel control did not sync");
   await page.locator('[data-image-kernel="box"]').click();
   check(await page.locator("#image-kernel-bridge").isVisible(),"Spatial/FFT comparison bridge missing");
   check(await page.evaluate(()=>document.querySelector("#image-prediction").compareDocumentPosition(document.querySelector("#image-input-canvas"))&Node.DOCUMENT_POSITION_FOLLOWING),"Prediction must appear before input image");
   check(await page.locator("#image-scan-source").isVisible(),"Animated source preview missing");
   check(await page.locator("#image-scan-fft").isVisible(),"FFT reconstruction preview missing");
   check(await page.locator("#image-spatial-progress .ss-image-bridge-cell").count()===25,"Spatial 5x5 output grid missing");
   check(await page.locator("#image-fft-progress .ss-image-bridge-cell").count()===25,"FFT 5x5 output grid missing");
   const preview=page.locator("#image-scan-source");
   await preview.scrollIntoViewIfNeeded();
   const bounds=await preview.boundingBox();
   await page.mouse.click(bounds.x+bounds.width*.45,bounds.y+bounds.height*.35);
   const previewPoint=await page.evaluate(()=>({x:window.SSImageFFTApp.state.probeX,y:window.SSImageFFTApp.state.probeY}));
   check(Math.abs(previewPoint.x-256*.45)<2&&Math.abs(previewPoint.y-256*.35)<2,"Preview click does not select kernel center");
   check((await page.locator("#image-scan-counter").textContent())==="0 / 25","Selecting preview must restart the scan");
   check(await page.locator("#image-spatial-progress .ss-image-bridge-revealed").count()===0,"Spatial scan must begin empty");
   check(await page.locator("#image-kernel-pixels .ss-image-kernel-cell").count()===9,"Nine input pixels missing");
   check(await page.locator("#image-kernel-weights .ss-image-kernel-cell").count()===9,"Nine kernel weights missing");
   let kernel=await page.evaluate(()=>window.SSImageFFTApp.result);
   check(kernel.output.maxDifference<1e-9,"Box spatial and FFT2 filtering disagree");
   const boxImage=await page.locator("#image-output-canvas").evaluate(c=>c.toDataURL());
   await page.locator("#image-kernel-choice").selectOption("gaussian");
   await page.waitForFunction(previous=>{
      const api=window.SSImageFFTApp,canvas=document.querySelector("#image-output-canvas");
      return api?.state.kernel==="gaussian"&&api.result?.output?.maxDifference<1e-9
        &&canvas?.toDataURL()!==previous;
    },boxImage);
   const gaussianImage=await page.locator("#image-output-canvas").evaluate(c=>c.toDataURL());
   check(gaussianImage!==boxImage,"Box and Gaussian kernel results must differ");
   await page.locator("#image-kernel-choice").selectOption("sharpen");
   await page.waitForFunction(previous=>{
      const api=window.SSImageFFTApp,canvas=document.querySelector("#image-output-canvas");
      return api?.state.kernel==="sharpen"&&api.result?.output?.maxDifference<1e-9
        &&canvas?.toDataURL()!==previous;
    },gaussianImage);
   const sharpImage=await page.locator("#image-output-canvas").evaluate(c=>c.toDataURL());
   check(sharpImage!==gaussianImage,"Sharpening should differ from Gaussian blur");
   await page.locator("#image-input-canvas").scrollIntoViewIfNeeded();
   const clickBox=await page.locator("#image-input-canvas").boundingBox();
   await page.mouse.click(clickBox.x+clickBox.width*.37,clickBox.y+clickBox.height*.4);
   await page.waitForTimeout(120);
   check((await page.locator("#image-kernel-evidence").textContent()).length>10,"Pixel scan instruction missing");
   const probe=await page.evaluate(()=>{
    const api=window.SSImageFFTApp,core=window.SSImageFFTCore;
    return core.kernelProbe(api.result.input.pixels,api.state.N,api.state.kernel,api.state.probeX,api.state.probeY);
   });
   const fftPixel=await page.evaluate(()=>{
    const api=window.SSImageFFTApp;
    return api.result.output.pixels[api.state.probeY*api.state.N+api.state.probeX];
   });
   check(Math.abs(probe.sum-fftPixel)<1e-9,"Selected pixel weighted sum not equal to FFT pixel output");
   // Show the broad frequency-domain low/high-pass alternative as a distinct operation,
   // rather than incorrectly treating the Gaussian mask as identical to a 3x3 kernel.
   await page.locator("#image-filter").selectOption("low");
   await page.waitForTimeout(140);
   const lowData=await page.locator("#image-output-canvas").evaluate(c=>c.toDataURL());
   await page.locator("#image-filter").selectOption("high");
   await page.waitForTimeout(140);
   const highData=await page.locator("#image-output-canvas").evaluate(c=>c.toDataURL());
   check(highData!==lowData,"Low/high-pass output images identical");
   await page.locator("#image-filter").selectOption("kernel");
   await page.waitForTimeout(100);
   await page.locator("#image-check").click();
   check((await page.locator("#image-feedback").getAttribute("data-result"))==="retry","Stage 3 must require evidence from the scan");
   await page.locator("#image-scan-next").click();
   check((await page.locator("#image-kernel-evidence").textContent()).includes("FFT2"),"Pixel sum and FFT evidence not connected");
   await page.locator("#image-scan-next").click();
   await page.locator("#image-scan-next").click();
   check((await page.locator("#image-scan-counter").textContent())==="3 / 25","Step animation does not advance");
   check(await page.locator("#image-spatial-progress .ss-image-bridge-revealed").count()===3,"Three spatial outputs not revealed");
   check(await page.locator("#image-fft-progress .ss-image-bridge-known").count()===25,"All FFT results must be ready");
   const pair=await page.evaluate(()=>{
    const app=window.SSImageFFTApp,idx=app.state.probeY*app.state.N+app.state.probeX;
    return [app.result.output.spatialPixels[idx],app.result.output.pixels[idx]];
   });
   check(Math.abs(pair[0]-pair[1])<1e-9,"Spatial and FFT current pixel mismatch");
   await page.locator("#image-check").click();
   check((await page.locator("#image-feedback").getAttribute("data-result"))==="retry","Must explore row/column FFT process before conclusion");
   check(await page.locator("#image-fft-deep-dive").isVisible(),"FFT2 deep dive disclosure missing");
   check((await page.locator("#image-fft-deep-title").textContent()).includes("02"),"FFT step must be labeled phase two");
   await page.locator("#image-fft-deep-dive summary").click();
   check(await page.locator("#image-fft-pipeline").isVisible(),"Step-by-step FFT2 process missing");
   check(await page.locator("#image-fft-left").isVisible()&&await page.locator("#image-fft-right").isVisible(),"Actual FFT intermediate canvases missing");
   check(await page.evaluate(()=>window.SSImageFFTPipeline?.details.fullError<1e-8),"Row→column spectrum disagrees with FFT2");
   await range(page,"#image-fft-row",64);
   check((await page.locator("#image-fft-pipeline-evidence").textContent()).includes("y=64"),"Row FFT selection has no numeric feedback");
   const rowVisualization=await page.locator("#image-fft-right").evaluate(c=>c.toDataURL());
   await page.locator("#image-fft-next").click();
   check(await page.locator("#image-fft-column").isVisible(),"Frequency column selector missing");
   const columnVisualization=await page.locator("#image-fft-right").evaluate(c=>c.toDataURL());
   check(columnVisualization!==rowVisualization,"Row-only FFT and full 2D FFT look identical");
   await range(page,"#image-fft-column",12);
   check((await page.locator("#image-fft-pipeline-evidence").textContent()).includes("u=12"),"Column FFT selection has no numeric feedback");
   await page.locator("#image-fft-next").click();
   check((await page.locator("#image-fft-right-title").textContent()).includes("H"),"Complex filter multiplication is not explained");
   const spectralCheck=await page.evaluate(()=>{
     const a=window.SSImageFFTApp.result,b=window.SSImageFFTPipeline;
     const core=window.SSImageFFTCore,sh=core.separableStages(a.input.pixels,a.N);
     const k=9,ar=sh.full.real[k],ai=sh.full.imag[k],hr=a.output.kernelSpectrum.real[k],hi=a.output.kernelSpectrum.imag[k];
     return Math.hypot(a.output.real[k]-(ar*hr-ai*hi),a.output.imag[k]-(ar*hi+ai*hr));
   });
   check(spectralCheck<1e-8,"Displayed FFT multiplication is not the actual complex product");
   await page.locator("#image-fft-next").click();
   check((await page.locator("#image-fft-right-title").textContent()).includes("IFFT2"),"Inverse image recovery is missing");
   check(await page.evaluate(()=>window.SSImageFFTPipeline.completed),"Four-step FFT discovery was not recorded");
   await page.locator("#image-check").click();
   check((await page.locator("#image-feedback").getAttribute("data-result"))==="correct","Stage 3 convolution theorem explanation");
   await page.locator("#image-scan-speed").selectOption("230");
   await page.locator("#image-scan-play").click();
   await page.waitForFunction(()=>Number(document.querySelector("#image-scan-counter").textContent.split(" / ")[0])>=4,null,{timeout:5000});
   check((await page.locator("#image-scan-play").getAttribute("aria-pressed"))==="true","Kernel scan failed to start");
   await page.locator("#image-scan-play").click();
   check((await page.locator("#image-scan-play").getAttribute("aria-pressed"))==="false","Kernel scan failed to pause");
   await page.locator("#image-scan-restart").click();
   check((await page.locator("#image-scan-counter").textContent())==="0 / 25","Kernel scan did not restart");
   await capture("03-filter");
   await page.locator('[data-stage="4"]').click();
   await page.waitForFunction(()=>window.SSImageFFTApp.state.kind==="noise"&&!!window.SSImageFFTApp.result?.originalRMSE);
   check(await page.locator("#image-kernel-bridge").isHidden(),"Kernel animation leaked into noise stage");
   await page.locator("#image-prediction").selectOption("a");
   await page.locator("#image-begin").click();
   check(await page.locator("#image-denoise-guide").isVisible(),"Stage 4 denoise controls missing");
   await page.locator("#image-denoise-original").click();
   check(await page.locator("#image-filter").inputValue()==="none","No-mask comparison action failed");
   check((await page.locator("#image-controls-help").textContent()).includes("RMSE"),"Stage 4 sidebar repeats unrelated stripe directions");
   await page.locator("#image-noise-hint").click();
   check((await page.locator("#image-noise-hint").textContent()).includes("Hide"),"Noise peak hint did not toggle");
   await page.locator("#image-noise-hint").click();
   let s=await page.evaluate(()=>window.SSImageFFTApp.result);
   const errBefore=s.originalRMSE;
   check(near(s.filteredRMSE,errBefore,1e-7),"Stage 4 should begin with unfiltered interference");
   check(await page.locator("#image-denoise-observation").isVisible(),"RMSE near stage 4 controls missing");
   const spectrum=page.locator("#image-spectrum-canvas");await spectrum.scrollIntoViewIfNeeded();
   const rect=await spectrum.boundingBox(),N=256;
   await page.mouse.click(rect.x+(N/2+12.5)/N*rect.width,rect.y+(N/2+7.5)/N*rect.height);
   await page.waitForFunction(()=>window.SSImageFFTApp.state.filter==="notch"&&window.SSImageFFTApp.result.filteredRMSE<window.SSImageFFTApp.result.originalRMSE*.3);
   s=await page.evaluate(()=>window.SSImageFFTApp.result);
   const selected=await page.evaluate(()=>{const st=window.SSImageFFTApp.state;return `(${st.notchU}, ${st.notchV})`;});
   check((await page.locator("#image-denoise-observation").textContent()).includes(selected),"Stage 4 observation must reflect selected notch, not fixed example");
   check(s.output.imagMax<1e-8,"Notch reconstruction became complex");
   check((await page.locator("#image-live-observation").textContent()).includes("RMSE"),"Denoising improvement not explained");
   await page.locator("#image-check").click();
   check((await page.locator("#image-feedback").getAttribute("data-result"))==="correct","Stage 4 conjugate symmetry reasoning");
   await capture("04-denoise");
   await page.locator(".ss-image-advanced summary").click();
   await page.locator("#image-spectrum-view").selectOption("phase");
   await page.waitForTimeout(100);
   check(await page.locator("#image-spectrum-canvas").isVisible(),"Advanced phase visualization failed");
   // An original PNG, generated entirely in the browser, is uploaded locally.
   const encoded=await page.evaluate(()=>{
    const c=document.createElement("canvas");c.width=48;c.height=48;const x=c.getContext("2d");
    x.fillStyle="#eee";x.fillRect(0,0,48,48);
    x.fillStyle="#222";for(let i=0;i<48;i+=8)x.fillRect(i,0,4,48);
    return c.toDataURL("image/png").split(",")[1];
   });
   await page.locator("#image-upload").setInputFiles({name:"sample-stripes.png",mimeType:"image/png",buffer:Buffer.from(encoded,"base64")});
   await page.waitForFunction(()=>window.SSImageFFTApp.state.kind==="upload"&&window.SSImageFFTApp.result?.input?.kind==="upload");
   await page.locator("#image-size").selectOption("128");
   await page.waitForFunction(()=>window.SSImageFFTApp.result?.N===128);
   check((await page.locator("#image-status").innerText()).includes("sample-stripes.png"),"Local upload status missing");
   await page.locator("#image-reset").click();
   await page.waitForFunction(()=>window.SSImageFFTApp.state.kind==="stripes"&&window.SSImageFFTApp.result?.N===256);
   check(await page.locator("#image-filter").inputValue()==="none","Reset did not restore no mask");
   for(const language of ["en","ko","mixed"]){
    await page.locator("#image-language").selectOption(language);
    check(language==="en"?!/[가-힣]/.test(await page.locator("#image-settings-summary").textContent()):/[가-힣]/.test(await page.locator("#image-settings-summary").textContent()),"Mobile settings summary translation incorrect: "+language);
    const q=await page.locator("#image-question").textContent();
    check(language==="en"?!/[가-힣]/.test(q):/[가-힣]/.test(q),"Language switching incorrect: "+language);
    for(const [stage,selector] of [[2,"#image-comparison-title"],[3,"#image-kernel-phase-three"],[4,"#image-denoise-help"]]){
     await page.locator(`[data-stage="${stage}"]`).click();
     const val=await page.locator(selector).textContent();
     check(language==="en"?!/[가-힣]/.test(val):/[가-힣]/.test(val),`Stage ${stage} language failed ${language}: ${val}`);
     if(stage===2||stage===3){const button=page.locator(stage===2?'[data-image-pattern="checker"]':'[data-image-kernel="gaussian"]');const label=await button.textContent();check(language==="en"?!/[가-힣]/.test(label):/[가-힣]/.test(label),`Stage ${stage} button localization failed ${language}: ${label}`);}
    }
   }
   for(const theme of ["white-clean","warm-neutral","warm-dark","navy-dark","neutral-dark"]){
    await page.locator("[data-els-theme-picker]").selectOption(theme);
    check(await page.evaluate(()=>document.documentElement.dataset.elsTheme)===theme,"Theme failed "+theme);
    const colors=await page.locator("#image-denoise-guide").evaluate(el=>{const css=getComputedStyle(el);return {foreground:css.color,background:css.backgroundColor}});
    check(colors.foreground!=="rgba(0, 0, 0, 0)"&&colors.background!=="rgba(0, 0, 0, 0)",`Stage 4 invisible theme colors ${theme}`);
   }
   check((await page.locator(".katex-error").count())===0,"Equation formatting broken");
   if(width===1440){
    await page.locator('[data-stage="2"]').click();
    const plots=page.locator(".ss-image-views .ss-image-view canvas");
    const box=await plots.first().boundingBox();
    check(box.width>=230,"Stage 2 chart still too small at desktop: "+box.width);
   }
   const dims=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:document.documentElement.clientWidth}));
   check(dims.scroll<=dims.width+8,"Horizontal overflow "+JSON.stringify(dims));
   check(errors.length===0,"Page exceptions: "+errors.join(" | "));
   await capture("final");
   console.log("PASS 2D Image FFT full student journey at "+width+"px");
  }catch(e){
   issues.push(width+": "+e.stack);
   try{await page.screenshot({path:output+"/failure-"+width+".png",fullPage:true});}catch(_){}
   console.error("FAIL image FFT "+width+": "+e.stack);
  }finally{await page.close();}
 }
}finally{await browser.close();}
assert.deepEqual(issues,[],"Image FFT browser regression");
