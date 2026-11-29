#!/usr/bin/env node
// Chapter 1-8 S&S UI localization regression gate. No dependencies.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
function scan(src,ch){
 const out=[];
 const add=(kind,value)=>{const t=value.replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();if(t.length<2||t.length>240)return;const ko=/[가-힣]/.test(t),en=/[A-Za-z]/.test(t);if(!ko||t.includes('SSContentModel.pair('))return;if(!(en||/[·/|]/u.test(t)))return;out.push({chapter:ch,kind,text:t})};
 const patterns=[
 ["graph-property",/\b(?:plotTitle|graphTitle|axisTitle|xLabel|yLabel|xlabel|ylabel|legendTitle|legendLabel|chartTitle|traceLabel|graphLabel)\s*:\s*(['"`])((?:\\.|(?!\1)[^\\]){1,240}?)\1/g],
 ["ui-property",/\b(?:label|title|short|buttonText|caption|tooltip|ariaLabel)\s*:\s*(['"`])((?:\\.|(?!\1)[^\\]){1,240}?)\1/g],
 ["accessibility",/\b(?:aria-label|title|placeholder)=["']([^"']{1,240})["']/g],
 ["button",/<button\b[^>]*>([\s\S]{1,350}?)<\/button>/gi],
 ["graph-text",/<(?:text|figcaption|legend)\b[^>]*>([\s\S]{1,300}?)<\/(?:text|figcaption|legend)>/gi]
 ];
 for(const [kind,re] of patterns){for(const m of src.matchAll(re))add(kind,kind==="graph-property"||kind==="ui-property"?m[2]:m[1]);}
 return [...new Map(out.map(x=>[JSON.stringify(x),x])).values()];
}
const baseline=JSON.parse(fs.readFileSync(path.join(ROOT,'tests/ss-ui-language-baseline.json'),'utf8'));
const allowed=new Set(baseline.findings.map(x=>JSON.stringify(x)));
const legacy=JSON.parse(fs.readFileSync(path.join(ROOT,'tests/ss-unpaired-authoring-baseline.json'),'utf8'));
const legacySet=new Set(legacy.items.map(x=>JSON.stringify(x)));
const unpairedRe=/\b(title|label|desc|subtitle|short|caption|tooltip)\s*:\s*'((?:\\.|[^'\\])*)'/g;
const doubleQuotedRe=/\b(title|label|desc|subtitle|short|caption|tooltip)\s*:\s*"((?:\\.|[^"\\])*)"/g;
const authoredRe=/\b(title|label|desc|subtitle|short|caption|tooltip)\s*:\s*\{\s*en:\s*'((?:\\.|[^'\\])*)'\s*,\s*ko:\s*'((?:\\.|[^'\\])*)'\s*\}/g;
const mappedPairs=JSON.parse(fs.readFileSync(path.join(ROOT,'tests/ss-legacy-translation-pairs.json'),'utf8')).entries;
const missingConvertedPairs=[];
const invalidTranslationPairs=[];
for(const pair of mappedPairs){
 if(!pair.en?.trim()||!pair.ko?.trim()||/[가-힣]/.test(pair.en)||
    (!/[가-힣]/.test(pair.ko)&&pair.en!==pair.ko)){
  invalidTranslationPairs.push({chapter:pair.chapter,field:pair.field,source:pair.source});
 }
}
const invalidAuthored=[];
const scriptSyntaxErrors=[];
const newUnpaired=[];
const current=[];
let missing=0;
for(let ch=1;ch<=8;ch++){
 const file=path.join(ROOT,'signals-systems',`chapter${ch}.html`);
 if(!fs.existsSync(file)){console.error('Missing chapter:',file);missing++;continue;}
 const html=fs.readFileSync(file,'utf8');
 if(!html.includes('SSContentModel')){console.error('Content model integration missing:',file);missing++;}
 current.push(...scan(html,ch));
 for(const pair of mappedPairs.filter(x=>x.chapter===ch)){
  const literal=`window.SSContentModel.pair(${JSON.stringify(pair.en)},${JSON.stringify(pair.ko)})`;
  if(!html.includes(literal))missingConvertedPairs.push({chapter:ch,field:pair.field,source:pair.source});
 }
 for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
  if(/\btype\s*=\s*['"](?:application\/json|module)/i.test(match[1])||!match[2].trim())continue;
  try{new vm.Script(match[2],{filename:file});}
  catch(err){scriptSyntaxErrors.push({chapter:ch,error:err.message});}
 }
 for(const m of html.matchAll(unpairedRe)){
  const candidate={chapter:ch,field:m[1],value:m[2]};
  if(candidate.value.trim()&&!legacySet.has(JSON.stringify(candidate)))newUnpaired.push(candidate);
 }
 for(const m of html.matchAll(doubleQuotedRe)){
  if(m[2].trim())newUnpaired.push({chapter:ch,field:m[1],value:m[2]});
 }
 for(const m of html.matchAll(authoredRe)){
  if(!m[2].trim()||!m[3].trim()||/[가-힣]/.test(m[2])||!/[가-힣]/.test(m[3])){
   invalidAuthored.push({chapter:ch,field:m[1],en:m[2],ko:m[3]});
  }
 }
}
const novel=current.filter(x=>!allowed.has(JSON.stringify(x)));
const known=current.filter(x=>allowed.has(JSON.stringify(x)));
const report={chapters:8,known:known.length,newFindings:novel.length,missing,newUnpaired:newUnpaired.length,invalidAuthored:invalidAuthored.length,scriptSyntaxErrors:scriptSyntaxErrors.length,missingConvertedPairs:missingConvertedPairs.length,invalidTranslationPairs:invalidTranslationPairs.length,byChapter:Array.from({length:8},(_,i)=>({chapter:i+1,findings:current.filter(x=>x.chapter===i+1).length})),newItems:novel,newUnpairedItems:newUnpaired,invalidAuthoredItems:invalidAuthored,scriptErrors:scriptSyntaxErrors,missingConvertedPairs,invalidTranslationPairs};
if(process.argv.includes('--json'))console.log(JSON.stringify(report,null,2));
else {
 console.log('S&S Chapters 1-8 UI language audit:',JSON.stringify(report.byChapter));
 console.log('Existing baseline:',known.length,'New regressions:',novel.length,'Structural failures:',missing);
 for(const x of newUnpaired)console.error(`NEW UNPAIRED chapter${x.chapter} ${x.field}: ${x.value}`);
 for(const x of missingConvertedPairs)console.error(`MISSING PAIRED COPY chapter${x.chapter} ${x.field}: ${x.source}`);
 for(const x of invalidTranslationPairs)console.error(`INVALID TRANSLATION chapter${x.chapter} ${x.field}: ${x.source}`);
 for(const x of scriptSyntaxErrors)console.error(`SCRIPT SYNTAX chapter${x.chapter}: ${x.error}`);
 for(const x of invalidAuthored)console.error(`INVALID LANGUAGE PAIR chapter${x.chapter} ${x.field}: ${x.en} / ${x.ko}`);
 for(const x of novel)console.error(`NEW chapter${x.chapter} [${x.kind}] ${x.text}`);
}
if(novel.length||missing||newUnpaired.length||invalidAuthored.length||scriptSyntaxErrors.length||missingConvertedPairs.length||invalidTranslationPairs.length)process.exitCode=1;
