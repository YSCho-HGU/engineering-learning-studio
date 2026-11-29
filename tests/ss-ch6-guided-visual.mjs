import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdirSync,writeFileSync} from "node:fs";
const base=process.env.SS_TEST_BASE||"http://127.0.0.1:8765";
mkdirSync("qa/ch6-guided-visual",{recursive:true});
const browser=await chromium.launch({headless:true});
const report=[];
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function getGeometry(page){
 return page.evaluate(()=>{
  const canvases=[...document.querySelectorAll("#plot0,#plot1")];
  return {docWidth:document.documentElement.scrollWidth,viewport:innerWidth,
   documentHeight:document.documentElement.scrollHeight,
   canvases:canvases.map(c=>({width:c.getBoundingClientRect().width,height:c.getBoundingClientRect().height,
    intrinsicWidth:c.width,intrinsicHeight:c.height})),
   notes:document.querySelectorAll(".ss6-gl-visual-note").length,
   inspect:window.SS6GuidedLab?.inspect?.()||null};
 });
}
async function checkSvgMarker(page,which,x,y){
 return page.evaluate(({which,x,y})=>{
  const canvas=document.getElementById(which),fig=canvas?.closest(".figure");
  const svg=fig?.querySelector("svg.ss6-gl-svg-overlay");
  if(!svg)return {ok:false,reason:"missing SVG"};
  const circles=[...svg.querySelectorAll('circle[stroke="#ffcb59"]')].map(c=>({cx:Number(c.getAttribute("cx")),cy:Number(c.getAttribute("cy"))}));
  const match=circles.find(c=>Math.hypot(c.cx-x,c.cy-y)<1.25);
  const a=canvas.getBoundingClientRect(),b=svg.getBoundingClientRect();
  const aligned=Math.abs(a.left-b.left)<=4&&Math.abs(a.top-b.top)<=4&&Math.abs(a.width-b.width)<=1&&Math.abs(a.height-b.height)<=1;
  return {ok:!!match&&aligned,circles,aligned,delta:{x:b.left-a.left,y:b.top-a.top,w:b.width-a.width,h:b.height-a.height},canvas:{w:a.width,h:a.height},svg:{w:b.width,h:b.height}};
 },{which,x,y});
}
async function nativeGraphHealth(page){
 return page.evaluate(()=>{
  return ["plot0","plot1"].map(id=>{
   const cv=document.getElementById(id);if(!cv)return {id,missing:true};
   const g=cv.getContext("2d"),w=cv.width,h=cv.height;
   const rgba=g.getImageData(0,0,w,h).data;
   let nonGray=0,bright=0,unique=new Set(),opaque=0;
   for(let i=0;i<rgba.length;i+=16){
    const r=rgba[i],gg=rgba[i+1],b=rgba[i+2],a=rgba[i+3];
    if(a>0)opaque++;
    if(Math.max(r,gg,b)-Math.min(r,gg,b)>30)nonGray++;
    if(Math.max(r,gg,b)>120)bright++;
    unique.add((r>>4)+":"+ (gg>>4)+":"+(b>>4));
   }
   return {id,width:w,height:h,nonGray,bright,opaque,unique:unique.size};
  });
 });
}
const results=[];
for(const variant of [{label:"desktop",width:1366,dpr:1},{label:"mobile",width:390,dpr:2}]){
 const page=await browser.newPage({viewport:{width:variant.width,height:850},deviceScaleFactor:variant.dpr});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 try{
  const response=await page.goto(base+"/signals-systems/chapter6.html",{waitUntil:"load",timeout:45000});
  assert(response?.ok(),"HTML must load");
  await page.waitForFunction(()=>window.SS6GuidedLab?.inspect?.().values.fs===100&&document.querySelector("#plot0")?.width>300,{timeout:25000});
  await page.waitForTimeout(700);
  for(let step=0;step<4;step++){
   if(step>0){await page.locator("#ss6-guided-check [data-gl-next]").click();await page.waitForTimeout(600);}
   const a=await getGeometry(page);
   const graphHealth=await nativeGraphHealth(page);
   console.log("NATIVE CH6 GRAPH",variant.label,step+1,JSON.stringify(graphHealth));
   assert(graphHealth.every(c=>c.opaque>500&&c.unique>3),"native waveforms and axes must be rendered");
   assert.equal(a.inspect.index,step,"guided index");
   const embedded=await page.evaluate(()=>{
     const panel=document.querySelector("#ss6-guided-root"),controls=document.querySelector(".controls"),old=document.querySelector("#ss6-guided-near-plots"),plots=document.querySelector(".charts");
     const pr=panel?.getBoundingClientRect(),cr=controls?.getBoundingClientRect(),gr=plots?.getBoundingClientRect();
     return {inside:!!panel&&controls?.contains(panel),oldGuide:!!old,guideRight:pr?.right,controlsRight:cr?.right,plotsLeft:gr?.left,sliders:controls?.querySelectorAll("[data-ctrl]").length};
   });
   assert(embedded.inside&&!embedded.oldGuide,"guide must be embedded and duplicated guide removed: "+JSON.stringify(embedded));
   assert.equal(await page.locator("#ss6-guided-check [data-gl-reveal]").count(),1,"explanation must follow actual sliders");
   assert(embedded.sliders>=2,"native controls remain beside guide");
   if(a.notes!==2){
     const diag=await page.evaluate(()=>{
       const c=document.getElementById("plot0"),g=window.SS6GuidedLab;
       const before={mode:g?.inspect?.().mode,hasAnnotate:typeof g?.annotate,hasRefresh:typeof g?.refreshPlots,figClass:c?.closest(".figure")?.className,plotCount:document.querySelectorAll(".figure").length,root:!!document.getElementById("ss6-guided-root")};
       try{g?.annotate?.(g?.inspect?.().values);}catch(e){before.annotateError=String(e);}
       before.afterNotes=document.querySelectorAll(".ss6-gl-visual-note").length;
       return before;
     });
     console.log("CH6 DIAGNOSTIC",variant.label,JSON.stringify(diag));
   }
   assert.equal((await getGeometry(page)).notes,2,"both plot focus notes present");
   assert.equal(await page.locator(".ss6-gl-svg-overlay").count(),2,"both overlay layers present");
   assert(a.docWidth<=variant.width+8,"no horizontal overflow: "+JSON.stringify(a));
   assert(a.canvases.every(c=>c.width>210&&c.height>140),"canvas usable: "+JSON.stringify(a));
   const w=a.canvases[0].width,h=a.canvases[0].height;
   const N=a.inspect.values.ns,f=a.inspect.values.f,fs=a.inspect.values.fs;
   if(![N,f,fs,w,h].every(Number.isFinite)||N<=1)throw new Error("Invalid graph inputs "+JSON.stringify({N,f,fs,w,h,inspect:a.inspect}));
   if(step===0||step===1||step===3){
    const n=step===0?2:step===1?1:2;
    const x=77+n/(N-1)*(w-96);
    const y=25+(1.15-Math.cos(2*Math.PI*f*n/fs))/2.3*(h-81);
    const mark=await checkSvgMarker(page,"plot0",x,y);
    assert(mark.ok,"highlight must match sample coordinates: "+variant.label+" step "+step+" "+JSON.stringify(mark));
   }
   if(step===3){
    const X=77+(-1.5+2)/4*(a.canvases[1].width-96);
    const y=await page.evaluate(()=>{
      const N=24,f=40,fs=160,om=-1.5*Math.PI;
      let re=0,im=0;
      for(let n=0;n<N;n++){const x=Math.cos(2*Math.PI*f*n/fs),a=om*n;re+=x*Math.cos(a);im-=x*Math.sin(a);}
      return 25+(1.08-Math.hypot(re,im)/N)/1.08*(document.getElementById("plot1").getBoundingClientRect().height-81);
    });
    const mark=await checkSvgMarker(page,"plot1",X,y);
    assert(mark.ok,"periodic DTFT peak highlight missing: "+JSON.stringify(mark));
   }
   await pause(800);
   const b=await getGeometry(page);
   assert(Math.abs(a.documentHeight-b.documentHeight)<=5,"document height grows without interaction");
   results.push({variant:variant.label,step:step+1,w:a.canvases[0].width,h:a.canvases[0].height,notes:a.notes,docHeight:b.documentHeight});
  }
  await page.locator("#ss6-guided-root [data-gl-mode=free]").click();
  await page.waitForTimeout(400);
  assert.equal((await getGeometry(page)).notes,0,"free exploration must remove captions");
  assert.equal(await page.locator(".ss6-gl-svg-overlay").count(),0,"free exploration must remove overlays");
  await page.screenshot({path:"qa/ch6-guided-visual/"+variant.label+".png",fullPage:true,animations:"disabled"});
  assert.equal(errors.length,0,"runtime errors: "+errors.join("; "));
  report.push({variant:variant.label,passed:true,results:results.filter(x=>x.variant===variant.label)});
 }catch(e){
  report.push({variant:variant.label,passed:false,error:String(e),errors});
  await page.screenshot({path:"qa/ch6-guided-visual/"+variant.label+"-failure.png",fullPage:true}).catch(()=>{});
 }finally{await page.close();}
}
await browser.close();
writeFileSync("qa/ch6-guided-visual/report.json",JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
if(report.some(r=>!r.passed))process.exitCode=1;
