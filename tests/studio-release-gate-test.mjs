import assert from 'node:assert/strict';
import fs from 'node:fs';
import {scopeJobs,validateGate,validateBaseline} from './studio-release-gate.mjs';

const scopes=Object.keys(scopeJobs);
function make(flags) {
 const outputs=Object.fromEntries(scopes.map(k=>[k,flags.includes(k)?'true':'false']));
 const state={changes:{result:'success',outputs}};
 for (const [scope,jobs] of Object.entries(scopeJobs)) for (const job of jobs) {
  state[job]={result:flags.includes(scope)?'success':'skipped'};
 }
 return state;
}
assert.equal(validateGate(make(scopes)).ok,true,'full green');
assert.equal(validateGate(make(['chapters'])).ok,true,'scoped green with intended skips');
for (const job of Object.values(scopeJobs).flat()) {
 const state=make(scopes);state[job].result='failure';
 assert.equal(validateGate(state).ok,false,'failure '+job+' must block');
 state[job].result='cancelled';
 assert.equal(validateGate(state).ok,false,'cancelled '+job+' must block');
 state[job].result='skipped';
 assert.equal(validateGate(state).ok,false,'missing required '+job+' must block');
}
for (const scope of scopes) {
 const state=make(scopes.filter(x=>x!==scope));
 state[scopeJobs[scope][0]].result='success';
 assert.equal(validateGate(state).ok,false,'unexpected job run '+scope+' must block');
}
const noScope=make([]);assert.equal(validateGate(noScope).ok,false,'empty scope must block');
const failedDetector=make(scopes);failedDetector.changes.result='failure';
assert.equal(validateGate(failedDetector).ok,false,'classifier failure must block');
const missing=make(scopes);delete missing['shared-browser'];
assert.equal(validateGate(missing).ok,false,'missing evidence must block');

const baseline=JSON.parse(fs.readFileSync('.github/release-baseline.json','utf8'));
assert.deepEqual(validateBaseline(baseline),[],'signed-off production baseline shape');
console.log('PASS release gate contract: all scenarios, including failure, missing and accidental skip');
