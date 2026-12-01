/* Audit all 8 live chapter pages, each visible experiment, and three language modes.
 * This reports residual untranslated labels for content follow-up, while
 * protecting the Chapter 7 regression with strict language assertions. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
import {spawn} from 'node:child_process';
const external=!!process.env.SS_BASE_URL;
const port=8931;
const base=process.env.SS_BASE_URL||'http://127.0.0.1:'+port+'/signals-systems/';
const server=external?null:spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1'],{cwd:new URL('../../',import.meta.url).pathname,stdio:'ignore'});
if(server)await new Promise(resolve=>setTimeout(resolve,1000));
const browser=await chromium.launch({headless:true});
const out='qa-detail-i18n';mkdirSync(out,{recursive:true});
const result={chapters:8,modes:['en','ko','mixed'],pages:[],untranslated:[],errors:[]};
const selectLabels='.control label,.controls label,#controls label,.ss-found-controls label,.ss7-stage-head,.ss8-stage-head,.ss-found-stage,.plot-title,.figure h3,.figure > p,.legend,.axis-key,.axis-note,.metric .k,.plot-card svg text,.ss7-stage-observe .hint';
try{
 for(let ch=1;ch<=8;ch++){
  const page=await browser.newPage({viewport:{width:1100,height:800}});
  page.on('pageerror',e=>result.errors.push({chapter:ch,error:e.message}));
  try{
   await page.addInitScript(()=>{localStorage.setItem('els-language','mixed');localStorage.setItem('ss-sidebar-collapsed-v1','1')});
   await page.goto(base+'chapter'+ch+'.html',{waitUntil:'domcontentloaded',timeout:45000});
   await page.waitForFunction(()=>!!window.ELSLanguage?.get,{timeout:12000});
   for(const language of result.modes){
    await page.evaluate(m=>window.ELSLanguage.set(m),language);
    const count=await page.evaluate(ch=>{
      if(ch===7)return window.SSChapter7?.experimentCount||1;
      if(ch===8)return window.SSChapter8?.experimentCount||1;
      const selector=ch===5?'[data-lab]':ch===6?'[data-nav]':ch===1?'[data-exp]':'[data-nav]';
      return Math.max(1,document.querySelectorAll(selector).length);
    },ch);
    for(let lesson=0;lesson<count;lesson++){
     if(ch===7||ch===8)await page.evaluate(({ch,index})=>ch===7?window.SSChapter7.openExperiment(index+1):window.SSChapter8.openExperiment(index+1),{ch,index:lesson});
     else{
       const selector=ch===5?'[data-lab]':ch===6?'[data-nav]':ch===1?'[data-exp]':'[data-nav]';
       const nav=page.locator(selector).nth(lesson);
       if(await nav.count())await nav.evaluate(el=>el.click());
     }
     await page.waitForTimeout(100);
     const data=await page.evaluate(selector=>{
      const roots=[...document.querySelectorAll(selector)].filter(e=>e.getClientRects().length>0);
      return {
       labels:roots.map(e=>({type:e.matches('label')?'control':e.className?.toString().includes('plot')?'plot':'card',text:(e.textContent||'').trim().slice(0,220)})).filter(e=>e.text&&/[A-Za-z가-힣]/.test(e.text)),
       sliders:[...document.querySelectorAll('#controls input[type=range]')].map(e=>e.value),
       graphs:document.querySelectorAll('svg,canvas').length,
       overflow:document.documentElement.scrollWidth>window.innerWidth+6
      };
     },selectLabels);
     result.pages.push({chapter:ch,lesson:lesson+1,language,labels:data.labels.length,graphs:data.graphs,overflow:data.overflow,visibleCopy:language==='ko'?data.labels:undefined});
     if(language==='ko'){
       for(const item of data.labels){
        if(!/[가-힣]/.test(item.text)&&/[A-Za-z]{3}/.test(item.text))
         result.untranslated.push({chapter:ch,lesson:lesson+1,language,kind:item.type,text:item.text});
       }
     }
     if(ch===7){
       const head=data.labels.find(x=>x.text.includes('Adjust parameters')||x.text.includes('변수를 조절하세요'));
       assert.ok(head, 'Chapter 7 change card heading missing');
       const controls=await page.locator('#controls .control > label').allTextContents();
       assert.ok(controls.length>0,'Chapter 7 controls missing');
       if(language==='ko')assert.ok(controls.every(x=>/[가-힣]/.test(x)),'Untranslated Chapter 7 control: '+controls.join(' | '));
       if(language==='en')assert.ok(controls.every(x=>!/[가-힣]/.test(x)),'Chapter 7 English control contains Korean');
       assert.ok(data.graphs>0,'Chapter 7 graph missing');
     }
    }
   }
  }catch(e){result.errors.push({chapter:ch,error:String(e.message)})}
  finally{await page.close()}
 }
}finally{await browser.close();if(server)server.kill()}
writeFileSync(out+'/report.json',JSON.stringify(result,null,2));
console.log(JSON.stringify({pages:result.pages.length,untranslated:result.untranslated.length,errors:result.errors,firstUntranslated:result.untranslated.slice(0,12)},null,2));
assert.equal(result.errors.length,0,'Detailed chapter language audit browser failures');
