/* FFT Learning Dashboard record contract. Strict event schema, no raw answers. */
(function(g){
"use strict";
const KEY="els-fft-progress-v1",CONSENT="els-fft-progress-persist-v1";
const LESSONS=["01","02","03","04","05","06"];
const CONCEPTS=["frequency-units","observation-resolution","dft-fft-equivalence","dual-tone","harmonic-timbre","real-data"];
const LEVELS=["not-recorded","exploring","evidence-recorded","transfer-confirmed","revisit"];
let volatile={schema:1,records:{}};
const safeStorage=(type)=>{try{return type==="local"?g.localStorage:g.sessionStorage}catch(_){return null}};
function read(storage,key){try{const value=storage?.getItem(key);return value?JSON.parse(value):null}catch(_){return null}}
const persistent=()=>{try{return safeStorage("local")?.getItem(CONSENT)==="yes"}catch(_){return false}};
function validRecord(rec){
 return !!rec&&LESSONS.includes(rec.lesson)&&rec.concept===CONCEPTS[LESSONS.indexOf(rec.lesson)]&&LEVELS.includes(rec.level)&&
 Number.isFinite(Date.parse(rec.at||""))&&rec.schema===1&&typeof rec.evidence==="object"&&rec.evidence!==null&&
 Object.keys(rec.evidence).every(k=>["prediction","nativeResult","reflection","transfer","measurement"].includes(k))&&
 ["prediction","nativeResult","reflection","transfer"].every(k=>rec.evidence[k]===undefined||typeof rec.evidence[k]==="boolean")&&
 (rec.evidence.measurement===undefined||(
  rec.evidence.measurement!==null&&typeof rec.evidence.measurement==="object"&&!Array.isArray(rec.evidence.measurement)&&
  Object.entries(rec.evidence.measurement).every(([k,v])=>
   ["error","f0","peak","bin","unit","completedStages","criteria"].includes(k)&&
   (typeof v==="boolean"||typeof v==="number"&&Number.isFinite(v)||typeof v==="string"&&v.length<=80)
  )
 ))&&
 (rec.level!=="transfer-confirmed"||(rec.evidence.nativeResult===true&&rec.evidence.transfer===true))&&
 (rec.level!=="evidence-recorded"||rec.evidence.nativeResult===true);
}
function cleanData(raw){
 const result={schema:1,records:{}};
 if(raw?.schema!==1||!raw.records||typeof raw.records!=="object")return result;
 for(const lesson of LESSONS){
  const record=raw.records[lesson];
  if(!validRecord(record))continue;
  const evidence={};
  for(const key of ["prediction","nativeResult","reflection","transfer"])
   if(typeof record.evidence[key]==="boolean")evidence[key]=record.evidence[key];
  if(record.evidence.measurement){
   evidence.measurement={};
   for(const key of ["error","f0","peak","bin","unit","completedStages","criteria"]){
    const value=record.evidence.measurement[key];
    if(typeof value==="boolean"||typeof value==="number"&&Number.isFinite(value)||typeof value==="string"&&value.length<=80)
     evidence.measurement[key]=value;
   }
  }
  result.records[lesson]={schema:1,lesson,concept:record.concept,level:record.level,at:record.at,evidence};
 }
 return result;
}
function get(){
 const store=safeStorage(persistent()?"local":"session");
 const saved=cleanData(read(store,KEY));
 return {schema:1,records:{...saved.records,...volatile.records}};
}
function save(next){
 volatile=cleanData(next);
 try{safeStorage(persistent()?"local":"session")?.setItem(KEY,JSON.stringify(volatile))}catch(_){}
 g.dispatchEvent?.(new CustomEvent("ss-fft-progress-changed",{detail:{}}));
}
function publish(input){
 if(!input||!LESSONS.includes(input.lesson)||!LEVELS.includes(input.level))return false;
 const concept=CONCEPTS[LESSONS.indexOf(input.lesson)];
 const evidence={};
 for(const key of ["prediction","nativeResult","reflection","transfer"]){
  if(typeof input.evidence?.[key]==="boolean")evidence[key]=input.evidence[key];
 }
 if(input.evidence?.measurement&&typeof input.evidence.measurement==="object"){
  const allowed={};
  for(const [key,v] of Object.entries(input.evidence.measurement)){
   if(["error","f0","peak","bin","unit","completedStages","criteria"].includes(key)&&
     (typeof v==="number"&&Number.isFinite(v)||typeof v==="boolean"||typeof v==="string"&&v.length<=80))allowed[key]=v;
  }
  evidence.measurement=allowed;
 }
 if(input.level==="transfer-confirmed"&&!(evidence.nativeResult&&evidence.transfer))return false;
 if(input.level==="evidence-recorded"&&!evidence.nativeResult)return false;
 const next=get(),previous=next.records[input.lesson];
 const at=new Date().toISOString();
 next.records[input.lesson]={schema:1,lesson:input.lesson,concept,level:input.level,at,evidence};
 // A new unverified attempt may not silently erase older evidence; preserve the prior
 // milestone until a native reset explicitly sends a revisit event.
 if(input.level==="exploring"&&previous&&previous.level==="transfer-confirmed")return true;
 save(next);return true;
}
function clear(lesson){
 if(lesson!==undefined&&!LESSONS.includes(lesson))return false;
 const next=get();if(lesson)delete next.records[lesson];else next.records={};
 volatile=next;
 try{safeStorage("session")?.removeItem(KEY);safeStorage("local")?.removeItem(KEY)}catch(_){}
 save(next);return true;
}
function setPersistence(yes){
 const snapshot=get();
 try{
  if(yes)safeStorage("local")?.setItem(CONSENT,"yes");
  else {safeStorage("local")?.removeItem(CONSENT);safeStorage("local")?.removeItem(KEY)}
 }catch(_){}
 save(snapshot);
}
g.SSFFTProgress=Object.freeze({get,publish,clear,setPersistence,persistent,lessons:LESSONS.slice(),concepts:CONCEPTS.slice(),validRecord});
})(window);
