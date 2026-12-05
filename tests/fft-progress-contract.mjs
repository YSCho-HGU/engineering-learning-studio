import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=p=>readFileSync(new URL('../signals-systems/'+p,import.meta.url),'utf8');
const createStorage=()=>{
 const map=new Map();
 return {getItem:k=>map.has(k)?map.get(k):null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)};
};
const local=createStorage(),session=createStorage(),events=[];
const sandbox={window:{localStorage:local,sessionStorage:session,dispatchEvent:x=>events.push(x.type)},CustomEvent:class{constructor(type){this.type=type}},Date,JSON};
runInNewContext(read('assets/ss-fft-progress.js'),sandbox);
const p=sandbox.window.SSFFTProgress;
assert.deepEqual(Object.keys(p.get().records),[]);
assert.equal(p.invalidate('01'),false,'Untouched lesson must not show stale evidence');
assert.equal(Object.keys(p.get().current).length,0,'No phantom current attempt');
assert.equal(p.publish({lesson:'03',level:'transfer-confirmed',evidence:{nativeResult:false,transfer:true}}),false);
assert.equal(p.publish({lesson:'03',level:'transfer-confirmed',evidence:{nativeResult:true,transfer:true,measurement:{error:'1e-12',answer:'private-answer'}}}),true);
assert.equal(p.get().records['03'].concept,'dft-fft-equivalence');
assert.equal('answer' in p.get().records['03'].evidence.measurement,false,'raw answers must never be stored');
assert.equal(p.get().records['03'].level,'transfer-confirmed');
assert.equal(p.get().current['03'].status,'verified','Newly verified activity must be marked current');
assert.equal(p.invalidate('03'),true);
assert.equal(p.get().records['03'].level,'transfer-confirmed','Reset must preserve historical mastery');
assert.equal(p.get().current['03'].status,'needs-recheck','Reset must invalidate only the current experiment');
assert.equal(p.invalidate('99'),false,'Unknown lesson must not be tracked');
assert.equal(p.publish({lesson:'03',level:'exploring',evidence:{prediction:true}}),true);
assert.equal(p.get().current['03'].status,'exploring','A new attempt is distinct from previous mastery');
assert.equal(p.get().records['03'].level,'transfer-confirmed','New exploration must not erase history');
assert.equal(p.publish({lesson:'03',level:'transfer-confirmed',evidence:{nativeResult:true,transfer:true}}),true);
assert.equal(p.get().current['03'].status,'verified','A fresh valid check clears stale state');

assert.equal(p.publish({lesson:'03',level:'exploring',evidence:{}}),true);
assert.equal(p.get().records['03'].level,'transfer-confirmed','an unverified click cannot erase verified evidence');
assert.equal(p.publish({lesson:'04',level:'transfer-confirmed',evidence:{nativeResult:true,transfer:true}}),true);
assert.equal(Object.keys(p.get().records).length,2);
p.setPersistence(true);
assert.equal(p.persistent(),true);
assert.ok(local.getItem('els-fft-progress-v1'));
p.clear('03');
assert.equal(p.get().records['03'],undefined);
assert.equal(p.get().records['04'].level,'transfer-confirmed');
p.setPersistence(false);
assert.equal(p.persistent(),false);
assert.equal(local.getItem('els-fft-progress-v1'),null);
p.clear();
assert.equal(Object.keys(p.get().records).length,0);
assert.equal(Object.keys(p.get().current).length,0,'Clear all must also erase current attempts');
assert.equal(p.clear('unknown'),false,'Unknown lesson may not erase records');
assert.equal(p.publish({lesson:'03',level:'transfer-confirmed',evidence:{nativeResult:true,transfer:true,measurement:{error:Infinity}}}),true);
assert.equal('error' in p.get().records['03'].evidence.measurement,false,'Nonfinite numeric evidence must not persist');
p.clear();
// Inject a forged persisted record and ensure it cannot be displayed as verified.
session.setItem('els-fft-progress-v1',JSON.stringify({schema:1,records:{
 '01':{schema:1,lesson:'01',concept:'frequency-units',level:'transfer-confirmed',
 at:new Date().toISOString(),evidence:{nativeResult:false,transfer:true}},
 '02':{schema:1,lesson:'02',concept:'observation-resolution',level:'transfer-confirmed',
 at:new Date().toISOString(),evidence:{nativeResult:true,transfer:true,answer:'private'}}
}}));
assert.equal(Object.keys(p.get().records).length,0,'Unverified or private imported records must be rejected');
session.removeItem('els-fft-progress-v1');
// A valid imported milestone can include unexpected top-level fields: never export them.
session.setItem('els-fft-progress-v1',JSON.stringify({schema:1,records:{
 '03':{schema:1,lesson:'03',concept:'dft-fft-equivalence',level:'transfer-confirmed',
 at:new Date().toISOString(),answer:'do-not-export-this',evidence:{nativeResult:true,transfer:true,measurement:{error:'1e-12'}}}
}}));
assert.equal(p.get().records['03'].level,'transfer-confirmed');
assert.equal('answer' in p.get().records['03'],false,'Unrecognized private fields should not be exported');
session.removeItem('els-fft-progress-v1');
const lessons=[
 ['01','assets/ss-fft01-discovery.js'],['02','assets/ss-fft02-discovery.js'],
 ['03','assets/ss-fft-study-path.js'],['04','assets/ss-dtmf-decoder.js'],
 ['05','assets/ss-fft-study-path.js'],['06','assets/ss-fft-study-path.js']
];
for(const [id,path] of lessons){
 const source=read(path);
 const marker=['03','05','06'].includes(id)?'"'+id+'"':'lesson:"'+id+'"';
 assert.ok(source.includes(marker),'Missing verified record '+id);
}
assert.match(read('assets/ss-fft-study-path.js'),/SSFFTProgress\?\.publish/, 'Shared FFT completion must publish evidence');
for(const page of ['applications-fft-lab.html','applications-fft-resolution.html','applications-dft-fft.html',
 'applications-fft-dtmf.html','applications-fft-sound-fingerprint.html','applications-fft-upload.html']){
 const html=read(page);
 assert.match(html,/ss-fft-progress\.js\?v=20261205-current2/,'Progress recorder missing '+page);
 assert.match(html,/applications-fft-progress\.html/,'Dashboard link missing '+page);
}
const dashboard=read('applications-fft-progress.html');
assert.match(dashboard,/ss-fft-progress-dashboard\.js/);
assert.match(dashboard,/fft-progress-lessons/);
new Function(read('assets/ss-fft-progress-dashboard.js'));
console.log('PASS: FFT dashboard record contract, privacy, six native signals, link integrity');
