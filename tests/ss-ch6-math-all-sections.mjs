import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdirSync,writeFileSync} from "node:fs";
const base=process.env.SS_TEST_BASE||"http://127.0.0.1:8765";
mkdirSync("qa/ch6-math-audit",{recursive:true});
const browser=await chromium.launch({headless:true});
const report=[];
const modules=["pairs","phase","phasor","filter","fft"];
const expectedMath={
 pairs:["\\left|X(e^{j\\Omega})\\right|","\\Omega/\\pi","x[n]"],
 phase:["\\lvert X\\rvert","\\Omega/\\pi","x[n]"],
 phasor:["\\left|H(e^{j\\Omega})\\right|","\\Omega/\\pi"],
 filter:["\\left|H(e^{j\\Omega})\\right|","\\Omega/\\pi"],
 fft:["x_w[n]"]
};
async function inspect(page){
 return page.evaluate(()=>{
  const graphs=[...document.querySelectorAll("#content .figure canvas")].map(c=>{
   const box=c.getBoundingClientRect(),g=c.getContext("2d"),buf=g.getImageData(0,0,c.width,c.height).data;
   let colorful=0;const unique=new Set();
   for(let i=0;i<buf.length;i+=40){
    const r=buf[i],b=buf[i+2],green=buf[i+1],alpha=buf[i+3];
    if(alpha>120&&Math.max(r,b,green)-Math.min(r,b,green)>35)colorful++;
    unique.add((r>>4)+":"+(green>>4)+":"+(b>>4));
   }
   return {width:box.width,height:box.height,colorful,unique:unique.size};
  });
  const axes=[...document.querySelectorAll("#content .axis-key")].map(e=>({
    text:e.textContent,
    math:[...e.querySelectorAll(".ss6-math-inline")].map(x=>({tex:x.dataset.elsLatex||x.dataset.tex||"",rendered:!!x.querySelector("math,.katex")})),
    clipped:e.scrollWidth>e.clientWidth+4
  }));
  const formula=document.querySelector("#formula");
  return {graphCount:graphs.length,graphs,axes,
    formula:{rendered:!!formula?.querySelector(".katex,math"),latex:formula?.dataset.elsLatex||"",error:formula?.dataset.mathError||""},
    xOverflow:document.documentElement.scrollWidth>innerWidth+8,
    height:document.documentElement.scrollHeight,
    badText:[...document.querySelectorAll(".axis-key,.legend-item,#formula")]
      .filter(el=>el.textContent.includes("\\\\Omega")||el.textContent.includes("\\\\frac"))
      .slice(0,5).map(el=>el.textContent.slice(0,100))
  };
 });
}
for(const config of [{name:"desktop",width:1366,dpr:1},{name:"mobile",width:390,dpr:2}]){
 const page=await browser.newPage({viewport:{width:config.width,height:850},deviceScaleFactor:config.dpr});
 const errors=[];page.on("pageerror",e=>errors.push(e.message));
 const steps=[];
 try{
  await page.goto(base+"/signals-systems/chapter6.html",{waitUntil:"load",timeout:45000});
  for(const module of modules){
   // The original sidebar is deliberately collapsed on mobile; invoke the same
   // registered navigation action without assuming the sidebar button is visible.
   await page.evaluate(id=>document.querySelector('[data-nav="'+id+'"]')?.click(),module);
   await page.waitForTimeout(350);
   const initial=await inspect(page);
   assert(initial.graphCount>=(module==="phase"||module==="fft"?3:2),module+" graph count");
   assert(initial.graphs.every(g=>g.width>=190&&g.height>=145&&g.unique>=4&&g.colorful>40),module+" native graph visible "+JSON.stringify(initial.graphs));
   assert(initial.formula.rendered&&!initial.formula.error,module+" headline equation rendered "+JSON.stringify(initial.formula));
   assert(!initial.xOverflow,module+" horizontal overflow");
   assert(!initial.badText.length,module+" raw latex leaks "+JSON.stringify(initial.badText));
   assert(initial.axes.length>=2,module+" axis key count");
   assert(initial.axes.every(a=>a.text.length>5&&!a.clipped),module+" axis keys valid "+JSON.stringify(initial.axes));
   assert(initial.axes.some(a=>a.math.some(m=>m.rendered)),module+" at least one mathematical axis "+JSON.stringify(initial.axes));
   for(const token of expectedMath[module]){
    assert(initial.axes.some(a=>a.math.some(m=>m.tex===token&&m.rendered)),
      module+" expected axis formula "+token+" "+JSON.stringify(initial.axes));
   }
   if(module==="pairs"){
    for(const kind of ["impulse","shift","exp","rect","sym"]){
     await page.locator("#ctrl_kind").selectOption(kind);
     await page.waitForTimeout(150);
     const cur=await inspect(page);
     assert(cur.formula.rendered&&!cur.formula.error&&!cur.formula.latex.includes("\\fr0."),kind+" formula "+JSON.stringify(cur.formula));
     const expectedKind={impulse:"=1",shift:"e^{-j",exp:"\\frac1",rect:"\\frac{\\sin",sym:"\\frac{"};
     assert(cur.formula.latex.includes(expectedKind[kind]),"formula must change with transform pair "+kind+" "+cur.formula.latex);
     steps.push({module,kind,latex:cur.formula.latex});
    }
    await page.locator("#ctrl_showphase").selectOption("phase");await page.waitForTimeout(150);
    const phase=await inspect(page);
    assert(phase.axes.some(a=>a.text.includes("phase")), "phase axis switches");
   }else{
    const first=page.locator('#content .controls [data-ctrl][type="range"]:visible').first();
    if(await first.count()){
      const before=await first.inputValue();
      const max=await first.getAttribute("max");
      const min=await first.getAttribute("min");
      const next=String(Number(before)===Number(max)?Number(min):Number(max));
      await first.fill(next);
      await page.waitForTimeout(180);
      const after=await inspect(page);
      assert(after.formula.rendered&&!after.formula.error,module+" formula survives control update");
    }
   }
   const after=await inspect(page);
   assert(Math.abs(after.height-(await inspect(page)).height)<=5,module+" stable height");
   steps.push({module,plots:after.graphCount,axes:after.axes.length,latex:after.formula.latex});
   await page.screenshot({path:"qa/ch6-math-audit/"+config.name+"-"+module+".png",fullPage:false,animations:"disabled"});
  }
  assert(!errors.length,"uncaught browser errors "+JSON.stringify(errors));
  report.push({device:config.name,passed:true,steps});
 }catch(e){
  report.push({device:config.name,passed:false,error:String(e),errors,steps});
  await page.screenshot({path:"qa/ch6-math-audit/"+config.name+"-failure.png",fullPage:false}).catch(()=>{});
 }finally{await page.close();}
}
await browser.close();
writeFileSync("qa/ch6-math-audit/report.json",JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
if(report.some(r=>!r.passed))process.exitCode=1;
