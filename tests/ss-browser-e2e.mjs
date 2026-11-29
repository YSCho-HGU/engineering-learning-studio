import { chromium } from 'playwright';
import fs from 'node:fs';
const BASE='http://127.0.0.1:8765';
const cases=[1,2,3,4,5,6,7,8];
const modes=['en','ko','mixed'];
const results=[];
const issues=[];
const b=await chromium.launch({headless:true,args:['--no-sandbox']});
const profiles=[{name:'desktop',width:1366,height:850},{name:'mobile',width:390,height:844}];
const selectors={
  1:{controls:'#controls',plots:'#plots',nav:'#nav [data-exp]'},
  2:{controls:'#labControls',plots:'.charts',nav:'[data-nav]'},
  3:{controls:'#labControls',plots:'.charts',nav:'[data-nav]'},
  4:{controls:'#labControls',plots:'.charts',nav:'[data-nav]'},
  5:{controls:'.controlgrid',plots:'.plots',nav:'[data-lab]'},
  6:{controls:'.controls .control-grid',plots:'.charts',nav:'[data-nav]'},
  7:{controls:'#controls',plots:'#plots',nav:'#ss7-lesson-nav button'},
  8:{controls:'#controls',plots:'#plots',nav:'#nav button'}
};
async function inspect(ch,profile,mode){
 const page=await b.newPage({viewport:{width:profile.width,height:profile.height},deviceScaleFactor:1});
 const errors=[];
 page.on('pageerror',e=>errors.push(String(e.message).slice(0,250)));
 await page.addInitScript(mode=>{localStorage.setItem('els-language',mode)},mode);
 const url=`${BASE}/signals-systems/chapter${ch}.html`;
 let response;
 try{response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000})}
 catch(e){issues.push({chapter:ch,profile:profile.name,mode,type:'navigation',detail:String(e)});await page.close();return}
 await page.waitForTimeout(1000);
 const spec=selectors[ch];
 const base=await page.evaluate(({controls,plots})=>{
  const visible=(e)=>!!e&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0;
  const action=[...document.querySelectorAll('[data-ss-coach="ss-coach-action"]')].filter(visible);
  const observe=[...document.querySelectorAll('[data-ss-coach="ss-coach-observe"]')].filter(visible);
  const ctl=document.querySelector(controls),graph=document.querySelector(plots);
  const canvases=[...document.querySelectorAll('canvas')].filter(visible);
  const svgs=[...document.querySelectorAll('svg')].filter(visible);
  const paint=canvases.filter(canvas=>{
    try{
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      if(!ctx)return false;
      const w=canvas.width,h=canvas.height;
      if(w<2||h<2)return false;
      // Sample the entire raster rather than a sparse 8x6 grid:
      // thin signals and axes can fall between sparse checkpoints.
      const data=ctx.getImageData(0,0,w,h).data;
      const colors=new Set();
      const stride=Math.max(1,Math.floor(Math.min(w,h)/160));
      for(let y=0;y<h;y+=stride){
        for(let x=0;x<w;x+=stride){
          const i=(y*w+x)*4;
          const r=data[i],g=data[i+1],b=data[i+2],a=data[i+3];
          if(a===0)continue;
          colors.add((r>>3)+','+(g>>3)+','+(b>>3));
          if(colors.size>=5)return true;
        }
      }
      return colors.size>=5;
    }catch{return false;}
  });
  return {title:document.title,action:action.length,observe:observe.length,
   actionText:action.at(-1)?.innerText?.slice(0,200)||'',observeText:observe.at(-1)?.innerText?.slice(0,200)||'',
   controlsVisible:visible(ctl),plotsVisible:visible(graph),
   canvasCount:canvases.length,paintedCanvases:paint.length,svgCount:svgs.length,plotSvgCount:graph?.querySelectorAll('svg').length||0,
   graphWidth:graph?.getBoundingClientRect().width,
   horizontalOverflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),
   mathCount:document.querySelectorAll('math,.katex,.ss-plot-axis-title').length,
   coachPosition:action[0]&&ctl?Math.abs(action[0].getBoundingClientRect().top-ctl.getBoundingClientRect().bottom):null};
 },{controls:spec.controls,plots:spec.plots});
 if(response?.status()>=400)issues.push({chapter:ch,profile:profile.name,mode,type:'http',detail:response.status()});
 if(base.action<1||base.observe<1)issues.push({chapter:ch,profile:profile.name,mode,type:'guided-prompt-missing',detail:base});
 if(!base.controlsVisible||!base.plotsVisible)issues.push({chapter:ch,profile:profile.name,mode,type:'controls-or-chart-hidden',detail:base});
 if(ch<=6&&base.canvasCount>0&&base.paintedCanvases===0)issues.push({chapter:ch,profile:profile.name,mode,type:'empty-canvas',detail:base});
 if(ch>=7&&base.plotSvgCount===0)issues.push({chapter:ch,profile:profile.name,mode,type:'missing-plot-svg',detail:base});
 if(base.horizontalOverflow>12)issues.push({chapter:ch,profile:profile.name,mode,type:'horizontal-overflow',detail:base.horizontalOverflow});
 if(mode==='en'&&/[가-힣]/.test(base.actionText+base.observeText))issues.push({chapter:ch,profile:profile.name,mode,type:'english-coach-mixed'});
 if(mode==='ko'&&!/[가-힣]/.test(base.actionText+base.observeText))issues.push({chapter:ch,profile:profile.name,mode,type:'korean-coach-missing'});
 if(errors.length)issues.push({chapter:ch,profile:profile.name,mode,type:'pageerror',detail:errors.slice(0,4)});
 let visited=1,passed=0;
 if(mode==='mixed'&&profile.name==='desktop'){
   const stepNext=await page.locator('#nextStep').count()?page.locator('#nextStep'):await page.locator('#next-step').count()?page.locator('#next-step'):page.locator('#next');
   if(await stepNext.count()&&await stepNext.isVisible()&&!await stepNext.isDisabled()){
     const status=page.locator('#step-num,#step-number,.progress-badge').first();
     const before=await status.textContent().catch(()=>null);
     await stepNext.click({timeout:3000}).catch(()=>{});
     await page.waitForTimeout(150);
     const after=await status.textContent().catch(()=>null);
     if(before!==null&&before===after)issues.push({chapter:ch,profile:profile.name,mode,type:'guided-step-stalled',before,after});
   }
 }
 if(mode==='mixed'&&profile.name==='desktop'){
   const nav=page.locator(spec.nav);
   const total=await nav.count();
   for(let k=1;k<total;k++){
     try{
       await nav.nth(k).click({timeout:3000,force:true});
       await page.waitForTimeout(120);
       const check=await page.evaluate(()=>({
        activeAction:document.querySelector('[data-ss-coach="ss-coach-action"]')?.textContent||'',
        activeObserve:document.querySelector('[data-ss-coach="ss-coach-observe"]')?.textContent||''
       }));
       if(check.activeAction&&check.activeObserve)passed++;
       else issues.push({chapter:ch,profile:profile.name,mode,type:'lesson-navigation-prompt',lesson:k+1});
       visited++;
     }catch(e){issues.push({chapter:ch,profile:profile.name,mode,type:'lesson-navigation',lesson:k+1,detail:String(e).slice(0,160)})}
   }
 }
 // Verify state persistence while changing locale without reloading.
 if(mode==='mixed'&&profile.name==='desktop'){
   const before=await page.locator('input[type=range]').first().inputValue().catch(()=>null);
   if(before!==null){
      await page.evaluate(()=>{localStorage.setItem('els-language','ko');document.dispatchEvent(new Event('els-language-change'));window.dispatchEvent(new Event('els-language-change'))});
      await page.waitForTimeout(250);
      const after=await page.locator('input[type=range]').first().inputValue().catch(()=>null);
      if(before!==after)issues.push({chapter:ch,type:'locale-changed-parameter',before,after});
   }
 }
 if(mode==='mixed'&&profile.name==='mobile'){
   const folder='qa-screenshots';fs.mkdirSync(folder,{recursive:true});
   await page.screenshot({path:`${folder}/ch${ch}-mobile.png`,fullPage:false});
 }
 results.push({chapter:ch,profile:profile.name,mode,...base,visited,passed});
 await page.close();
}
for(const ch of cases)for(const profile of profiles)for(const mode of modes)await inspect(ch,profile,mode);
await b.close();
fs.writeFileSync('ss-browser-results.json',JSON.stringify({profiles,results,issues},null,2));
console.log(JSON.stringify({pages:results.length,navigationChecks:results.reduce((s,x)=>s+x.passed,0),issues:issues.length,byType:issues.reduce((a,x)=>(a[x.type]=(a[x.type]||0)+1,a),{})},null,2));
if(issues.length){
 console.log('Issue samples:\n'+JSON.stringify(issues.slice(0,80),null,2));
 process.exitCode=1;
}
