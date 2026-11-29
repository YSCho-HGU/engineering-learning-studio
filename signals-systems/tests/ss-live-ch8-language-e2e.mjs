/* Production GitHub Pages verification (live PR evidence v3). Tests ONLY the integrated Studio URL. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
const base='https://yscho-hgu.github.io/engineering-learning-studio/signals-systems/';
const out='qa-live-ch8-language';
mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const failures=[],passed=[];
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   const response=await page.goto(base+'chapter8.html?live-qa=20261129',{waitUntil:'domcontentloaded',timeout:45000});
   assert.equal(response?.status(),200,'Public Chapter 8 HTML is unavailable');
   assert.ok(!page.url().includes('signals-systems-visual-lab'),'Old repository route used');
   const loaded=await page.evaluate(async()=>{
    const scripts=[...document.scripts].map(x=>x.src).filter(Boolean);
    const app=window.SSCh8AuthoredLessons;
    const model=window.SSContentModel;
    const native=await fetch('./assets/ss-ch8-native.js?live-qa=20261129',{cache:'no-store'}).then(r=>r.text());
    return {scripts,lessons:app?.length,api:typeof model?.authored,hasNativeFix:native.includes('const PREDICT=[')&&native.includes('window.SSContentModel.authored'),hasNavTranslation:native.includes('const namesKo=')&&native.includes('function localizeChrome()')};
   });
   assert.equal(loaded.lessons,8,'Live authored lesson data not deployed');
   assert.equal(loaded.api,'function','Live authored API not deployed');
   assert.ok(loaded.hasNativeFix,'Live Chapter 8 script remains stale');
   assert.ok(loaded.hasNavTranslation,'Published Chapter 8 navigation script has not deployed latest localization');
   for(const lang of ['mixed','en','ko']){
    await page.evaluate(lang=>window.ELSLanguage.set(lang),lang);
    await page.waitForTimeout(140);
    for(let lab=1;lab<=8;lab++){
     await page.evaluate(id=>window.SSChapter8.openExperiment(id),lab);
     await page.waitForTimeout(110);
     const result=await page.evaluate(()=>({
      lab:window.SSChapter8?.currentExperiment,
      heading:document.querySelector('.ss8-stage-predict .ss8-stage-head')?.innerText||'',
      en:document.querySelectorAll('#ss8-predict-question p[lang=en]').length,
      ko:document.querySelectorAll('#ss8-predict-question p[lang=ko]').length,
      enText:[...document.querySelectorAll('#ss8-predict-question p[lang=en]')].map(x=>x.innerText).join(' '),
      koText:[...document.querySelectorAll('#ss8-predict-question p[lang=ko]')].map(x=>x.innerText).join(' '),
      introEn:document.querySelectorAll('#intro [data-ss-authored=en]').length,
      introKo:document.querySelectorAll('#intro [data-ss-authored=ko]').length,
      sidebar:document.querySelector('.ss8-sidebar-title')?.textContent||'',
      menu:document.querySelector('#nav .active .ss8-lab-label strong')?.textContent||'',
      stage:document.querySelector('.ss8-stage-predict .ss8-stage-head > span:last-child')?.textContent||'',
      viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,
     }));
     assert.equal(result.lab,lab,'Selected lesson was reset');
     assert.equal(result.en,lang==='ko'?0:2,'English Predict paragraphs mismatch');
     assert.equal(result.ko,lang==='en'?0:2,'Korean Predict paragraphs mismatch');
     assert.equal(result.introEn>0,lang!=='ko','Introduction language mismatch');
     assert.equal(result.introKo>0,lang!=='en','Introduction Korean mismatch');
     assert.ok(!/[가-힣]/u.test(result.enText),'English paragraph contains Korean');
     if(lang==='en'){
      assert.ok(!/[가-힣]/u.test(result.sidebar+result.menu+result.stage),'English UI contains Korean');
     }
     if(lang==='ko'){
      assert.ok(!/\b(?:LEARNING EXPERIMENTS|Inverse|Signals|Frequency Response|Sensor Smoothing|Two-Sided)\b/i.test(result.sidebar+result.menu),'Korean navigation contains untranslated English words: '+JSON.stringify({sidebar:result.sidebar,menu:result.menu}));
     }
     assert.ok(result.scrollWidth<=result.viewport+6,'Horizontal viewport overflow');
     if(lab===2&&lang==='mixed')assert.ok(result.enText.includes('One algebraic expression')&&!/[가-힣]/u.test(result.enText),'Chapter 8.2 English is mixed or missing: '+JSON.stringify(result.enText.slice(0,180)));
     if(lab===2)await page.screenshot({path:out+'/chapter8-2-'+lang+'-'+width+'.png',fullPage:true});
     passed.push({width,lang,lab});
    }
   }
   assert.deepEqual(errors,[],'Runtime JavaScript errors');
  }catch(e){failures.push({width,error:String(e.message)});try{await page.screenshot({path:out+'/failure-'+width+'.png',fullPage:true})}catch{}}
  finally{await page.close()}
 }
}finally{await browser.close()}
const report={url:base+'chapter8.html',passed:passed.length,failures};
writeFileSync(out+'/report.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
assert.equal(failures.length,0,'Integrated Studio live Chapter 8 verification failed');
