import {chromium} from "@playwright/test";
const base=(process.env.SS_TEST_BASE||"http://127.0.0.1:8765").replace(/\/$/,"");
const b=await chromium.launch({headless:true});
try{
 for(const width of [390,1280]){
 const page=await b.newPage({viewport:{width,height:844}});
 await page.addInitScript(()=>{
  window.__fftEvents=[];
  const prop=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"checked");
  Object.defineProperty(HTMLInputElement.prototype,"checked",{
   configurable:true,
   get(){return prop.get.call(this)},
   set(v){if(this.id==="fft-known")window.__fftEvents.push({kind:"setter",value:v,stack:new Error().stack?.slice(0,500)});return prop.set.call(this,v)}
  });
  for(const type of ["pointerdown","pointerup","click","input","change"]){
   document.addEventListener(type,event=>{
    if(event.target?.id==="fft-known"||event.target?.closest?.(".ss-fft-check")){
     window.__fftEvents.push({kind:type,tag:event.target.tagName,checked:document.getElementById("fft-known")?.checked,isTrusted:event.isTrusted});
    }
   },true);
  }
 });
 await page.goto(base+"/signals-systems/applications-fft-lab.html",{waitUntil:"load"});
 const checkbox=page.locator("#fft-known"),label=page.locator(".ss-fft-check");
 const before=await checkbox.isChecked();
 await label.click();
 const after=await checkbox.isChecked();
 const result=await page.evaluate(()=>({checked:document.getElementById("fft-known")?.checked,events:window.__fftEvents,html:document.querySelector(".ss-fft-check")?.outerHTML}));
 console.log(JSON.stringify({width,before,after,...result}));
 await page.close();
 }
}finally{await b.close()}
