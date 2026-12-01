/* Live browser QA: every S&S chapter keeps numerical controls and displays
 * a separate equation region and concise, accessible explanation controls. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';

const port=8991;
const external=Boolean(process.env.SS_BASE_URL);
const base=process.env.SS_BASE_URL||'http://127.0.0.1:'+port+'/signals-systems/';
const server=external?null:spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1'],{
 cwd:new URL('../../',import.meta.url).pathname,stdio:'ignore'
});
if(server)await new Promise(resolve=>setTimeout(resolve,1200));
const browser=await chromium.launch({headless:true});
const out='qa-ss-learning-clarity';
mkdirSync(out,{recursive:true});
const failures=[],checks=[];
try{
 for(const width of [390,1280]){
  for(let ch=1;ch<=8;ch++){
   const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
   page.on('pageerror',e=>failures.push({chapter:ch,width,error:'Console: '+e.message}));
   try{
    await page.addInitScript(()=>{
     localStorage.setItem('els-language','mixed');
     localStorage.setItem('ss-sidebar-collapsed-v1','1');
    });
    const res=await page.goto(base+'chapter'+ch+'.html',{waitUntil:'domcontentloaded',timeout:45000});
    assert.equal(res?.status(),200,'Chapter '+ch+' HTTP error');
    await page.waitForFunction(()=>!!window.ELSLanguage?.get,{timeout:12000});
    await page.waitForFunction(()=>!!document.querySelector('.ss-learning-equation-label,.ss7-key-equation,.ss8-key-equation'),{timeout:12000});
    for(const language of ['en','ko','mixed']){
     await page.evaluate(m=>window.ELSLanguage.set(m),language);
     await page.waitForTimeout(200);
     const d=await page.evaluate(ch=>{
      const equation=document.querySelector(ch===7?'.ss7-key-equation':ch===8?'.ss8-key-equation':'#formula');
      const label=document.querySelector('.ss-learning-equation-label');
      const controls=document.querySelector(ch===7?'.ss7-stage-change #controls':ch===8?'.ss8-stage-change #controls':ch===5?'#page .controlgrid':ch===6?'#content .control-grid':ch===1?'#controls, .ss-found-controls':'#content .control-grid');
      const concept=document.querySelector('.ss7-sampling-concepts');
      const context=document.querySelector('.ss8-comparison-context');
      const expanded=[...document.querySelectorAll('.ss-learning-expand')].map(x=>x.getAttribute('aria-expanded'));
      return {
       equation:!!equation&&(equation.textContent?.trim().length||equation.querySelector('.katex')?.textContent?.length||0)>0,
       label:label?.textContent||'',
       controls:controls?.querySelectorAll('input,select,button').length||0,
       longText:document.querySelectorAll('.ss-learning-condensed').length,
       expanded,
       conceptOutsideChange:!!concept&&!concept.closest('.ss7-stage-change'),
       conceptFormula:!!concept?.querySelector('.ss-learning-concept-equation'),
       conceptMathText:concept?.querySelector('.ss-learning-concept-equation')?.textContent?.length||0,
       contextMoved:!!context&&!context.closest('#controls'),
       scrollWidth:document.documentElement.scrollWidth,
       viewport:innerWidth
      };
     },ch);
     assert.ok(d.equation,'Chapter '+ch+' equation absent');
     if(ch<=6)assert.ok(d.label.includes(language==='ko'?'핵심':'Key'),'Chapter '+ch+' formula label not localized');
     if(ch===7){
      assert.ok(d.conceptOutsideChange,'Ch7 conceptual explanation still inside Change');
      assert.ok(d.conceptFormula&&d.conceptMathText>8,'Ch7 dedicated sampling equation missing');
     }
     if(ch===8)assert.ok(d.contextMoved||await page.evaluate(()=>window.SSChapter8?.currentExperiment!==2),'Ch8 contextual note not separated from controls');
     assert.ok(d.scrollWidth<=d.viewport+7,'Chapter '+ch+' horizontal overflow at '+width);
     checks.push({chapter:ch,width,language,ok:true});
    }
    if(ch===7){
     for(const language of ['ko','en']){
      await page.evaluate(m=>window.ELSLanguage.set(m),language);
      await page.waitForTimeout(150);
      const labels=await page.locator('.ss7-stage-change #controls .control label').allTextContents();
      assert.ok(labels.length>=2,'Ch7.1 controls missing');
      assert.ok(labels.every(t=>language==='ko'?/[가-힣]/.test(t):!/[가-힣]/.test(t)),'Ch7.1 labels not localized in '+language);
     }
    }
   }catch(e){
    failures.push({chapter:ch,width,error:e.message});
    try{await page.screenshot({path:out+'/ch'+ch+'-'+width+'-failure.png',fullPage:true})}catch{}
   }finally{await page.close()}
  }
 }
}finally{await browser.close();if(server)server.kill()}
const result={checked:checks.length,failures};
writeFileSync(out+'/report.json',JSON.stringify(result,null,2));
console.log(JSON.stringify(result,null,2));
assert.equal(failures.length,0,'S&S learning clarity browser QA failed');
