#!/usr/bin/env node
// Validates all migrated legacy S&S pairs in all three presentation modes.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const pairs=JSON.parse(fs.readFileSync(path.join(root,'tests/ss-legacy-translation-pairs.json'),'utf8')).entries;
const source=fs.readFileSync(path.join(root,'signals-systems/assets/ss-content-model.js'),'utf8');
let selected='en';
const window={ELSLanguage:{get:()=>selected}};
vm.runInNewContext(source,{window,localStorage:{getItem:()=>null}},{filename:'ss-content-model.js'});
const api=window.SSContentModel;
if(pairs.length!==407)throw Error('Expected 407 migrated authoring entries, got '+pairs.length);
const samples=[.25,.5,.75];
let checked=0;
for(const item of pairs){
 for(const mode of ['en','ko','mixed']){
  selected=mode;
  const expected=mode==='en'?item.en:mode==='ko'?item.ko:(item.en===item.ko?item.en:item.en+' · '+item.ko);
  const value=api.pair(item.en,item.ko);
  if(value!==expected)throw Error('Direct pair mismatch: chapter '+item.chapter+' '+item.source+' '+mode);
  // Match the runtime pattern used by migrated chapter source:
  // an accessor resolves the current language when a chart or module reads it.
  const model={get label(){return window.SSContentModel.pair(item.en,item.ko)},samples};
  const localized=api.model(model);
  if(localized.label!==expected)throw Error('Double localization: chapter '+item.chapter+' '+item.source+' '+mode);
  if(localized.samples.join(',')!=='0.25,0.5,0.75')throw Error('Numeric state was changed');
  checked++;
 }
}
console.log('S&S multilingual pair matrix: '+checked+' checks passed across 407 entries and 3 modes.');
