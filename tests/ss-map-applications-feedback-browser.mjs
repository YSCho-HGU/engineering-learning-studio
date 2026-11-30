import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const base='http://127.0.0.1:8765/signals-systems/';
let checks=0;
try{
 for(const width of [390,1280]){
  const page=await browser.newPage({viewport:{width,height:820}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'index.html',{waitUntil:'domcontentloaded'});
  await page.locator('.ss-app-chapter-card[href="./applications.html"]').waitFor({timeout:12000});
  assert.equal(await page.locator('.ss-app-chapter-card').count(),1,'Applications card in Overview');
  assert.equal(await page.locator('meta[name="feedback-repository"]').getAttribute('content'),'YSCho-HGU/engineering-learning-studio');
  await page.goto(base+'index.html#map',{waitUntil:'domcontentloaded'});
  await page.locator('#ss-learning-journey a[href="./applications.html"]').first().waitFor({timeout:12000});
  assert.ok(await page.locator('#ss-learning-journey a[href^="./chapter"]').count()>=8,'All chapter routes visible in restored map');
  assert.ok(await page.locator('#ss-learning-journey a[href="./applications-audio-filter.html"]').count()>=1,'Part D Audio Filtering route');
  assert.ok(await page.locator('#ss-learning-journey a[href="./applications-chirp-echo.html"]').count()>=1,'Part D Chirp Echo route');
  assert.ok((await page.locator('#ss-learning-journey').innerText()).includes('Part D'),'Learning Map should explain integrated labs');
  assert.equal(await page.locator('#ss-learning-journey').evaluate(e=>getComputedStyle(e).display==='none'),false,'Learning Map visible');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+12),'Map must avoid horizontal overflow');
  assert.deepEqual(errors,[],'No browser script exceptions on restored map');
  // The feedback dialog builds the issue URL using the meta repository.
  await page.evaluate(()=>{window.__issueUrl='';window.open=(u)=>{window.__issueUrl=u;return {}};document.querySelector('[data-feedback-open]')?.click()});
  if(await page.locator('#feedback-dialog').evaluate(e=>e.open)){
   await page.locator('#fb-description').fill('Verify feedback repository routing');
   await page.locator('#fb-github').click();
   const target=await page.evaluate(()=>window.__issueUrl);
   assert.ok(target.startsWith('https://github.com/YSCho-HGU/engineering-learning-studio/issues/new?'),'Issue URL must use ELS repo');
  }else throw new Error('Feedback dialog did not open');
  await page.close();checks++;
 }
 console.log('PASS restored Learning Map and feedback: '+checks+' desktop/mobile journeys');
}finally{await browser.close()}
