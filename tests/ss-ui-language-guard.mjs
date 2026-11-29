#!/usr/bin/env node
// Chapter 1-8 S&S UI localization regression gate. No dependencies.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
function scan(src,ch){
 const out=[];
 const add=(kind,value)=>{const t=value.replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();if(t.length<2||t.length>240)return;const ko=/[가-힣]/.test(t),en=/[A-Za-z]/.test(t);if(!ko)return;if(!(en||/[·/|]/u.test(t)))return;out.push({chapter:ch,kind,text:t})};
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
const current=[];
let missing=0;
for(let ch=1;ch<=8;ch++){
 const file=path.join(ROOT,'signals-systems',`chapter${ch}.html`);
 if(!fs.existsSync(file)){console.error('Missing chapter:',file);missing++;continue;}
 const html=fs.readFileSync(file,'utf8');
 if(!html.includes('SSContentModel')){console.error('Content model integration missing:',file);missing++;}
 current.push(...scan(html,ch));
}
const novel=current.filter(x=>!allowed.has(JSON.stringify(x)));
const known=current.filter(x=>allowed.has(JSON.stringify(x)));
const report={chapters:8,known:known.length,newFindings:novel.length,missing,byChapter:Array.from({length:8},(_,i)=>({chapter:i+1,findings:current.filter(x=>x.chapter===i+1).length})),newItems:novel};
if(process.argv.includes('--json'))console.log(JSON.stringify(report,null,2));
else {
 console.log('S&S Chapters 1-8 UI language audit:',JSON.stringify(report.byChapter));
 console.log('Existing baseline:',known.length,'New regressions:',novel.length,'Structural failures:',missing);
 for(const x of novel)console.error(`NEW chapter${x.chapter} [${x.kind}] ${x.text}`);
}
if(novel.length||missing)process.exitCode=1;
