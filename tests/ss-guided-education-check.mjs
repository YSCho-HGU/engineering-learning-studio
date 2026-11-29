#!/usr/bin/env node
// Source-derived instructional QA for 62 native S&S Guided Labs.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=fs.readFileSync(path.join(root,'signals-systems/assets/ss-guided-learning-prompts.js'),'utf8');
new vm.Script(source,{filename:'ss-guided-learning-prompts.js'});
const data=source.match(/const tasks=(\{[\s\S]*?\});\nconst ch=/);
if(!data)throw Error('Lesson-specific guidance catalog not found');
const tasks=JSON.parse(data[1]);
const expected={1:9,2:9,3:7,4:8,5:8,6:6,7:7,8:8};
let checked=0;
for(const [ch,count] of Object.entries(expected)){
 if(tasks[ch]?.length!==count)throw Error('Chapter '+ch+' expected '+count+' guided tasks');
 const html=fs.readFileSync(path.join(root,'signals-systems','chapter'+ch+'.html'),'utf8');
 if(!html.includes('ss-guided-learning-prompts.js'))throw Error('Chapter '+ch+' omits coaching script');
 for(const [i,row] of tasks[ch].entries()){
  if(row.length!==4||row.some(s=>typeof s!=='string'||s.trim().length<18))throw Error('Chapter '+ch+' lesson '+(i+1)+' lacks a meaningful action or observation');
  if(/[가-힣]/.test(row[0]+row[2]))throw Error('Korean leaked into English prompt: '+ch+'/'+i);
  if(!/[가-힣]/.test(row[1])||!/[가-힣]/.test(row[3]))throw Error('Missing Korean learning prompt: '+ch+'/'+i);
  checked++;
 }
}
const ctl=fs.readFileSync(path.join(root,'signals-systems/assets/ss-guided-lab-controller.js'),'utf8');
new vm.Script(ctl,{filename:'ss-guided-lab-controller.js'});
if(ctl.includes("c.label.split(' / ')"))throw Error('Guided controller still splits localized labels');
console.log('S&S 62 Guided Lab action/observation pairs verified across 8 chapters.');
