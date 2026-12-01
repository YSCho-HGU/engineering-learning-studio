/* Studio header acceptance: two intentional header adapters, one language/theme model.
   The restored S&S static-SVG adapter must not be replaced by the C composer. */
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {chromium} from "playwright";
import {mkdir,writeFile} from "node:fs/promises";
const port=8798,base="http://127.0.0.1:"+port+"/";
const server=spawn("python3",["-m","http.server",String(port),"--bind","127.0.0.1"],{stdio:"ignore"});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
await sleep(1200);
await mkdir("qa/header-screenshots",{recursive:true});
const browser=await chromium.launch({headless:true}),records=[],failures=[];
const c=["arrays","strings","standard-library","functions","pointer","structure","file-io","dynamic-memory","low-level-c","ai-coding"].map(x=>"c-programming/"+x+"/");
const ss=["signals-systems/index.html#overview","signals-systems/index.html#map",...Array.from({length:8},(_,i)=>"signals-systems/chapter"+(i+1)+".html"),"signals-systems/applications.html"];
const views=["","c-programming/",...c,...ss];
try{
 for(const width of [390,1280]){
  const context=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});
  for(const view of views){
   const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));
   try{
    await page.addInitScript(()=>{localStorage.setItem("els-language","mixed");localStorage.setItem("els-theme-v2","neutral-dark");});
    const response=await page.goto(base+view,{waitUntil:"domcontentloaded",timeout:20000});
    assert.equal(response?.status(),200,"Site route HTTP");
    const isSS=view.startsWith("signals-systems/");
    const isC=view.startsWith("c-programming/");
    const isChapter=/signals-systems\/chapter[1-8]\.html/.test(view);
    if(isSS){
      const header=page.locator("header.ss-common-header").first();
      await header.waitFor({state:"attached",timeout:9000});
      const arrows=header.locator(".ss-four-navigation .ss-chapter-arrow");
      if(isChapter||view==="signals-systems/applications.html"){
       assert.equal(await arrows.count(),4,"S&S four authored navigation arrows");
       assert.equal(await arrows.locator("svg").count(),4,"Each S&S arrow retains SVG");
      }
      const home=header.locator(".ss-common-home");
      assert.equal(await home.count(),1,"Studio Home link exists");
      const homeUrl=new URL(await home.getAttribute("href"),page.url());
      assert.ok(!homeUrl.pathname.includes("signals-systems"),"Studio Home must leave S&S course");
      assert.equal(await header.locator(".ss-common-language-select").count(),1,"One S&S language picker");
      assert.equal(await header.locator("[data-els-theme-picker]").count(),1,"One S&S theme picker");
      if(isChapter){
       const n=Number(view.match(/chapter([1-8])/)[1]);
       if(n===1)assert.equal(await arrows.first().getAttribute("aria-disabled"),"true","Ch1 previous boundary");
       if(n===8)assert.match(await arrows.last().getAttribute("href")||"",/applications\.html/,"Ch8 next opens Applications");
      }
      const rects=await header.evaluate(el=>[...el.querySelectorAll(".ss-four-navigation .ss-chapter-arrow,.ss-common-actions select")].map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,width:r.width,height:r.height}}));
      assert.ok(rects.every(x=>x.width>=20&&x.height>=20&&x.left>=-4&&x.right<=width+4),"S&S header controls must fit");
    }else if(isC&&view!=="c-programming/"){
      const header=page.locator(".c-ss-header,header.els-course-header").first();
      await header.waitFor({state:"attached",timeout:8000});
      assert.equal(await header.locator("#c-shared-language select").count(),1,"C native language picker");
      assert.ok(await header.locator(".c-four-navigation .ss-chapter-arrow,.ss-four-navigation .ss-chapter-arrow,.c-four-navigation button").count()>=4,"C section navigation");
      assert.equal(await header.locator("[data-els-theme-picker]").count(),1,"C theme picker");
    }else{
      assert.ok((await page.locator("body").innerText()).length>100,"Studio/course Home content");
    }
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert.ok(overflow<=12,"Viewport horizontal overflow "+overflow);
    if(isSS&&isChapter&&[5,8].includes(Number(view.match(/chapter([1-8])/)[1]))){
      await page.screenshot({path:"qa/header-screenshots/"+view.match(/chapter[1-8]/)[0]+"-"+width+".png",fullPage:false});
    }
    records.push({view,width,result:"PASS",errors:errors.slice(0,3)});
   }catch(e){failures.push({view,width,error:String(e.message||e),pageErrors:errors.slice(0,4)});}
   finally{await page.close();}
  }
  await context.close();
 }
}finally{await browser.close();server.kill();}
await writeFile("qa/header-screenshots/contract.json",JSON.stringify({records,failures},null,2));
for(const item of failures.slice(0,15))console.error("HEADER FAIL",JSON.stringify(item));
console.log("Studio header acceptance: "+records.length+" passes, "+failures.length+" failures");
assert.equal(failures.length,0,"Header control regression");
