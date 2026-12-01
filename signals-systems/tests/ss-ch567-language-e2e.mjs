/* Public deployed Studio Ch5-7 (final math-step verification) authored language QA; no legacy repository references. */
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {mkdirSync,writeFileSync} from 'node:fs';
const base=process.env.SS_BASE_URL||'https://yscho-hgu.github.io/engineering-learning-studio/signals-systems/';
const dir='qa-ss-ch567-language';mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({headless:true});
const selectors={
 5:{nav:'[data-lab]',background:'.heading > p',question:'.quiz > p',answer:'.quiz .answer',predict:'.ss-authored-predict-question'},
 6:{nav:'[data-nav]',background:'.heading > p',question:'.question > p',answer:'.question .answer',predict:'.ss-authored-predict-question'},
 7:{background:'#intro',question:'#check-q',answer:'#check-a',predict:'#intro'}
};
const failures=[],pass=[];
const expected={5:8,6:6,7:7};
try{
 for(const width of [390,1440])for(const ch of [5,6,7]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
  try{
   await page.addInitScript(()=>{localStorage.setItem('els-language','mixed');localStorage.setItem('ss-sidebar-collapsed-v1','1')});
   const res=await page.goto(base+'chapter'+ch+'.html?authored-qa='+encodeURIComponent(process.env.GITHUB_SHA||Date.now()),{waitUntil:'domcontentloaded',timeout:45000});
   assert.equal(res?.status(),200,'Page response not 200');
   await page.waitForFunction(ch=>window.SSCh567AuthoredController?.chapter===ch,ch,{timeout:18000});
   for(const lang of ['en','ko','mixed']){
    await page.evaluate(lang=>window.ELSLanguage.set(lang),lang);
    for(let idx=0;idx<expected[ch];idx++){
     if(ch===7)await page.evaluate(i=>window.SSChapter7.openExperiment(i+1),idx);
     else await page.locator(selectors[ch].nav).nth(idx).evaluate(e=>e.click());
     await page.waitForFunction(({ch,index,lang,sel})=>{
      const root=document.querySelector(sel.background);
      if(!root)return false;
      const els=[...root.querySelectorAll('[data-ss-authored]')];
      const active=(ch===5?window.__laplaceVisualLab?.active:ch===6?window.__dtftApp?.active:window.SSChapter7?.currentExperiment);
      return !!active&&els.length===(lang==='mixed'?2:1)&&els.every(e=>e.dataset.ssAuthored===lang||lang==='mixed');
     },{ch,index:idx,lang,sel:selectors[ch]},{timeout:12000});
     const d=await page.evaluate(({ch,sel})=>{
      const fields=['background','question','answer'].map(name=>{
       const el=document.querySelector(sel[name]);
       return {name,html:el?.innerHTML||'',en:el?.querySelectorAll('[data-ss-authored=en]').length||0,ko:el?.querySelectorAll('[data-ss-authored=ko]').length||0,
        enText:[...(el?.querySelectorAll('[data-ss-authored=en]')||[])].map(x=>x.textContent).join(' '),
        koText:[...(el?.querySelectorAll('[data-ss-authored=ko]')||[])].map(x=>x.textContent).join(' ')};
      });
      return {fields,chapter:window.SSCh567AuthoredController.chapter,
       scroll:document.documentElement.scrollWidth,viewport:innerWidth,
       steps:ch===7?[...document.querySelectorAll('#step-content .step p')].map(x=>({en:x.querySelectorAll('[data-ss-authored=en]').length,ko:x.querySelectorAll('[data-ss-authored=ko]').length})):[],
       readings:ch===7?[...document.querySelectorAll('#reading .note p')].map(x=>({en:x.querySelectorAll('[data-ss-authored=en]').length,ko:x.querySelectorAll('[data-ss-authored=ko]').length})):[]
      };
     },{ch,sel:selectors[ch]});
     for(const f of d.fields){
      assert.equal(f.en>0,lang!=='ko',ch+'/'+idx+'/'+lang+' '+f.name+' English missing or unexpected');
      assert.equal(f.ko>0,lang!=='en',ch+'/'+idx+'/'+lang+' '+f.name+' Korean missing or unexpected');
      assert.ok(!/[가-힣]/.test(f.enText),ch+'/'+idx+'/'+lang+' '+f.name+' English contains Korean');
      assert.ok(f.enText.length+f.koText.length>20,'Empty '+f.name);
     }
     for(const f of [...d.steps,...d.readings]){
      assert.equal(f.en>0,lang!=='ko','Chapter 7 step/reading language mismatch');
      assert.equal(f.ko>0,lang!=='en','Chapter 7 step/reading language mismatch');
     }
     if(ch===5||ch===6){
      const derivation=await page.evaluate(()=>[...document.querySelectorAll('#derivationPanel .deriv-step')].map(el=>({
       en:el.querySelectorAll('p [data-ss-authored=en]').length,
       ko:el.querySelectorAll('p [data-ss-authored=ko]').length,
       math:el.querySelector('.deriv-math')?.textContent?.length||0,
       english:[...el.querySelectorAll('p [data-ss-authored=en]')].map(x=>x.textContent).join('')
      })));
      assert.ok(derivation.length>0,'Missing guided derivation steps');
      for(const v of derivation){
       assert.equal(v.en>0,lang!=='ko','Guided explanation English mismatch');
       assert.equal(v.ko>0,lang!=='en','Guided explanation Korean mismatch');
       assert.ok(!/[가-힣]/.test(v.english),'Guided English explanation contains Korean');
       assert.ok(v.math>2,'Guided mathematical equation disappeared');
      }
      if(idx===1){
       await page.locator('#nextStep').evaluate(el=>el.click());
       await page.waitForFunction(lang=>{
        const rows=document.querySelectorAll('#derivationPanel .deriv-step');
        const newest=rows[rows.length-1];
        if(rows.length<2||!newest)return false;
        return newest.querySelectorAll('p [data-ss-authored]').length===(lang==='mixed'?2:1);
       },lang,{timeout:5000});
      }
     }
     assert.ok(d.scroll<=d.viewport+6,'Viewport overflow');
     if(ch===7&&idx===0){
      const concept=await page.evaluate(()=>{
       const host=document.querySelector('.ss7-sampling-concepts');
       const block=host?.querySelector('p');
       const metric=host?.querySelector('.ss7-sampling-metrics');
       return {lines:[...(block?.querySelectorAll('.ss7-localized-line')||[])].map(x=>({lang:x.lang,text:x.textContent})),
        text:block?.textContent||'',metrics:metric?.textContent||'',
        values:metric?{f:Number(metric.dataset.samplingF),fs:Number(metric.dataset.samplingFs),
          ts:Number(metric.dataset.samplingTs),cycles:Number(metric.dataset.samplingCycles),
          omega:Number(metric.dataset.samplingOmega)}:null,
        liveMath:!!metric?.querySelector('.katex,.ss7-prose-math'),
        graphCount:document.querySelectorAll('#plots svg').length};
      });
      const wanted=lang==='mixed'?['en','ko']:[lang];
      assert.deepEqual(concept.lines.map(x=>x.lang),wanted,'Chapter 7.1 concept language structure');
      assert.ok(concept.lines.every(x=>x.text.length>32),'Chapter 7.1 incomplete concept');
      assert.ok(concept.lines.filter(x=>x.lang==='en').every(x=>!/[가-힣]/.test(x.text)),'English concept contains Korean');
      assert.ok(concept.lines.filter(x=>x.lang==='ko').every(x=>/[가-힣]/.test(x.text)),'Korean concept missing');
      assert.equal((concept.text.match(/이산시간 주파수는/g)||[]).length,lang==='en'?0:1,'Korean paragraph duplicated');
      // KaTeX can replace the literal fₛ glyph with MathML/HTML; verify the
      // numerical state rather than a font-dependent textContent substring.
      assert.ok(concept.values&&concept.graphCount>0, 'Sampling metrics or plots disappeared: '+JSON.stringify(concept));
      const {f,fs,ts,cycles,omega}=concept.values;
      assert.ok(Number.isFinite(f)&&Number.isFinite(fs)&&fs>0, 'Invalid sampling controls');
      assert.ok(Math.abs(ts-1/fs)<1e-12, 'Sampling interval mismatch');
      assert.ok(Math.abs(cycles-f/fs)<1e-12, 'Cycles/sample mismatch');
      assert.ok(Math.abs(omega-2*Math.PI*f/fs)<1e-12, 'Normalized angular frequency mismatch');
      assert.ok(concept.metrics.trim().length>20, 'Sampling metrics visually empty');
      // Check that a real control change propagates into the semantic values.
      const updated=await page.evaluate(()=>{
       const input=document.querySelector('#controls input[type="range"]');
       if(!input)return null;
       const original=input.value;
       const start=Number(original),step=Number(input.step||1);
       const next=start+step<=Number(input.max)?start+step:start-step;
       input.value=String(next);
       input.dispatchEvent(new Event('input',{bubbles:true}));
       const metric=document.querySelector('.ss7-sampling-metrics');
       const value=metric?{f:Number(metric.dataset.samplingF),fs:Number(metric.dataset.samplingFs),
        ts:Number(metric.dataset.samplingTs),cycles:Number(metric.dataset.samplingCycles),
        omega:Number(metric.dataset.samplingOmega)}:null;
       input.value=original;
       input.dispatchEvent(new Event('input',{bubbles:true}));
       return value;
      });
      assert.ok(updated&&updated.f!==f,'Sampling parameter did not update metrics');
      assert.ok(Math.abs(updated.omega-2*Math.PI*updated.f/updated.fs)<1e-12,'Changed sampling metric inconsistent');
     }
     if(ch===7&&idx===1){
      await page.locator('#next').evaluate(el=>el.click());
      await page.waitForFunction(lang=>{
       const e=document.querySelector('#step-content .step p');
       return e?.querySelectorAll('[data-ss-authored]').length===(lang==='mixed'?2:1)
      },lang,{timeout:5000});
     }
     if(idx===1)await page.screenshot({path:dir+'/ch'+ch+'-'+lang+'-'+width+'.png',fullPage:true});
     pass.push({chapter:ch,index:idx+1,width,lang});
    }
   }
  }catch(e){failures.push({chapter:ch,width,error:e.message});try{await page.screenshot({path:dir+'/fail-ch'+ch+'-'+width+'.png',fullPage:true})}catch{}}
  finally{await page.close()}
 }
}finally{await browser.close()}
const report={url:base,total:pass.length+failures.length,passed:pass.length,failures};
writeFileSync(dir+'/report.json',JSON.stringify(report,null,2));
console.log(JSON.stringify({total:report.total,passed:pass.length,failures},null,2));
assert.equal(failures.length,0,'Ch5–7 authored language browser QA failed');
