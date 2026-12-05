/* FFT Learning Dashboard browser QA: no fictional evidence, responsive, language, persistence. */
import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
const base=(process.env.SS_TEST_BASE||'http://127.0.0.1:8765').replace(/\/$/,'');
const browser=await chromium.launch({headless:true});
try {
 for(const width of [390,1440])for(const language of ['mixed','en','ko']){
  const page=await browser.newPage({viewport:{width,height:900}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(lang=>{localStorage.setItem('els-language',lang);if(sessionStorage.getItem('fft-qa-initialized')!=='yes'){sessionStorage.removeItem('els-fft-progress-v1');localStorage.removeItem('els-fft-progress-v1');localStorage.removeItem('els-fft-progress-persist-v1');sessionStorage.setItem('fft-qa-initialized','yes')}},language);
  const response=await page.goto(base+'/signals-systems/applications-fft-progress.html',{waitUntil:'load'});
  assert.ok(response?.ok(),'Dashboard HTTP failed');
  await page.locator('.fft-progress-row').first().waitFor();
  assert.equal(await page.locator('.fft-progress-row').count(),6);
  assert.equal(await page.locator('[data-level="transfer-confirmed"]').count(),0,'Untouched lesson received fake mastery');
  await page.evaluate(()=>window.SSFFTProgress.publish({lesson:'01',level:'exploring',evidence:{prediction:true}}));
  await page.waitForFunction(()=>document.querySelector('.fft-progress-row[data-level="exploring"]'));
  await page.evaluate(()=>window.SSFFTProgress.publish({lesson:'03',level:'transfer-confirmed',evidence:{prediction:true,nativeResult:true,reflection:true,transfer:true,measurement:{error:'1e-12'}}}));
  await page.waitForFunction(()=>document.querySelector('.fft-progress-row[data-level="transfer-confirmed"]'));
  assert.equal(await page.locator('[data-level="transfer-confirmed"]').count(),1);
  assert.equal(await page.locator('.fft-progress-metric').count(),3,'All three learning counters must appear');
  assert.match(await page.locator('.fft-progress-metric').first().innerText(),/1/,'Earned milestone not counted');
  assert.equal(await page.locator('#fft-progress-next').getAttribute('data-recommendation'),'new');
  await page.evaluate(()=>window.SSFFTProgress.invalidate('03'));
  await page.waitForFunction(()=>document.querySelector('#fft-progress-next')?.dataset.recommendation==='recheck');
  assert.equal(await page.locator('[data-current-status="needs-recheck"]').count(),1,'No current experiment warning');
  assert.equal(await page.locator('[data-level="transfer-confirmed"]').count(),1,'Historical mastery was unexpectedly removed');
  assert.match(await page.locator('#fft-progress-next a').getAttribute('href'),/applications-dft-fft\.html/);
  await page.evaluate(()=>window.SSFFTProgress.publish({lesson:'03',level:'exploring',evidence:{prediction:true}}));
  await page.waitForFunction(()=>document.querySelector('#fft-progress-next')?.dataset.recommendation==='continue');
  assert.equal(await page.locator('[data-level="transfer-confirmed"]').count(),1,'Restart should preserve prior milestone');
  await page.evaluate(()=>window.SSFFTProgress.publish({lesson:'03',level:'transfer-confirmed',evidence:{nativeResult:true,transfer:true}}));
  await page.waitForFunction(()=>document.querySelector('#fft-progress-next')?.dataset.recommendation==='new');
  assert.equal(await page.locator('[data-current-status="needs-recheck"]').count(),0,'Recheck status did not clear after verification');
  const recommendation=await page.locator('#fft-progress-next').innerText();
  assert.ok(recommendation.length>15,'No next recommended lab');
  // Five supported themes must retain readable, non-overflowing student summary cards.
  for(const theme of ['white-clean','warm-neutral','warm-dark','navy-dark','neutral-dark']){
   await page.evaluate(theme=>{localStorage.setItem('els-theme-v2',theme);document.documentElement.dataset.elsTheme=theme;document.documentElement.dataset.theme=['white-clean','warm-neutral'].includes(theme)?'light':'dark'},theme);
   assert.equal(await page.locator('.fft-progress-metric').count(),3);
   const bg=await page.locator('.fft-progress-metric').first().evaluate(el=>getComputedStyle(el).backgroundColor);
   assert.ok(bg&&bg!=='rgba(0, 0, 0, 0)','Theme has transparent metric background: '+theme);
  }
  const x=await page.evaluate(()=>({documentWidth:document.documentElement.scrollWidth,viewport:innerWidth}));
  assert.ok(x.documentWidth<=x.viewport+3,'Mobile horizontal overflow '+JSON.stringify(x));
  const headline=await page.locator('h1').innerText();
  if(language==='en')assert.doesNotMatch(headline,/[가-힣]/);
  if(language==='ko')assert.match(headline,/[가-힣]/);
  await page.locator('#fft-progress-persist').check();
  assert.equal(await page.evaluate(()=>window.SSFFTProgress.persistent()),true);
  assert.ok(await page.evaluate(()=>localStorage.getItem('els-fft-progress-v1')));
  await page.reload();
  assert.equal(await page.locator('[data-level="transfer-confirmed"]').count(),1,'Opt-in persistence did not survive reload');
  page.once('dialog',d=>d.accept());
  await page.locator('#fft-progress-reset').click();
  assert.equal(await page.locator('[data-level="transfer-confirmed"]').count(),0,'Clear all did not remove saved mastery');
  assert.deepEqual(errors,[],'Unexpected dashboard JS errors');
  await page.close();
 }
 console.log('PASS: FFT dashboard desktop/mobile × 3 languages, evidence, persistence and clear');
}finally{await browser.close()}
