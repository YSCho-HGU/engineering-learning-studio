/* Shared Guided Lab contract smoke QA across all eight native chapters.
 * Usage: npm run qa:guided:all
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
const port='8898',external=!!process.env.SS_BASE_URL;
const base=process.env.SS_BASE_URL||'http://127.0.0.1:'+port+'/';
const server=external?null:spawn('python3',['-m','http.server',port,'--bind','127.0.0.1'],{stdio:'ignore'});
if(server)await new Promise(r=>setTimeout(r,1200));
const browser=await chromium.launch({headless:true});
const output='qa-guided-contract';mkdirSync(output,{recursive:true});
const results=[],failures=[];
const requested=(process.env.SS_GUIDED_CONTRACT_CHAPTERS||'1,2,3,4,5,6,7,8').split(',').map(Number);
const chapters=[...new Set(requested)].filter(ch=>Number.isInteger(ch)&&ch>=1&&ch<=8);
assert.ok(chapters.length>0,'No valid chapters selected');
try{
 for(const width of [360,390,1440]){
  for(const language of ['en','ko','mixed']){
   for(const chapter of chapters){
    const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const name='ch'+chapter+'-'+language+'-'+width;
    try{
     await page.addInitScript(lang=>{try{localStorage.setItem('els-language',lang);localStorage.setItem('els-theme-v2','white-clean')}catch{}},language);
     await page.goto(base+'chapter'+chapter+'.html',{waitUntil:'domcontentloaded',timeout:45000});
     await page.waitForFunction(()=>window.SSGuidedLabContract?.snapshot?.().controls>=1,null,{timeout:20000});
     await page.waitForTimeout(120);
     const snapshot=await page.evaluate(()=>window.SSGuidedLabContract.snapshot());
     assert.equal(snapshot.chapter,chapter,'Wrong chapter contract');
     assert.ok(snapshot.width>0&&snapshot.viewport===width,'Invalid viewport geometry');
     assert.ok(snapshot.controls>=1,'No detected experiment controls');
     assert.ok(snapshot.stages.change,'No visible Change stage');
     assert.ok(snapshot.stages.observe||snapshot.stages.explain,'No visible Observe or Explain stage');
     if(chapter===7&&width<=390&&language==='en')
       await page.screenshot({path:output+'/chapter7-'+width+'-navigation-evidence.png',fullPage:true});
     assert.equal(snapshot.overflowing,false,'Horizontal page overflow');
     assert.deepEqual(errors,[],'JavaScript runtime errors');
     results.push({name,pass:true,stages:snapshot.stages,controls:snapshot.controls,formulas:snapshot.formulas});
    }catch(e){
     failures.push({name,error:e.message});
     try{await page.screenshot({path:output+'/'+name+'.png',fullPage:true})}catch{}
    }finally{await page.close()}
   }
  }
 }
}finally{
 await browser.close();
 if(server)server.kill();
}
writeFileSync(output+'/report.json',JSON.stringify({total:results.length+failures.length,pass:results.length,failures,results},null,2));
console.log(JSON.stringify({total:results.length+failures.length,pass:results.length,failed:failures.length,failures},null,2));
assert.equal(failures.length,0,'Cross-chapter Guided Lab contract QA failed');
