/* Shared responsive contract for all native S&S chapters.
 * Check real geometry, not CSS strings alone; math SVGs aren't plotted charts.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
const port=8994;
const external=Boolean(process.env.SS_BASE_URL);
const base=process.env.SS_BASE_URL||'http://127.0.0.1:'+port+'/signals-systems/';
const server=external?null:spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1'],{
 cwd:new URL('../../',import.meta.url).pathname,stdio:'ignore'
});
if(server)await new Promise(r=>setTimeout(r,1150));
const browser=await chromium.launch({headless:true});
const folder='qa-ss-unified-responsive';mkdirSync(folder,{recursive:true});
const checked=[],failures=[];
try{
 for(const width of [360,390,768,1280]){
  for(let chapter=1;chapter<=8;chapter++){
   const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
   let step='load';
   page.on('pageerror',error=>failures.push({chapter,width,step:'pageerror',error:error.message}));
   try{
    await page.addInitScript(()=>{
     localStorage.setItem('els-language','ko');
     localStorage.setItem('ss-sidebar-collapsed-v1','1');
    });
    const response=await page.goto(base+'chapter'+chapter+'.html',{waitUntil:'domcontentloaded',timeout:40000});
    assert.equal(response?.status(),200);
    await page.waitForFunction(()=>{
     const body=document.querySelector('.ss-layout-main');
     return !!body&&!!document.querySelector('.ss-layout-sidebar')&&
      !!body.querySelector('canvas,svg');
    },{timeout:18000});
    step='geometry';
    const result=await page.evaluate(()=>{
     const bounds=node=>{const a=node.getBoundingClientRect();return {x:a.x,width:a.width,right:a.right,height:a.height}};
     const shell=document.querySelector('.ss-layout-root');
     const main=document.querySelector('.ss-layout-main');
     const sidebar=document.querySelector('.ss-layout-sidebar');
     const cards=[...main.querySelectorAll('.figure,.plot-card,.ss7-card,.ss8-card,.ss-found-observe,.ss-found-controls,.controls,.panel')]
       .filter(node=>node.getClientRects().length&&getComputedStyle(node).display!=='none')
       .map(node=>({cls:String(node.className).slice(0,48),...bounds(node)}));
     const graphs=[...main.querySelectorAll('canvas,.figure svg,.plot-card svg,#plots svg')]
       .filter(n=>n.getClientRects().length).map(bounds).filter(r=>r.width>=80&&r.height>=80);
     const math=[...main.querySelectorAll('.katex,.formula,.deriv-math,.ss7-key-equation,.ss8-key-equation')]
       .filter(n=>n.getClientRects().length).map(bounds);
     const mediaRules=Array.from(document.styleSheets).some(sheet=>String(sheet.href||'').includes('ss-responsive-design-system.css'));
     return {width:innerWidth,documentWidth:document.documentElement.scrollWidth,
       shellDisplay:getComputedStyle(shell).display,main:bounds(main),sidebar:bounds(sidebar),
       cards,graphs,math,cssLoaded:mediaRules,
       gridColumns:getComputedStyle(shell).gridTemplateColumns};
    });
    assert.ok(result.cssLoaded,'Shared design CSS not loaded');
    assert.equal(result.shellDisplay,'grid','Native chapter grid changed');
    assert.ok(result.main.width>=width*.60,'Main column too narrow');
    assert.ok(result.documentWidth<=width+6,'Document overflow: '+result.documentWidth);
    assert.ok(result.graphs.length>=1,'No readable chart');
    if(width<=390){
     assert.ok(result.main.x>=40&&result.main.right<=width+4,'Main/sidenav overlap');
     const over=result.cards.filter(r=>r.x<result.main.x-4||r.right>width+6);
     assert.deepEqual(over,[],'Card overflow: '+JSON.stringify(over));
    }
    checked.push({chapter,width,graphs:result.graphs.length,cards:result.cards.length});
    if(width===390)await page.screenshot({path:folder+'/chapter'+chapter+'-390.png',fullPage:true});
   }catch(e){
    failures.push({chapter,width,step,error:e.message});
    await page.screenshot({path:folder+'/chapter'+chapter+'-'+width+'-fail.png',fullPage:true}).catch(()=>{});
   }finally{await page.close()}
  }
 }
}finally{await browser.close();if(server)server.kill()}
const report={checked:checked.length,failures,details:checked};
writeFileSync(folder+'/report.json',JSON.stringify(report,null,2));
console.log(JSON.stringify({checked:checked.length,failures},null,2));
assert.equal(checked.length,32,'Not all 8 chapters x 4 viewports verified');
assert.equal(failures.length,0,'Unified responsive system failed QA');
