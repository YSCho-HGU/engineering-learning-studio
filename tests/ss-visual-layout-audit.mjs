import {chromium} from 'playwright';
import fs from 'node:fs';
const base='http://127.0.0.1:8765';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const diagnostics=[];
const layoutIssues=[];
fs.mkdirSync('qa-visual-detail',{recursive:true});
for(let ch=1;ch<=8;ch++){
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
 await page.addInitScript(()=>localStorage.setItem('els-language','mixed'));
 await page.goto(base+'/signals-systems/chapter'+ch+'.html',{waitUntil:'domcontentloaded'});
 await page.waitForTimeout(1000);
 const state=await page.evaluate(()=>{
  const sel=['body','main','.main','.ss8-main','.app','#app','.experiment','.lab','.ss5-observe','.charts','#content','#controls','.controls','#plots','.plots','.ss8-stage-predict','header','h1','.ss-header'];
  const rects={};for(const s of sel){const e=document.querySelector(s);if(!e)continue;const r=e.getBoundingClientRect(),css=getComputedStyle(e);rects[s]={top:Math.round(r.top),bottom:Math.round(r.bottom),left:Math.round(r.left),right:Math.round(r.right),height:Math.round(r.height),width:Math.round(r.width),display:css.display,position:css.position,visibility:css.visibility,opacity:css.opacity,zIndex:css.zIndex};}
  let math=[...document.querySelectorAll('.katex-display,.katex,.math,.formula,.formula-box,.equation,math')].map(e=>({text:(e.textContent||'').slice(0,75),width:e.clientWidth,scroll:e.scrollWidth,rect:e.getBoundingClientRect()}));
  math=math.filter(x=>x.scroll>x.width+4).slice(0,15).map(x=>({text:x.text,width:x.width,scroll:x.scroll,top:Math.round(x.rect.top)}));
  return {rects,math,scrollHeight:document.documentElement.scrollHeight,scrollWidth:document.documentElement.scrollWidth};
 });
 diagnostics.push({chapter:ch,...state});
 const header=state.rects.header;
 const main=state.rects.main||state.rects['.main'];
 if(main&&main.top>480)layoutIssues.push({chapter:ch,type:'main-below-first-screen',top:main.top});
 if(main&&header&&main.top<header.bottom-3)layoutIssues.push({chapter:ch,type:'header-overlaps-main',headerBottom:header.bottom,mainTop:main.top});
 if(ch>=5&&ch<=6&&main&&main.top>280)layoutIssues.push({chapter:ch,type:'sidebar-pushes-down-main',top:main.top});
 await page.screenshot({path:'qa-visual-detail/ch'+ch+'-top.png'});
 const target=await page.locator(ch<=4?'#controls, #labControls':ch<=6?'.controlgrid, .control-grid':'#controls').first();
 if(await target.count()){await target.scrollIntoViewIfNeeded();await page.waitForTimeout(160);await page.screenshot({path:'qa-visual-detail/ch'+ch+'-controls.png'});}
 const graph=page.locator(ch<=4?'#plots, .charts':ch<=6?'.plots, .charts':'#plots').first();
 if(await graph.count()){await graph.scrollIntoViewIfNeeded();await page.waitForTimeout(160);await page.screenshot({path:'qa-visual-detail/ch'+ch+'-graph.png'});}
 await page.close();
}
await browser.close();
fs.writeFileSync('ss-visual-layout.json',JSON.stringify(diagnostics,null,2));
console.log('Mobile layout issues: '+JSON.stringify(layoutIssues));
if(layoutIssues.length)process.exitCode=1;
console.log(JSON.stringify(diagnostics.map(d=>({chapter:d.chapter,main:d.rects['main']||d.rects['.main']||d.rects['.ss8-main'],experiment:d.rects['.experiment'],mathOverflows:d.math.length,scrollHeight:d.scrollHeight})),null,2));
