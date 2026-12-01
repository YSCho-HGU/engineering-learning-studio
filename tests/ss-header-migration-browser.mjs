import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const base='http://127.0.0.1:8765/signals-systems/';
let checks=0;
try{
 for(const width of [390,1280])for(const pageName of ['index.html','chapter1.html','chapter6.html','chapter8.html','applications.html']){
  const page=await browser.newPage({viewport:{width,height:820}});
  await page.goto(base+pageName,{waitUntil:'domcontentloaded'});
  const header=page.locator('header.ss-common-header').first();
  await header.waitFor({timeout:10000});
  await page.waitForFunction(()=>document.querySelector('header.ss-common-header .ss-common-links a[href="./applications.html"]')!==null);
  const home=header.locator('.ss-common-home');
  assert.equal(new URL(await home.getAttribute('href'),base+pageName).pathname,'/','Studio link must resolve to site root on '+pageName);
  assert.equal(await header.locator('.ss-language-icon').count(),1,'shared language icon on '+pageName);
  assert.equal(await header.locator('.ss-common-links a[href="./applications.html"]').count(),1,'Applications in menu '+pageName);
  if(pageName.startsWith('chapter')||pageName==='applications.html'){
   const arrows=header.locator('nav.ss-four-navigation > .ss-chapter-arrow');
   assert.equal(await arrows.count(),4,'4 static arrows '+pageName);
   assert.equal(await arrows.locator('svg').count(),4,'4 SVG arrows '+pageName);
  }
  if(pageName==='chapter8.html'){
   assert.equal(await header.locator('nav.ss-four-navigation > .ss-chapter-arrow').last().getAttribute('href'),'./applications.html','Chapter 8 follows Applications');
  }
  const bounds=await header.boundingBox();
  assert.ok(bounds?.width>200&&bounds.width<=width+2,'header bounded '+pageName+' '+width);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+12),'no page horizontal overflow '+pageName+' '+width);
  await page.close();checks++;
 }
 console.log('PASS restored pre-sync browser header: '+checks+' desktop/mobile page checks');
}finally{await browser.close()}
