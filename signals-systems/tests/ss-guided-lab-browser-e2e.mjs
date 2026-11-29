/* Chromium Guided Lab regression for Chapters 2, 3 and 4.
 * Local: npm run qa:guided
 * Deployed: SS_BASE_URL=https://yscho-hgu.github.io/signals-systems-visual-lab/ npm run qa:guided
 */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
const port='8897';
const own=!process.env.SS_BASE_URL;
const base=process.env.SS_BASE_URL||'http://127.0.0.1:'+port+'/';
const server=own?spawn('python3',['-m','http.server',port,'--bind','127.0.0.1'],{stdio:'ignore'}):null;
if(server)await new Promise(r=>setTimeout(r,1500));
const browser=await chromium.launch({headless:true});
const output='qa-guided-lab';mkdirSync(output,{recursive:true});
let passed=0;const failures=[];
const modules={2:9,3:7,4:8};
try{
 for(const width of [360,390,1440]){
  for(const language of ['en','ko','mixed']){
   for(const chapter of [2,3,4]){
    const page=await browser.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(lang=>{localStorage.setItem('els-language',lang);localStorage.setItem('els-theme-v2','white-clean');localStorage.setItem('ss-sidebar-collapsed-v1','0')},language);
    try{
     await page.goto(base+'chapter'+chapter+'.html',{waitUntil:'domcontentloaded',timeout:45000});
     const nav=page.locator('.app>.sidebar nav [data-nav]');
     await nav.first().waitFor({state:'attached',timeout:20000});
     assert.equal(await nav.count(),modules[chapter],'Navigation module count');
     for(let i=0;i<modules[chapter];i++){
      await nav.nth(i).evaluate(el=>el.click());
      await page.locator('#derivationPanel .guide-context').waitFor({state:'attached',timeout:15000});
      const first=await page.evaluate(()=>{
       const pane=document.getElementById('derivationPanel');
       const controls=[...document.querySelectorAll('#labControls [data-key]')];
       const canvas=[...document.querySelectorAll('.figure canvas')];
       const eq=[...pane.querySelectorAll('.deriv-math')];
       return {
        settings:pane.querySelectorAll('.guide-setting').length,
        controlCount:controls.length,
        graphCount:canvas.length,
        eqCount:eq.length,
        hasBack:!!pane.querySelector('a[href="#labControls"]'),
        hasForward:!!document.querySelector('#labControls a[href="#derivationPanel"]'),
        viewportOverflow:document.documentElement.scrollWidth-innerWidth,
        paneOverflow:pane.getBoundingClientRect().right-innerWidth,
        controller:!!window.SSGuidedLab?.create,
        canvasesWithSize:canvas.every(c=>c.width>0&&c.height>0),
        settingText:pane.querySelector('.guide-settings')?.textContent||''
       };
      });
      const contract=await page.evaluate(()=>window.SSGuidedLabContract?.snapshot?.());
      assert.ok(contract,'Common learning stage contract missing');
      assert.ok(contract.stages.change,'Common Change stage missing');
      assert.ok(contract.stages.observe||contract.stages.explain,'Common Observe/Explain stage missing');
      assert.ok(contract.controls>=1,'Common stage contract has no controls');
      if(i===0&&width<=390&&language==='en')
        await page.screenshot({path:output+'/chapter'+chapter+'-'+width+'-math-evidence.png',fullPage:true});
      assert.ok(first.controller,'Shared controller missing');
      assert.ok(first.graphCount>=2&&first.canvasesWithSize,'Charts missing');
      assert.equal(first.settings,first.controlCount,'Current settings do not follow controls');
      assert.ok(first.eqCount>=1,'Guided formula missing');
      assert.ok(first.hasBack&&first.hasForward,'Guide navigation anchors missing');
      assert.ok(first.viewportOverflow<7&&first.paneOverflow<7,'Horizontal overflow '+JSON.stringify(first));
      const control=page.locator('#labControls [data-key]').first();
      await control.evaluate(el=>{
       if(el.tagName==='SELECT'){
        if(el.options.length>1)el.selectedIndex=(el.selectedIndex+1)%el.options.length;
       }else{
        const n=Number(el.value),step=Number(el.step)||1;
        el.value=String(n+step<=Number(el.max)?n+step:Number(el.min));
       }
       el.dispatchEvent(new Event('input',{bubbles:true}));
      });
      await page.locator('#nextStep').evaluate(el=>el.click());
      const after=await page.evaluate(()=>({
       progress:document.querySelector('#derivationPanel .progress-badge')?.textContent||'',
       settings:document.querySelectorAll('#derivationPanel .guide-setting').length,
       settingText:document.querySelector('#derivationPanel .guide-settings')?.textContent||'',
       math:document.querySelectorAll('#derivationPanel .deriv-math').length
      }));
      assert.ok(/Step 2/.test(after.progress),'Next step failed '+after.progress);
      assert.equal(after.settings,first.controlCount);
      assert.equal(after.math,2);
      assert.notEqual(after.settingText,first.settingText,'Changed control did not refresh the Guided Lab setting readout');
      passed++;
     }
     assert.deepEqual(errors,[],'Page JavaScript errors');
    }catch(error){
     const name='ch'+chapter+'-'+language+'-'+width;
     failures.push({name,message:error.message});
     try{await page.screenshot({path:output+'/'+name+'.png',fullPage:true})}catch{}
    }finally{await page.close()}
   }
  }
 }
}finally{await browser.close();if(server)server.kill()}
const result={passed,failed:failures.length,failures};
writeFileSync(output+'/report.json',JSON.stringify(result,null,2));
console.log(JSON.stringify(result,null,2));
assert.equal(failures.length,0,'Guided Lab browser regression failed');
