/* S&S Chapters 1-8 mobile contract: native 52px collapsed rail,
   accessible restore, responsive header offset, full-width graphs and no overlaps.
   Chapter 4 remains the reference sidebar, but the obsolete mobile-index picker is gone. */
import assert from "node:assert/strict";
import {chromium} from "@playwright/test";
import {mkdir,writeFile} from "node:fs/promises";
const BASE=process.env.SS_TEST_BASE||"http://127.0.0.1:8765";
const sizes=[360,390,430,768],failures=[],records=[];
await mkdir("qa/ss-ch4-mobile-standard",{recursive:true});
const browser=await chromium.launch({headless:true});
try{
 for(const width of sizes){
  const context=await browser.newContext({viewport:{width,height:844},reducedMotion:"reduce"});
  for(let chapter=1;chapter<=8;chapter++){
   const page=await context.newPage();const errors=[];
   page.on("pageerror",e=>errors.push(e.message));
   try{
    await page.addInitScript(()=>{localStorage.setItem("els-language","mixed");localStorage.setItem("els-theme-v2","neutral-dark");});
    const response=await page.goto(BASE+"/signals-systems/chapter"+chapter+".html",{waitUntil:"domcontentloaded",timeout:25000});
    assert.equal(response?.status(),200,"Chapter HTTP");
    const nav=page.locator(".ss-layout-sidebar nav button");
    await nav.first().waitFor({state:"attached",timeout:12000});
    assert.ok(await nav.count()>=4,"Chapter sections");
    const initial=await page.evaluate(()=>{
      const root=document.documentElement,header=document.querySelector("header.ss-common-header");
      const side=document.querySelector(".ss-layout-root > .ss-layout-sidebar"),main=document.querySelector(".ss-layout-root > .ss-layout-main");
      const a=side?.getBoundingClientRect(),b=main?.getBoundingClientRect();
      return {collapsed:root.dataset.ssSidebar==="collapsed",side:a?.width,mainLeft:b?.left,mainWidth:b?.width,
       headerH:header?.getBoundingClientRect().height||0,offset:parseFloat(getComputedStyle(root).getPropertyValue("--ss-layout-header")),
       overflow:document.documentElement.scrollWidth-innerWidth};
    });
    assert.ok(initial.headerH>=40,"Visible header");
    assert.ok(Math.abs(initial.headerH-initial.offset)<=3,"Dynamic header height synchronization");
    assert.ok(initial.overflow<=12,"No horizontal overflow");
    if(width<=650){
      assert.ok(initial.collapsed,"Narrow screen starts collapsed");
      assert.ok(Math.abs(initial.side-52)<=3,"Collapsed rail must be 52px");
      const restore=page.locator("#ss-sidebar-restore");
      assert.ok(await restore.isVisible(),"Accessible restore arrow");
      await restore.click();
      await page.waitForFunction(()=>document.documentElement.dataset.ssSidebar==="expanded");
      const expanded=await page.evaluate(()=>{
       const a=document.querySelector(".ss-layout-root > .ss-layout-sidebar").getBoundingClientRect(),
        h=document.querySelector("header.ss-common-header").getBoundingClientRect();
       return {top:a.top,left:a.left,width:a.width,headerBottom:h.bottom};
      });
      assert.ok(Math.abs(expanded.top-expanded.headerBottom)<=5,"Overlay starts below header");
      assert.ok(expanded.width>=150&&expanded.width<=width*.86+4,"Usable sidebar overlay");
    }
    const selected=nav.nth(1);
    await selected.evaluate(el=>el.click());
    await page.waitForTimeout(150);
    const active=await page.locator(".ss-layout-sidebar nav button:is(.active,.on,[aria-current='page'],[aria-current='true'])").count();
    assert.equal(active,1,"Exactly one selected section");
    const bodyText=await page.locator("main").innerText();
    assert.ok(bodyText.length>=120,"Lesson must remain readable");
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert.ok(overflow<=12,"Selected lesson cannot force horizontal page overflow");
    if(width<=650){
      await page.locator(".ss-layout-sidebar .ss-side-toggle").first().click();
      await page.waitForFunction(()=>document.documentElement.dataset.ssSidebar==="collapsed");
      assert.ok(await page.locator("#ss-sidebar-restore").isVisible(),"Closed overlay is recoverable");
    }
    if(chapter===4||chapter===6||chapter===8)
      await page.screenshot({path:"qa/ss-ch4-mobile-standard/ch"+chapter+"-"+width+".png",fullPage:false});
    records.push({chapter,width,initial,active,overflow});
   }catch(e){failures.push({chapter,width,reason:String(e.message||e),pageErrors:errors.slice(0,4)});}
   finally{await page.close();}
  }
  await context.close();
 }
}finally{await browser.close();}
await writeFile("qa/ss-ch4-mobile-standard/report.json",JSON.stringify({records,failures},null,2));
failures.slice(0,28).forEach(x=>console.error("CH4_MOBILE_FAIL",JSON.stringify(x)));
console.log("Mobile lesson QA: "+records.length+" successful, "+failures.length+" failed");
assert.equal(failures.length,0,"S&S mobile sidebar regression");
