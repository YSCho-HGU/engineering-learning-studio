import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import fs from 'node:fs';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const base='http://127.0.0.1:8765/signals-systems';
const cases=[{ch:2,target:1},{ch:3,target:2},{ch:6,target:0}];
let count=0;
try{
 for(const {ch,target} of cases)for(const language of ['en','ko','mixed'])for(const width of [390,1366]){
  const page=await browser.newPage({viewport:{width,height:844}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(l=>localStorage.setItem('els-language',l),language);
  await page.goto(base+'/chapter'+ch+'.html',{waitUntil:'domcontentloaded'});
  await page.locator('[data-nav]').nth(target).evaluate(el=>el.click());
  await page.locator('[data-ss-ref-guide="predict"]').waitFor({timeout:12000});
  await page.locator('[data-ss-ref-guide="review"] input[type=radio]').first().waitFor();
  const cards=await page.locator('[data-ss-ref-guide]').count();
  assert.equal(cards,2,'exactly two learning cards');
  const before=await page.locator('[data-ss-ref-guide="review"]').innerText();
  if(language==='en')assert.equal(/[가-힣]/.test(before),false,'English-only review');
  if(language==='ko')assert.equal(/[가-힣]/.test(before),true,'Korean review');
  const stateBefore=await page.evaluate(()=>JSON.stringify(window.__visualLab?.state||window.__dtftApp?.state));
  await page.locator('[data-ss-ref-guide="review"] input[name="ss-ref-'+ch+'"][value="1"]').check();
  assert.equal(await page.locator('[data-ss-ref-guide="review"] .ss-ref-feedback').isVisible(),true);
  const transfer=page.locator('[data-ss-ref-guide="review"] .ss-ref-transfer');
  assert.equal(await transfer.count(),1,'transfer question is present');
  const correct={2:1,3:0,6:1}[ch];
  await transfer.locator('input[value="'+(correct===2?0:2)+'"]').check();
  const wrongFeedback=await transfer.locator('.ss-ref-transfer-feedback').innerText();
  assert.ok(wrongFeedback.length>8,'hint appears for wrong transfer answer');
  await transfer.locator('input[value="'+correct+'"]').check();
  const correctFeedback=await transfer.locator('.ss-ref-transfer-feedback').innerText();
  assert.notEqual(correctFeedback,wrongFeedback,'feedback changes after correction');
  const verification=page.locator('[data-ss-transfer-plot]');
  await verification.waitFor({timeout:5000});
  assert.equal(await verification.locator('svg[role="img"]').count(),ch===2?2:1,'computed transfer SVG present');
  assert.ok((await verification.locator('svg polyline,svg circle').count())>0,'graph has plotted numerical data');
  await verification.locator('button[data-transfer-view="a"]').click();
  assert.equal(await verification.locator('button[data-transfer-view="a"]').getAttribute('aria-pressed'),'true');
  await verification.locator('button[data-transfer-view="b"]').click();
  assert.equal(await verification.locator('button[data-transfer-view="b"]').getAttribute('aria-pressed'),'true');
  await verification.locator('button[data-transfer-view="compare"]').click();
  assert.equal(await verification.locator('button[data-transfer-view="compare"]').getAttribute('aria-pressed'),'true');
  assert.ok((await verification.innerText()).length>45,'verification explains comparison');
  assert.equal(await page.evaluate(()=>JSON.stringify(window.__visualLab?.state||window.__dtftApp?.state)),stateBefore,'Transfer must not alter original lab controls');
  if(width===390){
    fs.mkdirSync('qa-screenshots',{recursive:true});
    await verification.screenshot({path:'qa-screenshots/transfer-ch'+ch+'-'+language+'-390.png'});
  }
  if(ch===2){
    assert.ok((await verification.innerText()).includes(language==='ko'?'가로축 k':'horizontal axis k') || language==='mixed','product axis k must be explained');
    assert.ok((await verification.innerText()).includes(language==='ko'?'가로축 n':'horizontal axis n') || language==='mixed','output axis n must be explained');
    assert.equal(await verification.locator('svg:not([hidden])').count(),2,'two separate convolution panels');
  }
  if(language==='en')assert.equal(/[가-힣]/.test(await verification.innerText()),false,'English-only verification');
  if(language==='ko')assert.ok(/[가-힣]/.test(await verification.innerText()),'Korean verification');
  if(language==='en')assert.equal(/[가-힣]/.test(correctFeedback),false,'English transfer feedback');
  if(language==='ko')assert.equal(/[가-힣]/.test(correctFeedback),true,'Korean transfer feedback');
  const result=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,active:window.SSReferenceGuidedLab?.lesson,plots:document.querySelectorAll('.charts canvas').length}));
  assert.ok(result.overflow<13,'no horizontal overflow');
  assert.ok(result.plots>0,'plots still exist');
  assert.equal(errors.length,0,'no page errors');
  await page.close();count++;
 }
 console.log('Reference Guided Labs: '+count+' browser cases passed');
}finally{await browser.close()}
