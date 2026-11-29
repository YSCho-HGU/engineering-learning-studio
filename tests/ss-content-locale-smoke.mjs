#!/usr/bin/env node
// Lightweight no-browser contract test for the shared S&S content-model renderer.
import fs from 'node:fs';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=fs.readFileSync(path.join(root,'signals-systems/assets/ss-content-model.js'),'utf8');
let selectedMode='mixed';
const window={ELSLanguage:{get:()=>selectedMode}};
vm.runInNewContext(source,{window,localStorage:{getItem:()=>null}},{filename:'ss-content-model.js'});
const api=window.SSContentModel;
if(!api)throw Error('SSContentModel failed to initialize');
const sample={title:{en:'Convolution output',ko:'컨벌루션 출력'},controls:[{label:{en:'Output index n',ko:'출력 인덱스 n'}}]};
for(const mode of ['en','ko','mixed']){
 selectedMode=mode;
 const dynamic={get label(){return window.SSContentModel.pair('Convolution output','컨벌루션 출력')}};
 const dynamicModel=api.model(dynamic,mode);
 if(mode==='en'&&dynamicModel.label!=='Convolution output')throw Error('Dynamic getter English failed');
 if(mode==='ko'&&dynamicModel.label!=='컨벌루션 출력')throw Error('Dynamic getter Korean failed');
 if(mode==='mixed'&&dynamicModel.label!=='Convolution output · 컨벌루션 출력')throw Error('Double localized Mixed pair');
 const data=api.model(sample,mode);
 const title=data.title;
 const label=data.controls[0].label;
 const action=api.pair('Reset','초기화',mode);
 if(mode==='en'&&(/[가-힣]/.test(title+label+action)||!title.includes('Convolution')))throw Error('English-only failed');
 if(mode==='ko'&&(!title.includes('컨벌루션')||!label.includes('출력')||!action.includes('초기화')))throw Error('Korean-only failed');
 if(mode==='mixed'&&(!title.startsWith('Convolution')||!title.includes('컨벌루션')||!action.includes('Reset')))throw Error('Mixed mode failed');
}
console.log('S&S content-model locale smoke: en, ko, mixed passed');
