/* Regression for Chapter 6 dynamically updated bilingual explanation.
 * Check mixed/English/Korean modes and changes without a reload. */
import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';

const base=process.env.SS_TEST_BASE||'http://127.0.0.1:8765';
const browser=await chromium.launch({headless:true});
try{
 for(const width of [390,1280]){
  const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
  await page.addInitScript(()=>localStorage.setItem('els-language','mixed'));
  try{
   const response=await page.goto(base+'/signals-systems/chapter6.html',{waitUntil:'domcontentloaded',timeout:30000});
   assert.equal(response?.status(),200);
   const panel=page.locator('#ss6-live-explanation');
   await panel.locator('p[data-ss-authored="ko"]').waitFor({state:'visible',timeout:16000});
   const snapshot=()=>page.evaluate(()=>{
    const panel=document.querySelector('#ss6-live-explanation');
    return [...(panel?.querySelectorAll('p')||[])].map(p=>({lang:p.lang,authored:p.dataset.ssAuthored,text:p.textContent.trim()}));
   });
   async function check(mode,expected){
    await page.evaluate(lang=>window.ELSLanguage.set(lang),mode);
    await page.waitForFunction(n=>document.querySelectorAll('#ss6-live-explanation p').length===n,expected);
    const paragraphs=await snapshot();
    assert.equal(paragraphs.length,expected,'Paragraph count '+mode);
    assert.deepEqual(paragraphs.map(p=>p.lang),mode==='mixed'?['en','ko']:[mode]);
    for(const p of paragraphs){
      assert.equal(p.authored,p.lang,'Do not feed an authored paragraph back into generic localization');
      assert.doesNotMatch(p.text,/x\(t\)x\(t\)|x\[n\]x\[n\]/,'No duplicated math tokens');
      assert.equal(p.text.split('Ideal low-pass reconstruction yields').length<=2,true);
      if(p.lang==='en') {
       assert.match(p.text,/continuous-time cosine is sampled at/);
       assert.doesNotMatch(p.text,/[가-힣]/);
      }else{
       assert.match(p.text,/현재 연속시간 코사인 신호의 주파수는/);
       assert.match(p.text,/저역통과 복원 주파수는/);
       assert.doesNotMatch(p.text,/A [0-9]+ Hz continuous-time cosine|Ideal low-pass/);
       assert.equal((p.text.match(/저역통과 복원 주파수는/g)||[]).length,1,'Korean statement must not repeat');
      }
    }
   }
   await check('mixed',2);
   await check('en',1);
   await check('ko',1);
   await check('mixed',2);
   const controls=page.locator('.ss6-step-controls input[type="range"]');
   if(await controls.count()){
    await controls.first().evaluate(el=>{el.value=String(Number(el.min)+Number(el.step||1));el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));});
    await check('mixed',2);
   }
   console.log('PASS Ch6 bilingual live explanation',width,'px, all language states');
  }finally{await page.close();}
 }
}finally{await browser.close()}
