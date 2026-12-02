/* Every authored experiment must render its own Change/Observe guidance.
 * Does not change original numerical simulation; runs against static localhost.
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
const counts=[9,9,7,8,8,6,7,8];
const base=process.env.SS_BASE_URL||'http://127.0.0.1:8977/signals-systems/';
const server=process.env.SS_BASE_URL?null:spawn('python3',['-m','http.server','8977','--bind','127.0.0.1'],{cwd:new URL('../../',import.meta.url).pathname,stdio:'ignore'});
if(server)await new Promise(resolve=>setTimeout(resolve,1100));
const browser=await chromium.launch({headless:true});
const errors=[],results=[];
mkdirSync('qa-ss-focused-lessons',{recursive:true});
async function selectLesson(page,ch,i){
 if(ch===7||ch===8)await page.evaluate(({ch,i})=>ch===7?window.SSChapter7.openExperiment(i+1):window.SSChapter8.openExperiment(i+1),{ch,i});
 else{
  const selector=ch===1?'[data-exp]':ch===5?'[data-lab]':'[data-nav]';
  const item=page.locator(selector).nth(i);
  assert.equal(await item.count(),1,'Missing navigation for Ch'+ch+' lesson '+i);
  await item.evaluate(el=>el.click());
 }
 await page.waitForFunction(({ch,i})=>{
  const pane=document.querySelector('.ss-learning-focus');
  const expected=window.SSFocusedLessons?.get(ch,i);
  const authored=[...(pane?.querySelectorAll('[data-focus-source]')||[])].map(x=>x.dataset.focusSource);
  return !!expected&&!!pane&&pane.querySelectorAll('.ss-learning-focus-step').length===2&&
   (authored.includes(expected[0])||authored.includes(expected[1]));
 },{ch,i},{timeout:9500});
}
try{
 for(const width of [390,1280]){
  for(let ch=1;ch<=8;ch++){
   const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
   page.on('pageerror',e=>errors.push({ch,width,error:'Browser: '+e.message}));
   let currentLesson=0,currentMode='ko';
   try{
    await page.addInitScript(()=>{localStorage.setItem('els-language','ko');localStorage.setItem('ss-sidebar-collapsed-v1','1')});
    const response=await page.goto(base+'chapter'+ch+'.html',{waitUntil:'domcontentloaded',timeout:35000});
    assert.equal(response.status(),200,'Chapter page not served');
    await page.waitForFunction(()=>!!window.ELSLanguage?.get&&!!window.SSFocusedLessons,{timeout:12000});
    for(let i=0;i<counts[ch-1];i++){
     currentLesson=i+1;
     // Exercise all lesson navigation with Korean first; then language mode switches.
     await selectLesson(page,ch,i);
     for(const language of ['ko','en','mixed']){
      currentMode=language;
      await page.evaluate(mode=>window.ELSLanguage.set(mode),language);
      const want=await page.evaluate(({ch,i,language})=>{
       const d=window.SSFocusedLessons.get(ch,i);
       return language==='en'?[d[0],d[2]]:language==='ko'?[d[1],d[3]]:[d[0],d[1],d[2],d[3]];
      },{ch,i,language});
      await page.waitForFunction(expected=>{
       const e=document.querySelector('.ss-learning-focus');
       const spans=[...(e?.querySelectorAll('[data-focus-source]')||[])];
       // Verify authored text by its source; KaTeX may replace formula glyphs.
       return !!e&&expected.every(t=>spans.some(span=>span.dataset.focusSource===t));
      },want,{timeout:6500});
      const info=await page.evaluate(()=>({
       text:document.querySelector('.ss-learning-focus')?.textContent||'',
       rows:document.querySelectorAll('.ss-learning-focus-step').length,
       math:document.querySelector('#formula,.ss7-key-equation,.ss8-key-equation')?.textContent?.length||0,
       controls:document.querySelectorAll('#controls input,#labControls input,.ss7-stage-change input,.ss8-stage-change input').length,
       viewport:innerWidth,scroll:document.documentElement.scrollWidth
      }));
      assert.equal(info.rows,2,'Missing focused steps');
      assert.ok(info.text.length>32,'Rendered instructional text missing');
      assert.ok(info.math>0,'Existing equation region lost');
      assert.ok(info.scroll<=info.viewport+8,'Horizontal overflow');
      results.push({ch,lesson:i+1,width,language});
     }
    }
   }catch(e){
    const snapshot=await page.evaluate(()=>({
     language:window.ELSLanguage?.get?.(),
     active:[...document.querySelectorAll('[data-exp].active,[data-nav].active,[data-lab].on')].slice(0,2).map(x=>x.outerHTML.slice(0,130)),
     focus:document.querySelector('.ss-learning-focus')?.textContent?.slice(0,450)||null,
     mapCount:window.SSFocusedLessons?.counts||null
    })).catch(()=>null);
    errors.push({ch,width,lesson:currentLesson,mode:currentMode,error:e.message,snapshot});
    try{await page.screenshot({path:'qa-ss-focused-lessons/ch'+ch+'-'+width+'.png',fullPage:true})}catch{}
   }
   finally{await page.close()}
  }
 }
}finally{await browser.close();if(server)server.kill()}
writeFileSync('qa-ss-focused-lessons/report.json',JSON.stringify({checked:results.length,errors},null,2));
console.log(JSON.stringify({checked:results.length,errors},null,2));
assert.equal(results.length,counts.reduce((a,b)=>a+b,0)*2*3,'Not all 62 lessons validated');
assert.equal(errors.length,0,'Focused lesson QA failed');
