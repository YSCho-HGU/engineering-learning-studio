import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
const external=Boolean(process.env.SS_BASE_URL);
const base=process.env.SS_BASE_URL||'http://127.0.0.1:8992/signals-systems/';
const server=external?null:spawn('python3',['-m','http.server','8992','--bind','127.0.0.1'],{cwd:new URL('../../',import.meta.url).pathname,stdio:'ignore'});
if(server)await new Promise(r=>setTimeout(r,950));
const browser=await chromium.launch({headless:true});
const checks=[],errors=[];
const folder='qa-ss-mobile-sweep';mkdirSync(folder,{recursive:true});
const widths=[360,390,768,1280];
const slots={1:9,2:9,3:7,4:8,5:8,6:6,7:7,8:8};
async function activate(page,ch,i){
 if(ch===7||ch===8){await page.evaluate(({ch,i})=>ch===7?window.SSChapter7.openExperiment(i+1):window.SSChapter8.openExperiment(i+1),{ch,i});return}
 const selector=ch===1?'[data-exp]':ch===5?'[data-lab]':'[data-nav]';
 const nav=page.locator(selector).nth(i);assert.equal(await nav.count(),1,'Missing Ch'+ch+' nav '+i);
 await nav.evaluate(el=>el.click());
}
async function audit(page,ch,width,lesson){
 const data=await page.evaluate(ch=>{
  const root=document.querySelector('.ss-layout-root');
  const main=root?.querySelector('.ss-layout-main');
  const sidebar=root?.querySelector('.ss-layout-sidebar');
  const rect=el=>{if(!el)return null;const r=el.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};
  const boxes=[...document.querySelectorAll('.ss-layout-main :is(.figure,.plot-card,.compare-card,.derivation-panel,.reading-panel,.controls,.panel,.hero-callout,.formula,.metric)')]
    .filter(el=>el.getClientRects().length).map(el=>({name:el.className?.toString().slice(0,65),...rect(el)}));
  // Inline KaTeX and header SVG icons are not charts. Require at least one
  // real plotted graph at a readable size, without counting decorative SVG.
  const graphs=[...document.querySelectorAll('.ss-layout-main canvas,.ss-layout-main :is(.figure,.plot-card,.chart,#plots) svg')]
    .filter(el=>el.getClientRects().length).map(el=>({tag:el.tagName,cls:el.className?.baseVal||String(el.className||''),...rect(el)}));
  const readableGraphs=graphs.filter(r=>r.w>=80&&r.h>=80);
  const form=[...document.querySelectorAll('.ss-layout-main input[type="range"],.ss-layout-main select')].filter(e=>e.getClientRects().length);
  const css=root?getComputedStyle(root):null;
  const sidebarCss=sidebar?getComputedStyle(sidebar):null;
  return {ch,viewport:innerWidth,scroll:document.documentElement.scrollWidth,root:rect(root),
   main:rect(main),sidebar:rect(sidebar),display:css?.display,columns:css?.gridTemplateColumns,
   sidebarPos:sidebarCss?.position,boxes,graphs,readableGraphs,controls:form.length,
   formulaCount:[...document.querySelectorAll('.ss-layout-main .katex,.ss-layout-main #formula')].filter(x=>x.getClientRects().length).length};
 },ch);
 assert.ok(data.root&&data.main&&data.sidebar,'Canonical chapter shell absent');
 assert.ok(data.main.w>=width*0.66,'Main content too narrow: '+JSON.stringify(data.main));
 assert.ok(data.scroll<=width+6,'Document overflow '+data.scroll+' > '+width);
 assert.ok(data.readableGraphs.length>0,'No readable graph in lesson '+lesson+': '+JSON.stringify(data.graphs));
 if(width<=390){
  assert.equal(data.display,'grid','Mobile chapter switched from grid to block');
  assert.ok(data.main.x>=44,'Main content overlaps collapsed navigation');
  assert.ok(data.main.right<=width+3,'Main exceeds viewport');
  assert.ok(data.boxes.every(b=>b.x>=data.main.x-3&&b.right<=width+6),'Card horizontal overflow: '+JSON.stringify(data.boxes.filter(b=>b.right>width+6)));
 }
 if(ch===5||ch===6){
  assert.ok(data.controls>0,'No slider/select for active experiment');
  if(width<=390)assert.ok(data.boxes.filter(x=>/(figure|panel|controls)/.test(x.name)).every(b=>b.w<=data.main.w+4),'Card wider than available main width');
 }
 return {ch,width,lesson,graphCount:data.readableGraphs.length,controls:data.controls,mainWidth:Math.round(data.main.w),scroll:data.scroll};
}
try{
 for(const width of widths){
  for(let ch=1;ch<=8;ch++){
   const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
   page.on('pageerror',e=>errors.push({width,ch,type:'pageerror',error:e.message}));
   let lesson=1;
   try{
    await page.addInitScript(()=>{localStorage.setItem('els-language','ko');localStorage.setItem('ss-sidebar-collapsed-v1','1')});
    const res=await page.goto(base+'chapter'+ch+'.html',{waitUntil:'domcontentloaded',timeout:35000});
    assert.equal(res?.status(),200);
    await page.waitForFunction(()=>document.querySelector('.ss-layout-main canvas,.ss-layout-main svg'),{timeout:15000});
    const count=(ch===5||ch===6)?slots[ch]:1;
    for(let i=0;i<count;i++){
     lesson=i+1;
     await activate(page,ch,i);
     await page.waitForTimeout(160);
     checks.push(await audit(page,ch,width,lesson));
     if(width===390&&(ch===5||ch===6))await page.screenshot({path:folder+'/ch'+ch+'-lesson'+lesson+'-390.png',fullPage:true});
    }
   }catch(e){
    errors.push({ch,width,lesson,error:String(e.message)});
    await page.screenshot({path:folder+'/ch'+ch+'-w'+width+'-lab'+lesson+'.png',fullPage:true}).catch(()=>{});
   }finally{await page.close()}
  }
 }
}finally{await browser.close();if(server)server.kill()}
const report={checks:checks.length,errors};
writeFileSync(folder+'/report.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
assert.equal(errors.length,0,'Mobile full-chapter sweep failed');
assert.equal(checks.length,4*(6+8+6),'Not all chapters/Ch5-6 lessons verified');
