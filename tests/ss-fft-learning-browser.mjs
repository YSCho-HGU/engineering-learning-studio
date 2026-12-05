/* Part C FFT educational journey: 7 lessons × 3 languages × desktop/mobile
 * plus the theory guide in three languages at two widths.
 * Run with local server at 8765 or specify SS_TEST_BASE (site root).
 */
import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
import {mkdirSync,writeFileSync} from 'node:fs';
const base=(process.env.SS_TEST_BASE||'http://127.0.0.1:8765').replace(/\/$/,'');
const lessons=[
 {key:'samples',page:'applications-fft-lab.html',act:{click:'#fft-run'}},
 {key:'resolution',page:'applications-fft-resolution.html',act:{select:'#fft-r-n',value:'128'}},
 {key:'algorithm',page:'applications-dft-fft.html',act:{click:'#same-run'}},
 {key:'dtmf',page:'applications-fft-dtmf.html',act:{click:'#dtmf-fft'}},
 {key:'fingerprint',page:'applications-fft-sound-fingerprint.html',act:{click:'#finger-reset'}},
 {key:'upload',page:'applications-fft-upload.html',act:{click:'#fft-upload-demo'}},
 {key:'image',page:'applications-fft-image.html',act:{click:'#image-reset'}}
];
const output='tests/screenshots/fft-learning';
mkdirSync(output,{recursive:true});
const results=[],failures=[];
const browser=await chromium.launch({headless:true});
async function checkLayout(page,labels){
 return page.evaluate(selectors=>selectors.map(selector=>{
  const el=document.querySelector(selector);
  if(!el)return{selector,missing:true};
  const box=el.getBoundingClientRect();
  const left=box.left,right=box.right,width=box.width;
  const parent=el.parentElement?.getBoundingClientRect();
  return {selector,left,right,width,overflow:left< -5||right>innerWidth+5||width>(parent?.width||width)+8};
 }),labels);
}
try{
 for(const width of [1440,390])for(const language of ['mixed','en','ko']){
  for(const lesson of lessons){
   const meta={type:'lab',lesson:lesson.key,language,width};
   const page=await browser.newPage({viewport:{width,height:920},reducedMotion:'reduce'});
   const pageErrors=[];page.on('pageerror',e=>pageErrors.push(e.message));
   try{
    await page.addInitScript(l=>localStorage.setItem('els-language',l),language);
    const response=await page.goto(base+'/signals-systems/'+lesson.page,{waitUntil:'load',timeout:50000});
    assert.ok(response?.ok(),'Page HTTP '+response?.status());
    // FFT 01/02 use independent discovery rather than the old common study bridge.
    if(lesson.key==='samples'||lesson.key==='resolution'){
     const isSample=lesson.key==='samples';
     const container=page.locator(isSample?'.fft01-journey':'.fft02-journey');
     await container.waitFor({state:'visible',timeout:17000});
     assert.equal(await page.locator('#ss-fft-path-top').count(),0,
      'Legacy study bridge must not duplicate the new independent learning path');
     if(isSample){
      assert.equal(await page.locator('#fft-time-plot').isVisible(),false);
      await page.locator('#fft01-answer').selectOption('1');
      await page.locator('.fft01-verify').click();
      await page.locator('.fft01-next').click();
      for(const value of ['3','1500','3000','3,7']){
       await page.locator('.fft01-experiment').click();
       await page.locator('#fft01-answer').fill(value);
       await page.locator('.fft01-verify').click();
       assert.equal(await page.locator('.fft01-next').isVisible(),true,'FFT01 evidence verified');
       await page.locator('.fft01-next').click();
      }
      assert.match(await page.locator('#fft01-feedback').innerText(),/Completed|완료/);
     }else{
      assert.equal(await page.locator('#fft-r-spectrum').isVisible(),false);
      for(let step=0;step<3;step++){
       await page.locator('.fft02-choice').selectOption('0');
       await page.getByRole('button',{name:/Submit prediction|예측 제출/}).click();
       assert.equal(await page.locator('.ss-fft-r-results').isVisible(),true);
       const change=[
        /Increase observed N|관측 표본 N/,
        /Move the tone off-bin|정현파를 Bin/,
        /Add 4×|4배 Zero-padding/
       ][step];
       await page.getByRole('button',{name:change}).click();
       if(step===1)await page.getByRole('button',{name:/Apply Hann|Hann 창 적용/}).click();
       assert.equal(await page.locator('#fft02-comparison .fft02-compare-card').count(),
        step===1?3:2,'FFT02 computed Before/After evidence');
       await page.getByRole('button',{name:/I observed both|두 결과를 관찰/}).click();
       await page.locator('.fft02-choice').selectOption('0');
       await page.getByRole('button',{name:/Check my explanation|내 설명 확인/}).click();
       await page.getByRole('button',{name:/Continue to next discovery|다음 발견|Finish FFT 02|FFT 02 완료/}).click();
      }
      assert.ok(await page.getByRole('link',{name:/FFT 03|DFT vs FFT/}).count());
     }
     const visible=await container.innerText();
     if(language==='en')assert.doesNotMatch(visible,/[가-힣]/,'Korean in English discovery');
     if(language==='ko')assert.match(visible,/[가-힣]/,'Korean discovery missing');
     if(language==='mixed'){assert.match(visible,/[가-힣]/);assert.match(visible,/[A-Za-z]{4}/)}
     const layout=await checkLayout(page,[isSample?'.fft01-journey':'.fft02-journey']);
     assert.ok(layout.every(x=>!x.missing&&!x.overflow),'Modern journey overflow: '+JSON.stringify(layout));
     assert.deepEqual(pageErrors.slice(0,3),[],'Unexpected modern discovery JS error');
     results.push({...meta,result:'pass',rendered:'guided'});
     continue;
    }
    if(lesson.key==='dtmf'){
     const inquiry=page.locator('#dtmf-learning');
     await inquiry.waitFor({state:'visible',timeout:17000});
     assert.equal(await page.locator('#ss-fft-path-top').count(),0,'Duplicate generic DTMF study bridge');
     assert.equal(await page.locator('#dtmf-spectrum').isVisible(),false,'FFT results should begin hidden');
     await page.locator('#dtmf-prediction').selectOption('two');
     await page.locator('#dtmf-prediction-check').click();
     assert.equal(await page.locator('#dtmf-prediction-feedback').getAttribute('data-result'),'correct');
     await page.locator('#dtmf-fft').click();
     assert.equal(await page.locator('#dtmf-spectrum').isVisible(),true,'DTMF FFT spectrum absent');
     const pair=await page.evaluate(()=>window.SSDTMF.tones(window.SSDTMF.result.decoded));
     await page.locator('#dtmf-evidence-low').selectOption(String(pair.low));
     await page.locator('#dtmf-evidence-high').selectOption(String(pair.high));
     await page.locator('#dtmf-evidence-check').click();
     assert.equal(await page.locator('#dtmf-evidence-feedback').getAttribute('data-result'),'correct');
     await page.locator('#dtmf-keypad [data-digit="'+pair.key+'"]').click();
     await page.locator('#dtmf-check').click();
     assert.equal(await page.locator('#dtmf-feedback').getAttribute('data-result'),'correct');
     await page.locator('.ss-dtmf-options summary').click(); // Open optional FFT settings before interacting.
     await page.locator('#dtmf-window').selectOption('rect');
     await page.locator('#dtmf-fft-n').selectOption('512');
     await page.locator('#dtmf-restore').click();
     assert.equal(await page.locator('#dtmf-window').inputValue(),'hann');
     assert.equal(await page.locator('#dtmf-fft-n').inputValue(),'2048');
     assert.equal(await page.locator('#dtmf-spectrum').isVisible(),false,'Restored FFT should clear stale evidence');
     const content=await inquiry.innerText();
     if(language==='ko')assert.match(content,/[가-힣]/);
     if(language==='en')assert.doesNotMatch(content,/[가-힣]/);
     if(language==='mixed'){assert.match(content,/[가-힣]/);assert.match(content,/[A-Za-z]{4}/)}
     const layout=await checkLayout(page,['#dtmf-learning','#dtmf-spectrum-panel','#dtmf-decode']);
     assert.ok(layout.every(x=>!x.missing&&!x.overflow),'DTMF discovery overflow: '+JSON.stringify(layout));
     assert.deepEqual(pageErrors.slice(0,3),[]);
     results.push({...meta,result:'pass',rendered:'dtmf-guided'});
     continue;
    }
    if(lesson.key==='image'){
     await page.waitForSelector('#image-prediction',{timeout:17000});
     assert.equal(await page.locator('#ss-fft-path-top,#ss-fft-path-bridge').count(),0,'FFT07 must avoid duplicate generic Guided Lab');
     assert.equal(await page.locator('.ss-image-stage').count(),4,'FFT07 native discovery must retain four stages');
     assert.equal(await page.locator('#image-prediction').count(),1,'FFT07 should have one prediction');
     const title=await page.locator('#image-question').innerText();
     if(language==='en')assert.doesNotMatch(title,/[가-힣]/,'Image Korean leaked into English');
     if(language==='ko')assert.match(title,/[가-힣]/,'Image Korean translation missing');
     if(language==='mixed'){assert.match(title,/[가-힣]/);assert.match(title,/[A-Za-z]{4}/);}
     assert.ok(await page.locator('#image-begin').isDisabled(),'Prediction must come before reveal');
     await page.locator('#image-prediction').selectOption('a');
     await page.locator('#image-begin').click();
     assert.equal(await page.locator('.ss-image-results').getAttribute('data-awaiting-prediction'),'false');
     const layout=await checkLayout(page,['.ss-image-preflight','.ss-image-views']);
     assert.ok(layout.every(x=>!x.missing&&!x.overflow),'FFT07 native flow overflow: '+JSON.stringify(layout));
     assert.deepEqual(pageErrors.slice(0,3),[],'Native image page errors');
     results.push({...meta,result:'pass',rendered:'native-four-stage'});
     continue;
    }
    await page.waitForSelector('#ss-fft-path-top',{timeout:17000});
    await page.waitForSelector('#ss-fft-path-bridge',{timeout:17000});
    const theory=page.locator('#ss-fft-path-top .ss-fft-path-theory');
    const href=await theory.getAttribute('href');
    assert.match(href,/applications-fft-theory\.html#/,'theory deep link missing');
    assert.equal(await theory.getAttribute('target'),'_blank');
    const prediction=page.locator('#ss-fft-path-top .ss-fft-path-select');
    const transfer=page.locator('#ss-fft-path-bridge select.ss-fft-path-select');
    await prediction.selectOption('0');
    if(lesson.key==='fingerprint'){
     await page.locator('#finger-guess').selectOption('piano');
     await page.locator('#finger-guess-check').click();
     assert.equal(await page.locator('#finger-spectrum').isVisible(),true,'Sound spectrum must be unlocked by an actual sound hypothesis');
    }else if(lesson.act.click)await page.locator(lesson.act.click).click();
    if(lesson.act.select)await page.locator(lesson.act.select).selectOption(lesson.act.value);
    await page.waitForFunction(()=>window.SSFFTStudyPath?.getState().touched>0,null,{timeout:10000});
    await transfer.selectOption('0');
    if(['algorithm','fingerprint','upload'].includes(lesson.key)){
     const check=page.locator('#ss-fft-path-bridge .ss-fft-path-apply').last().locator('.ss-fft-path-check');
     await check.click();
     assert.notEqual(await page.locator('#ss-fft-path-bridge .ss-fft-path-apply').last().locator('.ss-fft-path-feedback').getAttribute('data-status'),'correct',
      'A control click alone must not verify the lesson');
     const observed=page.locator('#ss-fft-path-bridge [data-fft-path-observation-status]');
     await observed.locator('..').locator('button').click();
     assert.match(await observed.innerText(),/Observation recorded|관찰을 기록/,'Native evidence observation was not confirmed');
     await check.click();
     assert.notEqual(await page.locator('#ss-fft-path-bridge .ss-fft-path-apply').last().locator('.ss-fft-path-feedback').getAttribute('data-status'),'correct',
      'Observation alone must not verify a student explanation');
     await page.locator('[data-fft-path-explanation]').fill('I changed a setting and the graph looks interesting but I cannot explain why.');
     await check.click();
     assert.notEqual(await check.locator('..').locator('.ss-fft-path-feedback').getAttribute('data-status'),'correct',
      'Generic unsupported prose must not pass the evidence rubric');
     const backed=await page.evaluate(key=>{
      if(key==='algorithm'){
       const error=document.querySelector('#same-error')?.textContent||'';
       return 'Direct DFT and FFT give the same complex coefficients. The measured maximum error is '+error+'; this small numerical error arises from finite precision rounding.';
      }
      if(key==='fingerprint'){
       const f0=document.querySelector('#finger-note')?.value;
       return 'At f0 = '+f0+' Hz, the harmonic peaks have different relative amplitudes, so the sound timbre differs although the fundamental pitch stays fixed.';
      }
      const stats=[...document.querySelectorAll('#fft-upload-stats .ss-fft-upload-stat strong')].map(e=>e.textContent.trim());
      return 'The FFT peak frequency is '+stats[2]+', with bin '+stats[5]+'. The sampling rate metadata determines whether Hz or cycles/sample units are justified.';
     },lesson.key);
     await page.locator('[data-fft-path-explanation]').fill(backed);
     await check.click();
     assert.match(await page.locator('[data-fft-path-reflection-feedback]').innerText(),/✓/,'Reflection rubric did not show evidence checks');
    }else{
     await page.locator('#ss-fft-path-bridge .ss-fft-path-check').click();
    }
    await page.waitForFunction(()=>document.querySelector('#ss-fft-path-bridge .ss-fft-path-apply:last-child .ss-fft-path-feedback')?.dataset.status==='correct',null,{timeout:9000});
    await page.waitForTimeout(150);
    const text=(await page.locator('#ss-fft-path-top').innerText())+'\n'+(await page.locator('#ss-fft-path-bridge').innerText());
    if(language==='en')assert.doesNotMatch(text,/[가-힣]/,'Korean leaked into English lesson');
    if(language==='ko')assert.match(text,/[가-힣]/,'Korean explanation missing');
    if(language==='mixed'){assert.match(text,/[가-힣]/);assert.match(text,/[a-zA-Z]{4}/)}
    const math=page.locator('#ss-fft-path-bridge [data-fft-path-math]');
    const sourceMath=await math.getAttribute('data-tex');
    assert.ok(sourceMath?.length>8,'Current-value math not generated');
    assert.doesNotMatch(sourceMath,/NaN|Infinity|undefined/);
    const rendered=await math.getAttribute('data-rendered');
    if(await page.evaluate(()=>!!window.katex?.render))assert.equal(rendered,'katex','KaTeX not rendered');
    const observations=(await page.locator('#ss-fft-path-bridge [data-fft-path-evidence]').innerText()).trim();
    assert.ok(observations.length>10,'No observable native evidence');
    const layout=await checkLayout(page,['#ss-fft-path-top','#ss-fft-path-bridge']);
    assert.ok(layout.every(x=>!x.missing&&!x.overflow),'Card layout overflow: '+JSON.stringify(layout));
    assert.deepEqual(pageErrors.slice(0,3),[],'Unexpected JS runtime errors');
    results.push({...meta,result:'pass',rendered});
   }catch(e){
    const issue={...meta,result:'fail',error:String(e),pageErrors};
    failures.push(issue);results.push(issue);
    if(failures.length<=12)try{await page.screenshot({path:output+'/'+lesson.key+'-'+language+'-'+width+'.png',fullPage:true})}catch(_){}
   }finally{await page.close()}
  }
  const meta={type:'theory',language,width};
  const page=await browser.newPage({viewport:{width,height:940},reducedMotion:'reduce'});
  const pageErrors=[];page.on('pageerror',e=>pageErrors.push(e.message));
  try{
   await page.addInitScript(l=>localStorage.setItem('els-language',l),language);
   const response=await page.goto(base+'/signals-systems/applications-fft-theory.html#samples',{waitUntil:'load',timeout:50000});
   assert.ok(response?.ok(),'Theory page HTTP '+response?.status());
   await page.waitForFunction(()=>document.querySelectorAll('.fft-guide-topic').length===7,null,{timeout:12000});
   const headings=await page.locator('.fft-guide-topic h2').allTextContents();
   assert.equal(headings.length,7);
   const sample=await page.locator('#guide-explorer-result').innerText();
   assert.match(sample,/0\.18750/,'Initial k/N example wrong');
   await page.locator('#guide-known').check();
   const known=await page.locator('#guide-explorer-result').innerText();
   assert.match(known,/1500\.00 Hz/,'Known sample-rate conversion wrong');
   await page.locator('#guide-k').fill('13');
   const negative=await page.locator('#guide-explorer-result').innerText();
   assert.match(negative,/-1500\.00 Hz/,'Signed upper-half DFT bin wrong');
   const math=page.locator('#guide-explorer-tex');
   assert.match(await math.getAttribute('id'),/guide-explorer-tex/);
   const nav=await page.locator('#guide-toc a').count();
   assert.equal(nav,7);
   const body=(await page.locator('#guide-title').innerText())+'\n'+(await page.locator('#guide-figure-note').innerText())+'\n'+headings[0];
   if(language==='en')assert.doesNotMatch(body,/[가-힣]/);
   if(language==='ko')assert.match(body,/[가-힣]/);
   if(language==='mixed'){assert.match(body,/[가-힣]/);assert.match(body,/[A-Za-z]{4}/)}
   const layout=await checkLayout(page,['.fft-guide-hero','.fft-guide-explorer','.fft-guide-toc']);
   assert.ok(layout.every(x=>!x.missing&&!x.overflow),'Theory layout overflow: '+JSON.stringify(layout));
   assert.deepEqual(pageErrors.slice(0,3),[],'Unexpected theory JS error');
   results.push({...meta,result:'pass'});
  }catch(e){
   const issue={...meta,result:'fail',error:String(e),pageErrors};
   failures.push(issue);results.push(issue);
   if(failures.length<=12)try{await page.screenshot({path:output+'/theory-'+language+'-'+width+'.png',fullPage:true})}catch(_){}
  }finally{await page.close()}
 }
}finally{await browser.close()}
writeFileSync(output+'/report.json',JSON.stringify({base,results},null,2));
console.log('FFT learning browser QA '+(results.length-failures.length)+'/'+results.length+' passed');
for(const f of failures.slice(0,30))console.log(JSON.stringify(f));
if(failures.length)process.exitCode=1;
