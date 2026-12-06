/* Deployed FFT01–08 mobile UX comparison: non-invasive measurements.
 * Reports student control-to-evidence distance, visible target size, horizontal
 * overflow, content length, language expansion, and known teaching gates.
 */
import {chromium} from "@playwright/test";
import {mkdir,writeFile} from "node:fs/promises";
const browser=await chromium.launch({headless:true});
const base=process.env.SS_TEST_BASE||"https://yscho-hgu.github.io/engineering-learning-studio";
const modules=[
 {id:"01",file:"applications-fft-lab.html",lang:"#ss-fft-language",control:"#fft-preset",plot:"#fft-time-plot",secondary:"#fft-spectrum-plot",check:".fft01-verify",next:".fft01-next",prediction:"#fft01-answer",gated:".ss-fft-graphs"},
 {id:"02",file:"applications-fft-resolution.html",lang:"#fft-r-language",control:"#fft02-journey",plot:"#fft02-comparison",secondary:"#fft-r-spectrum",check:"#fft02-journey .fft02-primary",prediction:"#fft02-journey"},
 {id:"03",file:"applications-dft-fft.html",lang:"#dft-language",control:"#same-n",plot:"#dft-time-plot",secondary:"#dft-spectrum-plot",check:"#dft-evidence-test",prediction:"#dft-evidence-choice",next:"#tab-butterfly"},
 {id:"04",file:"applications-fft-dtmf.html",lang:"#dtmf-language",control:"#dtmf-mode",plot:"#dtmf-wave",secondary:"#dtmf-spectrum",check:"#dtmf-evidence-check",prediction:"#dtmf-prediction",next:"#dtmf-next",gated:"#dtmf-spectrum"},
 {id:"05",file:"applications-fft-sound-fingerprint.html",lang:"#finger-language",control:"#finger-note",plot:"#finger-wave",secondary:"#finger-spectrum",check:"#finger-evidence-check",prediction:"#finger-guess",gated:"#finger-spectrum"},
 {id:"06",file:"applications-fft-upload.html",lang:"#fft-upload-language",control:"#fft-upload-demo",plot:"#fft-upload-wave",secondary:"#fft-upload-spectrum",check:"#fft-upload-verify",prediction:"#fft-upload-unit-choice",next:"#fft-upload-to-spectrum"},
 {id:"07",file:"applications-fft-image.html",lang:"#image-language",control:"#image-prediction",plot:"#image-input-canvas",secondary:"#image-spectrum-canvas",check:"#image-check",prediction:"#image-prediction",next:"#image-next",gated:"#image-spectrum-canvas"},
 {id:"08",file:"applications-chirp-stft.html",lang:"#stft-language",control:"#stft-prediction",plot:"#stft-quick-evidence",secondary:"#stft-spectrogram",check:"#stft-prediction-check",prediction:"#stft-prediction",next:"#stft-next-concept",gated:"#stft-quick-evidence"}
];
const out=[],failures=[];
await mkdir("qa/fft01-08-mobile-comparison",{recursive:true});
const coord=async(page,sel)=>page.locator(sel).first().evaluate(el=>{
 const r=el.getBoundingClientRect(),css=getComputedStyle(el);
 return {y:Math.round(r.top+scrollY),bottom:Math.round(r.bottom+scrollY),height:Math.round(r.height),width:Math.round(r.width),visible:!!el.getClientRects().length && css.visibility!=="hidden",display:css.display};
});
for(const viewport of [{width:390,height:844,lang:"ko",theme:"white-clean"},
 {width:430,height:844,lang:"mixed",theme:"neutral-dark"},{width:768,height:900,lang:"en",theme:"warm-neutral"}]){
 for(const spec of modules){
  const page=await browser.newPage({viewport:{width:viewport.width,height:viewport.height},isMobile:true,hasTouch:true,deviceScaleFactor:2});
  page.setDefaultTimeout(5000);
  const exceptions=[];page.on("pageerror",error=>exceptions.push(error.message));
  const row={id:spec.id,file:spec.file,...viewport};
  try{
   const res=await page.goto(base+"/signals-systems/"+spec.file,{waitUntil:"domcontentloaded",timeout:50000});
   if(!res?.ok())throw Error("HTTP "+res?.status());
   await page.locator(spec.control).first().waitFor({timeout:8000});
   await page.locator(spec.lang).selectOption(viewport.lang);
   await page.locator("[data-els-theme-picker]").selectOption(viewport.theme);
   // Reveal measured evidence through the real student gate before comparing distances.
   if(spec.id==="02"){
    await page.locator(".fft02-choice").selectOption("0");
    await page.locator(".fft02-primary").first().click();
   }else if(spec.id==="01"){
    await page.locator("#fft01-answer").selectOption("1");
    await page.locator(".fft01-verify").click();
    await page.locator(".fft01-next").click();
   }else if(spec.id==="04"){
    await page.locator("#dtmf-prediction").selectOption("two");
    await page.locator("#dtmf-prediction-check").click();
    await page.locator("#dtmf-fft").click();
   }else if(spec.id==="05"){
    await page.locator("#finger-guess").selectOption("piano");
    await page.locator("#finger-guess-check").click();
   }else if(spec.id==="07"){
    await page.locator("#image-prediction").selectOption({index:1});
    await page.locator("#image-begin").click();
   }else if(spec.id==="08"){
    await page.locator("#stft-prediction").selectOption("rise");
   }
   await page.waitForTimeout(170);
   row.documentHeight=await page.evaluate(()=>document.documentElement.scrollHeight);
   row.overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
   row.positions={};
   for(const key of ["control","plot","secondary","prediction","check","next"]){
    const selector=spec[key];if(!selector)continue;
    row.positions[key]=await coord(page,selector);
   }
   const p=row.positions;
   row.controlToPlot=p.plot.visible?Math.abs(p.plot.y-p.control.y):null;
   row.controlToSecondary=p.secondary.visible?Math.abs(p.secondary.y-p.control.y):null;
   row.plotToCheck=p.plot.visible?Math.abs(p.check.y-p.plot.y):null;
   row.predictionToCheck=Math.abs(p.check.y-p.prediction.y);
   row.graphInitiallyVisible=spec.gated?await page.locator(spec.gated).first().isVisible():null;
   const mainControls=await page.locator("main button, main select, main input[type=range], main summary").evaluateAll(nodes=>nodes.filter(el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      return r.width>0&&r.height>0&&s.visibility!=="hidden"&&!(el.closest("details:not([open])")&&el.tagName!=="SUMMARY");
    }).map(el=>{const r=el.getBoundingClientRect();return{id:el.id||el.className?.toString().slice(0,34)||el.tagName,
      tag:el.tagName,h:Math.round(r.height),w:Math.round(r.width)};}));
   row.controlCount=mainControls.length;
   row.undersized=mainControls.filter(x=>x.h<44||x.w<44);
   row.minimumTapHeight=Math.min(...mainControls.map(x=>x.h).filter(Number.isFinite));
   row.errorCount=exceptions.length;row.errors=exceptions;
   row.mainWidth=await page.locator("main").evaluate(el=>Math.round(el.getBoundingClientRect().width));
   console.log("FFT_MOBILE_AUDIT "+JSON.stringify(row));
   if(row.overflow>8||exceptions.length)failures.push({id:spec.id,width:viewport.width,error:"overflow or JS errors"});
  }catch(error){
   row.error=String(error?.stack||error);failures.push({id:spec.id,width:viewport.width,error:row.error});console.error("FFT_MOBILE_AUDIT_FAILURE "+JSON.stringify({id:spec.id,width:viewport.width,error:row.error}));
  }finally{out.push(row);await page.close()}
 }
}
const comparison=modules.map(m=>{
 const a=out.find(x=>x.id===m.id&&x.width===390),b=out.find(x=>x.id===m.id&&x.width===430);
 return{id:m.id,ko390:a?.documentHeight,mixed430:b?.documentHeight,koControlToEvidence:a?.controlToSecondary,
 mixedControlToEvidence:b?.controlToSecondary,koUnder44:a?.undersized?.length,mixedUnder44:b?.undersized?.length,
 koNoOverflow:a?.overflow<=8,mixedNoOverflow:b?.overflow<=8};
});
await writeFile("qa/fft01-08-mobile-comparison/results.json",JSON.stringify({base,records:out,comparison,failures},null,2));
console.log("FFT_MOBILE_AUDIT_SUMMARY "+JSON.stringify({cases:out.length,failures:failures.length,comparison}));
await browser.close();
if(failures.length)process.exitCode=1;
