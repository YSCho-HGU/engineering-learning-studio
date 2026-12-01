/* Chapter-4 reference sidebar QA for the restored native S&S eight-chapter layout.
   Verify consistent selection, badge, collapse/reopen and screen geometry. */
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {chromium} from "playwright";
const port=8796,base="http://127.0.0.1:"+port+"/signals-systems/";
const server=spawn("python3",["-m","http.server",String(port),"--bind","127.0.0.1"],{stdio:"ignore"});
await new Promise(r=>setTimeout(r,1200));
const browser=await chromium.launch({headless:true}),results=[],failures=[];
try{
 for(const width of [1280,390]){
  const ctx=await browser.newContext({viewport:{width,height:850},reducedMotion:"reduce"});
  for(let ch=1;ch<=8;ch++){
   const page=await ctx.newPage();
   try{
    await page.addInitScript(()=>{localStorage.setItem("els-language","en");localStorage.setItem("els-theme-v2","neutral-dark");});
    const res=await page.goto(base+"chapter"+ch+".html",{waitUntil:"domcontentloaded",timeout:20000});
    assert.equal(res?.status(),200,"Chapter HTTP");
    const sidebar=page.locator(".ss-layout-root > .ss-layout-sidebar");
    await sidebar.waitFor({state:"attached",timeout:12000});
    const nav=sidebar.locator("nav > button");
    await nav.first().waitFor({state:"attached",timeout:12000});
    assert.ok(await nav.count()>=4,"Lesson count");
    if(await page.evaluate(()=>document.documentElement.dataset.ssSidebar==="collapsed")){
      await page.locator("#ss-sidebar-restore").click();
      await page.waitForFunction(()=>document.documentElement.dataset.ssSidebar==="expanded");
    }
    const sample=await nav.first().evaluate(el=>{
      const r=el.getBoundingClientRect(),style=getComputedStyle(el);
      const badge=el.querySelector(".num,.ss7-lab-number,.ss8-lab-number");
      return {height:r.height,width:r.width,font:parseFloat(style.fontSize),
       badge:badge?.getBoundingClientRect().width||0,display:style.display,
       bg:style.backgroundColor,fg:style.color};
    });
    assert.ok(sample.height>=44&&sample.width>=100,"Keyboard/touch navigable sidebar row");
    assert.ok(sample.font>=11&&sample.font<=16,"Readable lesson typography");
    assert.ok(sample.badge>=24&&sample.badge<=34,"Consistent numbered lesson badge");
    const second=nav.nth(1);
    await second.evaluate(el=>el.click());
    await page.waitForTimeout(100);
    const active=sidebar.locator("nav > button:is(.active,.on,[aria-current='page'],[aria-current='true'])");
    assert.equal(await active.count(),1,"Exactly one active lesson");
    const current=await active.first().evaluate(el=>Array.from(el.parentElement.children).indexOf(el));
    assert.equal(current,1,"Second lesson activation");
    const selected=await active.first().evaluate(el=>({border:getComputedStyle(el).borderTopColor,shadow:getComputedStyle(el).boxShadow}));
    assert.ok(selected.shadow!=="none"||selected.border!=="rgba(0, 0, 0, 0)","Selected lesson requires visible feedback");
    await sidebar.locator(".ss-side-toggle").first().click();
    await page.waitForFunction(()=>document.documentElement.dataset.ssSidebar==="collapsed");
    assert.ok(await page.locator("#ss-sidebar-restore").isVisible(),"Restore navigation control");
    const collapsed=await sidebar.evaluate(el=>el.getBoundingClientRect().width);
    assert.ok(Math.abs(collapsed-52)<=3,"Collapsed rail must be 52px");
    await page.locator("#ss-sidebar-restore").click();
    await page.waitForFunction(()=>document.documentElement.dataset.ssSidebar==="expanded");
    assert.ok(await nav.first().isVisible(),"Expanded sidebar remains usable");
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert.ok(overflow<=12,"Horizontal overflow");
    results.push({ch,width,sections:await nav.count(),sample,collapsed,overflow});
   }catch(e){failures.push({ch,width,error:String(e.message||e)});}
   finally{await page.close();}
  }
  await ctx.close();
 }
}finally{await browser.close();server.kill();}
failures.forEach(x=>console.error("SIDEBAR FAIL",JSON.stringify(x)));
console.log("Sidebar consistency: "+results.length+" pass, "+failures.length+" fail");
assert.equal(failures.length,0,"Native S&S sidebar consistency");
