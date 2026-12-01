/* Chapter 1-8 multilingual content audit and Chapter 6 core theory regression.
 * Untrusted postprocessed text must not multiply formulas or Korean fragments. */
import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';

const base=process.env.SS_TEST_BASE||'http://127.0.0.1:8765';
const nav={1:'#nav [data-exp]',2:'[data-nav]',3:'[data-nav]',4:'[data-nav]',5:'#tabs [data-lab]',6:'[data-nav]',7:'#ss7-lesson-nav button',8:'#nav [data-exp]'};
const browser=await chromium.launch({headless:true});
const findings=[],records=[];
await mkdir('qa/ss-bilingual',{recursive:true});
const suspect=/(x\(t\)){2,}|(x\[n\]){2,}|(cycles\/sample){2,}|(?:핵심 이론\s*·\s*){2,}|(?:Normalized discrete-time frequency\s*·\s*){2,}/i;
try{
 for(const ch of [1,2,3,4,5,6,7,8]){
  const page=await browser.newPage({viewport:{width:1280,height:820}});
  const errors=[];page.on('pageerror',err=>errors.push(err.message));
  await page.addInitScript(()=>localStorage.setItem('els-language','mixed'));
  try{
   const response=await page.goto(base+'/signals-systems/chapter'+ch+'.html',{waitUntil:'domcontentloaded',timeout:30000});
   assert.equal(response?.status(),200,'chapter '+ch);
   await page.locator(nav[ch]).first().waitFor({state:'attached',timeout:15000});
   for(const mode of ['mixed','en','ko']){
    await page.evaluate(m=>window.ELSLanguage?.set?.(m),mode);
    await page.waitForTimeout(140);
    const state=await page.evaluate(()=>{
      const root=document.querySelector('.ss-layout-root')||document.querySelector('main');
      const text=root?.innerText||'';
      const authored=[...root.querySelectorAll('[data-ss-authored="en"],[data-ss-authored="ko"]')]
        .filter(el=>el.getBoundingClientRect().width>0)
        .map(el=>({lang:el.getAttribute('data-ss-authored'),text:el.textContent||''}));
      return {text,authored,overflow:document.documentElement.scrollWidth-innerWidth};
    });
    const issue=suspect.exec(state.text);
    if(issue)findings.push({chapter:ch,mode,reason:'duplicated-math-or-theory-token',excerpt:state.text.slice(Math.max(0,issue.index-60),issue.index+140)});
    if(state.authored.some(x=>x.lang==='en'&&/[가-힣]/.test(x.text)))findings.push({chapter:ch,mode,reason:'Korean in authored English'});
    if(state.authored.some(x=>x.lang==='ko'&&/^(?:The current|Sampling converts|Core theory)\b/.test(x.text)))findings.push({chapter:ch,mode,reason:'English in authored Korean'});
    if(ch===6){
     const details=await page.evaluate(()=>{
      const theory=document.querySelector('#ss6-core-theory');
      const heading=theory?.querySelector('#ss6-theory-title');
      const lead=[...(theory?.querySelectorAll('.ss6-theory-heading > p[data-ss-authored]')||[])];
      const title=document.querySelector('.ss6-lesson-title');
      const purpose=document.querySelector('.ss6-lesson-purpose');
      const cards=[...document.querySelectorAll('.ss6-theory-item')].map(card=>({
       title:[...card.querySelectorAll('h4 > [data-ss-authored]')].map(x=>x.lang),
       description:[...card.querySelectorAll('p[data-ss-authored]')].map(x=>({lang:x.lang,text:x.textContent}))
      }));
      return {heading:heading?.textContent||'',title:title?.textContent||'',
        titleLanguages:[...(title?.querySelectorAll('[data-ss-authored]')||[])].map(x=>x.lang),
        paragraphLanguages:lead.map(x=>x.lang),
        paragraphText:lead.map(x=>x.textContent),
        purposeLanguages:[...(purpose?.querySelectorAll('[data-ss-authored]')||[])].map(x=>x.lang),cards};
     });
     const expected=mode==='mixed'?['en','ko']:[mode];
     try {
      assert.deepEqual(details.paragraphLanguages,expected,'Ch6 theory paragraph languages');
      assert.deepEqual(details.titleLanguages,expected,'Ch6 overview title languages');
      assert.deepEqual(details.purposeLanguages,expected,'Ch6 overview goal languages');
      assert.equal(details.cards.length,3,'Three theory cards A/B/C');
      for(const card of details.cards){
       assert.deepEqual(card.title,expected,'Theory card title language sequence');
       assert.deepEqual(card.description.map(x=>x.lang),expected,'Theory card paragraph language sequence');
       for(const entry of card.description){
        assert.ok(entry.text.length>20,'Unfragmented description text');
        assert.doesNotMatch(entry.text,/\\bto\\s+[^.]*[가-힣]|[가-힣]\\s+The\\s/,'Mixed language fragments');
       }
      }
      assert.equal((details.title.match(/01/g)||[]).length,1,'Ch6 lesson number once');
      if(mode==='mixed'){
       assert.ok(details.paragraphText[0].includes('cycles/sample or rad/sample'),'English phrase remains one continuous authored sentence');
       assert.ok(details.paragraphText[1].includes('cycles/sample 또는 rad/sample'),'Korean sentence remains complete');
       assert.equal(details.paragraphText[0].includes('\n'),false,'No injected linebreak inside English explanation');
      }
     }catch(error){findings.push({chapter:ch,mode,reason:error.message,details});}
    }
    records.push({chapter:ch,mode,authored:state.authored.length,overflow:state.overflow});
   }
   if(errors.length)findings.push({chapter:ch,reason:'pageerror',errors:errors.slice(0,5)});
  }catch(error){findings.push({chapter:ch,reason:error.message})}
  finally{await page.close()}
 }
}finally{await browser.close()}
await writeFile('qa/ss-bilingual/audit.json',JSON.stringify({records,findings},null,2));
for(const finding of findings.slice(0,40))console.error('BILINGUAL AUDIT FAIL',JSON.stringify(finding).slice(0,1300));
console.log('Chapter 1-8 bilingual audit:',records.length,'language states,',findings.length,'issues');
assert.equal(findings.length,0,'Bilingual chapter regression');
