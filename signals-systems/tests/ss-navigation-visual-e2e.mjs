/* Native S&S navigation/visual regression: eight chapters, 11 menu entries,
   responsive sidebar and original integrated Learning Map + live Applications. */
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {spawn} from "node:child_process";
import {mkdirSync,writeFileSync} from "node:fs";
const port=8788,base=process.env.SS_BASE_URL||"http://127.0.0.1:"+port+"/signals-systems/";
const server=process.env.SS_BASE_URL?null:spawn("python3",["-m","http.server",String(port),"--bind","127.0.0.1"],{stdio:"ignore",cwd:new URL("../../",import.meta.url).pathname});
if(server)await new Promise(r=>setTimeout(r,1200));
const folder="qa-navigation";mkdirSync(folder,{recursive:true});
const browser=await chromium.launch({headless:true}),records=[],failures=[];
try{
 for(const width of [1440,980]){
  const ctx=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});
  for(let chapter=1;chapter<=8;chapter++){
   const page=await ctx.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
   try{
    await page.addInitScript(()=>{localStorage.setItem("els-language","mixed");localStorage.setItem("els-theme-v2","neutral-dark");localStorage.setItem("ss-sidebar-collapsed-v1","0");});
    const response=await page.goto(base+"chapter"+chapter+".html",{waitUntil:"domcontentloaded",timeout:25000});
    assert.equal(response?.status(),200,"Chapter HTTP");
    const header=page.locator("header.ss-common-header"),nav=page.locator(".ss-layout-sidebar nav > button");
    await nav.first().waitFor({state:"attached",timeout:12000});
    assert.ok(await nav.count()>=4,"Each chapter has section choices");
    assert.equal(await header.locator(".ss-chapter-arrow").count(),4,"Four SVG navigation arrows");
    const links=header.locator(".ss-common-links a");
    assert.equal(await links.count(),11,"Overview, Learning Map, Ch1-8, Applications");
    assert.equal(await header.locator(".ss-common-links a[href='./applications.html']").count(),1,"Live Applications route");
    const settings=await nav.first().evaluate(el=>{const b=el.getBoundingClientRect(),s=getComputedStyle(el);return{font:parseFloat(s.fontSize),width:b.width,height:b.height}});
    assert.ok(settings.font>=11&&settings.width>=140&&settings.height>=44,"Readable touch target");
    await nav.nth(1).evaluate(el=>el.click());
    await page.waitForTimeout(120);
    assert.equal(await page.locator(".ss-layout-sidebar nav > button:is(.active,.on,[aria-current='page'],[aria-current='true'])").count(),1,"Exactly one active section");
    assert.ok((await page.locator("main").innerText()).length>150,"Lesson body visible");
    const toggle=page.locator(".ss-layout-sidebar .ss-side-toggle").first();
    await toggle.click();
    await page.waitForFunction(()=>document.documentElement.dataset.ssSidebar==="collapsed");
    const rail=await page.locator(".ss-layout-sidebar").first().evaluate(el=>el.getBoundingClientRect().width);
    assert.ok(Math.abs(rail-52)<=3,"52px rail");
    await page.locator("#ss-sidebar-restore").click();
    await page.waitForFunction(()=>document.documentElement.dataset.ssSidebar==="expanded");
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert.ok(overflow<=12,"No horizontal page overflow");
    if(chapter===1||chapter===4||chapter===8)
      await page.screenshot({path:folder+"/ch"+chapter+"-"+width+".png",fullPage:false});
    records.push({chapter,width,sections:await nav.count(),rail,overflow,errors:errors.slice(0,4)});
   }catch(e){failures.push({chapter,width,error:String(e.message||e),pageErrors:errors.slice(0,3)});}
   finally{await page.close();}
  }
  await ctx.close();
 }
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const overview=await page.goto(base+"index.html#overview",{waitUntil:"domcontentloaded",timeout:25000});
 assert.equal(overview?.status(),200,"Overview HTTP");
 assert.equal(await page.locator("header.ss-common-header .ss-common-links a").count(),11,"Overview menu includes Applications");
 assert.equal(await page.locator("#chapter-grid .chapter-card").count(),9,"Eight chapters + Applications card");
 await page.goto(base+"index.html#map",{waitUntil:"domcontentloaded",timeout:25000});
 const journey=page.locator("#ss-learning-journey");
 await journey.waitFor({state:"visible",timeout:12000});
 assert.ok((await journey.innerText()).length>200,"Integrated Learning Map rendered");
 const routes=journey.locator('a[href*="chapter"]');
 assert.ok(await routes.count()>=8,"Eight navigable chapter map connections");
 assert.ok(await journey.locator('a[href*="applications"]').count()>=1,"Applications are connected to learning map");
 for(const theme of ["white-clean","warm-neutral","warm-dark","navy-dark","neutral-dark"]){
   await page.locator("[data-els-theme-picker]").selectOption(theme);
   await page.waitForFunction(x=>document.documentElement.dataset.elsTheme===x,theme);
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
   assert.ok(overflow<=12,"Map horizontal overflow "+theme);
   records.push({view:"map",theme,overflow});
 }
 await page.screenshot({path:folder+"/map.png",fullPage:false});
 await page.close();
}finally{await browser.close();if(server)server.kill();}
writeFileSync(folder+"/results.json",JSON.stringify({records,failures},null,2));
failures.forEach(x=>console.error("NAV VISUAL FAIL",JSON.stringify(x)));
console.log("Navigation visual acceptance "+records.length+" passed, "+failures.length+" failed");
assert.equal(failures.length,0,"Native S&S navigation and Learning Map regression");
