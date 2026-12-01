// Verification target: integrated Studio live Signals & Systems source.
/* Chapter 1-8 in-place language/theme switching and structured Ch8 Predict QA.
 * PR CI verification retains the complete five-theme and three-language matrix. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
const port=8899, external=!!process.env.SS_BASE_URL;
const base=process.env.SS_BASE_URL||'http://127.0.0.1:'+port+'/signals-systems/';
const server=external?null:spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1'],{stdio:'ignore',cwd:new URL('../../',import.meta.url).pathname});
if(server)await new Promise(r=>setTimeout(r,1100));
const browser=await chromium.launch({headless:true});
const out='qa-guided-language-theme';mkdirSync(out,{recursive:true});
const modes=['en','ko','mixed'];
const themes=['white-clean','warm-neutral','neutral-dark','warm-dark','navy-dark'];
const failures=[],checks=[];
try{
 for(let chapter=1;chapter<=8;chapter++){
  const page=await browser.newPage({viewport:{width:390,height:850},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{localStorage.setItem('els-language','mixed');localStorage.setItem('els-theme-v2','neutral-dark');localStorage.setItem('ss-sidebar-collapsed-v1','1')});
  try{
   await page.goto(base+'chapter'+chapter+'.html',{waitUntil:'domcontentloaded',timeout:45000});
   await page.waitForFunction(()=>!!window.ELSLanguage?.get&&!!window.ELSTheme?.get,{timeout:15000});
   await page.waitForTimeout(250);
   const stable=await page.evaluate(()=>({
    href:location.pathname,
    lesson:window.SSGuidedLabContract?.snapshot()?.chapter,
    current8:window.SSChapter8?.currentExperiment||null,
    hash:location.hash
   }));
   assert.equal(stable.lesson,chapter,'Chapter contract missing or wrong');
   if(chapter===8)await page.evaluate(()=>window.SSChapter8.openExperiment(2));
   const themeSurfaces={};
   for(const language of modes){
    await page.evaluate(lang=>window.ELSLanguage.set(lang),language);
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(()=>window.ELSLanguage.get()),language,'Language preference did not change');
    if(chapter===8)assert.equal(await page.evaluate(()=>window.SSChapter8.currentExperiment),2,'Language change reset selected Chapter 8 lesson');
    if(chapter===8){
      const stage=await page.locator('.ss8-stage-predict .ss8-stage-head > span:last-child').innerText();
      assert.ok(language==='en'?stage.startsWith('Predict'):language==='ko'?stage.startsWith('예측'):stage.startsWith('Predict / 예측'),'Predict heading is not localized');
    }
    if(chapter===7){
      for(let lab=1;lab<=7;lab++){
        await page.evaluate(n=>window.SSChapter7.openExperiment(n),lab);
        await page.waitForFunction(({lab,language})=>{
          if(window.SSChapter7?.currentExperiment!==lab)return false;
          const name=document.querySelector('.ss7-stage-change .ss7-stage-head > span:last-child');
          const label=document.querySelector('#controls .control > label');
          if(!name||!label)return false;
          return language==='ko'?name.textContent.includes('변경')&&/[가-힣]/.test(label.textContent):
            language==='en'?name.textContent.includes('Change')&&!/[가-힣]/.test(name.textContent+label.textContent):
            name.textContent.includes('Change')&&name.textContent.includes('변경')&&/[가-힣]/.test(label.textContent);
        },{lab,language},{timeout:7000});
        const details=await page.evaluate(()=>({
          controls:[...document.querySelectorAll('#controls .control > label')].map(e=>e.textContent),
          heading:document.querySelector('.ss7-stage-change .ss7-stage-head')?.textContent,
          plotCount:document.querySelectorAll('#plots svg').length,
          sliderValues:[...document.querySelectorAll('#controls input[type=range]')].map(x=>x.value)
        }));
        assert.ok(details.controls.length>0&&details.plotCount>0,'Ch7 lab '+lab+' controls or plots missing');
        if(lab===1){
          const sampling=await page.evaluate(()=>{
            const card=document.querySelector('.ss7-sampling-concepts');
            return {visible:!!card&&getComputedStyle(card).display!=='none',
              metrics:card?.querySelector('.ss7-sampling-metrics')?.textContent||''};
          });
          assert.ok(sampling.visible,'Chapter 7.1 sampling card hidden in '+language+' mode');
          assert.ok(sampling.metrics.includes('Ω = '),'Chapter 7.1 sampling metrics missing in '+language+' mode');
        }

        assert.ok(details.sliderValues.every(x=>Number.isFinite(Number(x))),'Ch7 lab '+lab+' slider state broken');
        if(language==='ko')assert.ok(details.controls.every(x=>/[가-힣]/.test(x)),'Ch7 lab '+lab+' untranslated control label');
        if(language==='en')assert.ok(details.controls.every(x=>!/[가-힣]/.test(x)),'Ch7 lab '+lab+' Korean label leaked');
        checks.push({chapter,language,lab,kind:'detail-control-localization'});
      }
      await page.evaluate(()=>window.SSChapter7.openExperiment(1));
    }
    assert.equal(await page.evaluate(()=>window.SSGuidedLabContract?.snapshot()?.chapter),chapter,'Chapter changed with language');
    if(chapter===8){
      for(let lab=1;lab<=8;lab++){
       await page.evaluate(id=>window.SSChapter8.openExperiment(id),lab);
       await page.waitForTimeout(80);
       await page.waitForFunction(id=>!!document.querySelector('#ss8-predict-question .ss8-predict-background')&&window.SSChapter8?.currentExperiment===id,lab,{timeout:5000});
       const data=await page.evaluate(()=>({
        en:document.querySelectorAll('#ss8-predict-question .ss8-predict-background p[lang=en],#ss8-predict-question .ss8-predict-task p[lang=en]').length,
        ko:document.querySelectorAll('#ss8-predict-question .ss8-predict-background p[lang=ko],#ss8-predict-question .ss8-predict-task p[lang=ko]').length,
        background:document.querySelector('.ss8-predict-background')?.innerText||'',
        lesson:window.SSChapter8.currentExperiment
       }));
       assert.equal(data.en,language==='ko'?0:2,'English paragraph count, chapter 8 lab '+lab);
       assert.equal(data.ko,language==='en'?0:2,'Korean paragraph count, chapter 8 lab '+lab);
       assert.equal(data.lesson,lab,'Lab changed unexpectedly');
       assert.ok(data.background.length>40,'Predict background empty');
       const sections=await page.evaluate(()=>{
        const selectors=['#intro','#reading','#step-content','#check-q','#check-a','#insight'];
        return selectors.map(selector=>{
         const root=document.querySelector(selector);
         const en=root?.querySelectorAll('[data-ss-authored=en]').length||0;
         const ko=root?.querySelectorAll('[data-ss-authored=ko]').length||0;
         const english=[...(root?.querySelectorAll('[data-ss-authored=en]')||[])].map(x=>x.textContent).join(' ');
         return {selector,en,ko,english,raw:root?.textContent?.slice(0,150)||''};
        });
       });
       for(const section of sections){
        assert.ok(section.raw.length>0,section.selector+' is empty for lab '+lab);
        assert.ok(section.en>0||language==='ko',section.selector+' missing English authored copy');
        assert.ok(section.ko>0||language==='en',section.selector+' missing Korean authored copy');
        assert.equal(section.en>0,language!=='ko',section.selector+' English mode mismatch');
        assert.equal(section.ko>0,language!=='en',section.selector+' Korean mode mismatch');
        assert.ok(!/[가-힣]/.test(section.english),section.selector+' English copy contains Korean');
       }
       checks.push({chapter,language,lab,kind:'all-content'});
      }
      await page.evaluate(()=>window.SSChapter8.openExperiment(2));
     }
    for(const theme of themes){
      await page.evaluate(value=>window.ELSTheme.set(value),theme);
      await page.waitForTimeout(65);
      const values=await page.evaluate(()=>({
       lang:window.ELSLanguage.get(),
       theme:window.ELSTheme.get(),
       dataset:document.documentElement.dataset.elsTheme,
       bg:getComputedStyle(document.body).backgroundColor,
       surface:getComputedStyle(document.documentElement).getPropertyValue('--els-surface').trim(),
       chapter:window.SSGuidedLabContract?.snapshot()?.chapter,
       lab:window.SSChapter8?.currentExperiment||null
      }));
      assert.equal(values.lang,language,'Theme change reset language');
      assert.equal(values.theme,theme,'Theme API did not switch');
      assert.equal(values.dataset,theme,'DOM theme did not switch');
      assert.equal(values.chapter,chapter,'Theme change changed chapter');
      if(chapter===8)assert.equal(values.lab,2,'Theme change reset active Chapter 8 lab');
      if(language==='en')themeSurfaces[theme]=values.surface;
      checks.push({chapter,language,theme,kind:'theme'});
    }
   }
   assert.ok(themeSurfaces['white-clean']&&themeSurfaces['neutral-dark'],'Theme surface tokens absent');
   assert.notEqual(themeSurfaces['white-clean'],themeSurfaces['neutral-dark'],'Light/dark theme surface did not visibly change');
   assert.deepEqual(errors,[],'Page errors');
  }catch(e){
   failures.push({chapter,message:e.message});
   try{await page.screenshot({path:out+'/chapter'+chapter+'-failure.png',fullPage:true})}catch{}
  }finally{await page.close()}
 }
}finally{await browser.close();if(server)server.kill()}
const report={checks:checks.length,failed:failures.length,failures};
writeFileSync(out+'/report.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
assert.equal(failures.length,0,'Language/theme regression failed');
