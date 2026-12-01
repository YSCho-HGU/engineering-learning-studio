/* Mobile/desktop navigation acceptance for the restored S&S sidebar and C learning journeys.
   Do not expect the retired inline mobile lesson-picker implementation. */
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir,writeFile} from "node:fs/promises";
await mkdir("tests/screenshots/mobile-navigation",{recursive:true});
const base=process.env.SS_TEST_BASE||"http://127.0.0.1:8765";
const c=["arrays","strings","standard-library","functions","pointer","structure","file-io","dynamic-memory","low-level-c","ai-coding"];
const cases=[
 ...Array.from({length:8},(_,i)=>({name:"SS Ch"+(i+1),url:"/signals-systems/chapter"+(i+1)+".html",ss:true})),
 ...c.map(name=>({name:"C "+name,url:"/c-programming/"+name+"/",ss:false})),
 {name:"SS Applications",url:"/signals-systems/applications.html",app:true}
];
const browser=await chromium.launch({headless:true}),failures=[],records=[];
try{
 for(const width of [390,1280]){
  const context=await browser.newContext({viewport:{width,height:850},reducedMotion:"reduce"});
  await context.addInitScript(()=>{localStorage.setItem("els-language","mixed");localStorage.setItem("els-theme-v2","neutral-dark");});
  for(const item of cases){
   const page=await context.newPage();
   try{
    const response=await page.goto(base+item.url,{waitUntil:"domcontentloaded",timeout:25000});
    assert.equal(response?.status(),200,item.name+" HTTP");
    if(item.ss){
      const nav=page.locator(".ss-layout-sidebar nav button").first();
      await nav.waitFor({state:"attached",timeout:12000});
      const count=await page.locator(".ss-layout-sidebar nav button").count();
      assert.ok(count>=4,"S&S sections must exist");
      const collapsed=await page.evaluate(()=>document.documentElement.dataset.ssSidebar==="collapsed");
      if(collapsed){
        await page.locator("#ss-sidebar-restore").click();
        await page.waitForFunction(()=>document.documentElement.dataset.ssSidebar==="expanded");
      }
      const second=page.locator(".ss-layout-sidebar nav button").nth(1);
      await second.evaluate(el=>el.click());
      await page.waitForTimeout(200);
      const active=await page.locator(".ss-layout-sidebar nav button:is(.active,.on,[aria-current='page'],[aria-current='true'])").count();
      assert.equal(active,1,"Selected S&S lesson must be unique");
      assert.ok((await page.locator("main").innerText()).length>120,"S&S lesson must render");
      if(width===390){
       const toggle=page.locator(".ss-side-toggle").first();
       await toggle.evaluate(el=>el.click());
       await page.waitForFunction(()=>document.documentElement.dataset.ssSidebar==="collapsed");
       assert.ok(await page.locator("#ss-sidebar-restore").isVisible(),"Collapsed navigation must be restorable");
      }
    }else if(!item.app){
      const nav=page.locator("#lesson-nav button[data-lesson],#lesson-nav button[data-nav],#lesson-nav button");
      await nav.first().waitFor({state:"attached",timeout:12000});
      assert.ok(await nav.count()>=2,"C lesson index");
      const second=nav.nth(1);
      await second.evaluate(el=>{for(let p=el.parentElement;p;p=p.parentElement)if(p.tagName==="DETAILS")p.open=true;el.click();});
      await page.waitForTimeout(180);
      assert.ok((await page.locator("#lesson").innerText()).length>90,"C selected lesson renders");
      const selected=await second.evaluate(el=>el.matches(".active,.current,.on,[aria-current],[aria-selected='true']"));
      assert.ok(selected,"C selected lesson highlighted");
    }else{
      assert.ok((await page.locator("main").innerText()).length>150,"Applications hub must render");
      assert.ok(await page.locator("#part-a").count()===1&&await page.locator("#part-d").count()===1,"Applications A-D anchors");
    }
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth);
    assert.ok(overflow<=12,"Page horizontal overflow "+overflow);
    if(width===390&&["SS Ch6","SS Ch8","C low-level-c","SS Applications"].includes(item.name))
      await page.screenshot({path:"tests/screenshots/mobile-navigation/"+item.name.replace(/[^a-z0-9]+/gi,"-")+".png",fullPage:false});
    records.push({name:item.name,width,lessonsChecked:!item.app,result:"PASS"});
   }catch(e){failures.push({name:item.name,width,error:String(e.message||e)});}
   finally{await page.close();}
  }
  await context.close();
 }
}finally{await browser.close();}
await writeFile("tests/screenshots/mobile-navigation/results.json",JSON.stringify({records,failures},null,2));
failures.slice(0,25).forEach(x=>console.error("NAV FAIL",JSON.stringify(x)));
console.log("Studio navigation: "+records.length+" passed, "+failures.length+" failed");
assert.equal(failures.length,0,"Mobile and desktop lesson navigation");
