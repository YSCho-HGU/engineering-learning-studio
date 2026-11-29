import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdirSync,writeFileSync} from "node:fs";
const base=process.env.SS_TEST_BASE||"http://127.0.0.1:8765";
const chapters=[1,2,3,4,5,6,7,8];
const variants=[{name:"desktop",width:1366,dpr:1},{name:"mobile",width:390,dpr:2}];
const nav={1:"#ch1-app #nav button",2:"#app .sidebar .nav button",3:"#app .sidebar .nav button",4:"#app .sidebar .nav button",5:"#tabs button",6:"#app .sidebar .nav button",7:"#ss7-lesson-nav button",8:"#nav button"};
mkdirSync("qa/ss1-8-math-graph",{recursive:true});
const browser=await chromium.launch({headless:true});
const results=[];const issues=[];
for(const variant of variants){
 for(const ch of chapters){
  const page=await browser.newPage({viewport:{width:variant.width,height:860},deviceScaleFactor:variant.dpr,reducedMotion:"reduce"});
  const pageErrors=[];page.on("pageerror",e=>pageErrors.push(e.message));
  try{
   await page.addInitScript(()=>{try{localStorage.setItem("els-theme-v2","neutral-dark");localStorage.setItem("ss-sidebar-collapsed-v1","0")}catch(e){}});
   const response=await page.goto(base+"/signals-systems/chapter"+ch+".html",{waitUntil:"load",timeout:40000});
   assert(response?.ok(),"chapter page reachable");
   await page.waitForFunction(()=>!!window.SSGraphMath,{timeout:12000});
   const count=await page.locator(nav[ch]).count();
   assert(count>=3,"Chapter "+ch+" must have at least 3 interactive labs, found "+count);
   const labs=[];
   for(let i=0;i<count;i++){
    await page.evaluate(({selector,index})=>{
     const b=document.querySelectorAll(selector)[index];
     if(!b)throw new Error("Missing experiment navigation "+index);
     b.click();
    },{selector:nav[ch],index:i});
    await page.waitForTimeout(175);
    const stat=await page.evaluate(()=>{
     const surface=document.querySelector("main")||document.body;
     const plots=[...document.querySelectorAll(".plot-card svg,.figure canvas,.plotbox canvas")].filter(e=>e.getBoundingClientRect().width>110&&e.getBoundingClientRect().height>70);
     const graphCount=plots.length;
     let canvasCount=0,canvasColored=0,svgMarks=0;
     for(const el of plots){
      if(el.tagName.toLowerCase()==="canvas"){
       canvasCount++;
       const ctx=el.getContext("2d"),data=ctx.getImageData(0,0,el.width,el.height).data;
       let unique=new Set();
       for(let k=0;k<data.length;k+=48)unique.add((data[k]>>5)+":"+(data[k+1]>>5)+":"+(data[k+2]>>5));
       if(unique.size>=3)canvasColored++;
      }else{svgMarks+=el.querySelectorAll("path,line,polyline,rect,circle").length;}
     }
     const axisMath=[...document.querySelectorAll(".ss-graph-axis-math")].filter(e=>e.getBoundingClientRect().width>0);
     const brokenMath=[...surface.querySelectorAll(".katex-error")].filter(e=>e.getClientRects().length);
     const xOverflow=Math.max(0,document.documentElement.scrollWidth-innerWidth);
     const axisIssues=[...surface.querySelectorAll(".axis-key")].filter(e=>/\\b(?:undefined|NaN)\\b/.test(e.textContent)).length;
     const summary=window.SSChaptersMathAudit?.audit?.()||null;
     return {graphCount,canvasCount,canvasColored,svgMarks,axisLabels:axisMath.length,
      typeset:axisMath.filter(e=>!!e.querySelector(".katex")).length,
      badMath:brokenMath.length,badAxes:axisIssues,
      rawMath:summary?.rawCount??null,reportedFailures:summary?.failures?.slice(0,5)||[],
      rawDom:summary?.rawCount?[...surface.querySelectorAll("strong")].filter(e=>e.textContent.includes(String.fromCharCode(92)+"omega")).slice(0,4).map(e=>({html:e.outerHTML.slice(0,1400),parent:e.parentElement?.outerHTML.slice(0,2000)})):[],
      xOverflow,missingNativeAxes:axisMath.some(e=>!e.querySelector(".katex")),
      activeTitle:(surface.querySelector("h2")?.textContent||"").trim().slice(0,90)};
    });
    labs.push({index:i+1,...stat});
    if(stat.graphCount===0||stat.badMath||stat.badAxes||stat.rawMath>0||stat.xOverflow>24||stat.missingNativeAxes){
     issues.push({device:variant.name,chapter:ch,lab:i+1,details:stat});
    }
   }
   if(pageErrors.length)issues.push({device:variant.name,chapter:ch,type:"runtime",errors:pageErrors});
   if(ch===1||ch===4||ch===6||ch===8)await page.screenshot({path:"qa/ss1-8-math-graph/"+variant.name+"-ch"+ch+".png",fullPage:false,animations:"disabled"});
   results.push({device:variant.name,chapter:ch,labCount:count,labs,pageErrors});
  }catch(e){
   issues.push({device:variant.name,chapter:ch,type:"fatal",error:String(e)});
   results.push({device:variant.name,chapter:ch,fatal:String(e),pageErrors});
  }finally{await page.close();}
 }
}
await browser.close();
const summary={chapters:8,devices:2,labViews:results.reduce((sum,c)=>sum+(c.labs?.length||0),0),issues:issues.length};
writeFileSync("qa/ss1-8-math-graph/report.json",JSON.stringify({summary,results,issues},null,2));
console.log("SS_CH1_8_QA_SUMMARY "+JSON.stringify(summary));
console.log("SS_CH1_8_ISSUES "+JSON.stringify(issues.slice(0,35)));
if(issues.length)process.exitCode=1;
