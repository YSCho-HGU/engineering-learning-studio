import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const base='http://127.0.0.1:8765/signals-systems';
const counts={1:9,2:9,3:7},skip={1:[],2:[1],3:[2]},correct={
1:[1,2,1,0,1,1,1,1,1],
2:[1,null,1,0,1,0,1,0,1],
3:[1,1,null,0,2,0,2]
};
let n=0;
try{
 for(const ch of [1,2,3])for(const lang of ['en','ko','mixed'])for(const width of [390,1366]){
  const page=await browser.newPage({viewport:{width,height:844}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(l=>localStorage.setItem('els-language',l),lang);
  await page.goto(base+'/chapter'+ch+'.html',{waitUntil:'domcontentloaded'});
  await page.locator(ch===1?'#nav [data-exp]':'[data-nav]').first().waitFor({timeout:12000});
  for(let i=0;i<counts[ch];i++){
   if(skip[ch].includes(i))continue;
   const nav=page.locator(ch===1?'#nav [data-exp]':'[data-nav]').nth(i);
   await nav.evaluate(el=>el.click());
   await page.locator('[data-ss-wave1="review"]').waitFor({timeout:6000});
   await page.waitForFunction(index=>document.querySelector('[data-ss-wave1="review"]')?.dataset.lesson===String(index),i);
   assert.equal(await page.locator('[data-ss-wave1]').count(),2,'Wave 1 must add exactly two cards');
   const review=page.locator('[data-ss-wave1="review"]');
   const body=await review.innerText();
   if(lang==='en')assert.ok(!/[가-힣]/.test(body),'English-only');
   if(lang==='ko')assert.ok(/[가-힣]/.test(body),'Korean');
   const values=await review.locator('input[type=radio]').count();
   assert.equal(values,3,'Three choices');
   await review.locator('input[value="'+correct[ch][i]+'"]').check();
   const feedback=await review.locator('.ss-wave1-feedback').innerText();
   assert.ok(feedback.length>20,'Specific feedback rendered');
   if(lang==='en')assert.ok(!/[가-힣]/.test(feedback),'English feedback');
   if(lang==='ko')assert.ok(/[가-힣]/.test(feedback),'Korean feedback');
   const state=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,plots:document.querySelectorAll('canvas').length}));
   assert.ok(state.plots>0,'Original plots preserved');
   assert.ok(state.overflow<13,'No page horizontal overflow');
   n++;
  }
  assert.deepEqual(errors,[],'No browser exceptions');
  await page.close();
 }
 console.log('Wave 1 Guided Lab: '+n+' cases passed (23 lessons × 3 locales × 2 widths)');
}finally{await browser.close()}
