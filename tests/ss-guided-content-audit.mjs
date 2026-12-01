/* Chapter 1-8 authored Guided Lab source audit.
 * Keeps experimental engines untouched; checks the student-facing content contract.
 */
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const root='signals-systems/';
const read=path=>fs.readFileSync(root+path,'utf8');
for(let ch=1;ch<=8;ch++){
  const html=read('chapter'+ch+'.html');
  assert.match(html,/ss-guided-lab-contract\.js/,'Chapter '+ch+' must keep the shared Guided Lab contract');
  if(ch<=4){
    assert.match(html,/ss-foundations-standard\.js/,'Chapter '+ch+' must keep foundation stage guidance');
    assert.match(html,/ss-foundation-card-math\.js/,'Chapter '+ch+' must typeset formula cards');
  }else if(ch<=7){
    assert.match(html,/ss-ch567-authored-controller\.js/,'Chapter '+ch+' must retain authored teaching copy');
  }else{
    assert.match(html,/ss-ch8-prose-math\.js/,'Chapter 8 must retain its prose-math renderer');
  }
}
const sandbox={window:{}};
vm.runInNewContext(read('assets/ss-ch567-authored.js'),sandbox);
const chapters=sandbox.window.SSCh567Authored;
for(const ch of [5,6,7]){
  assert.ok(Array.isArray(chapters[ch])&&chapters[ch].length>0,'Chapter '+ch+' authored lessons');
  for(const [i,lesson] of chapters[ch].entries()){
    for(const key of ['question','answer']){
      assert.ok(lesson[key]?.en && lesson[key]?.ko,'Bilingual '+ch+'.'+(i+1)+' '+key);
      for(const lang of ['en','ko']){
        const phrase=lesson[key][lang];
        assert.doesNotMatch(phrase,/(?:e\^\(|X\(e\^\(|Σx\[n\])/,
          'Unrendered exponent/DTFT in '+ch+'.'+(i+1)+' '+key+'.'+lang);
        const starts=(phrase.match(/\\\(/g)||[]).length;
        const ends=(phrase.match(/\\\)/g)||[]).length;
        assert.equal(starts,ends,'Balanced inline math in '+ch+'.'+(i+1)+' '+key+'.'+lang);
      }
    }
  }
}
const controller=read('assets/ss-ch567-authored-controller.js');
assert.match(controller,/katex\.renderToString/,'Render explicitly authored inline equations');
assert.doesNotMatch(controller,/put\(block,item\.question\)/,'Do not repeat quiz in Change controls');
assert.doesNotMatch(controller,/put\(slot,item\.question\)/,'Do not repeat quiz in Predict controls');
assert.match(controller,/put\(\$\('\.question > p'\),item\.question\)/,'Keep single end-of-lab check');
console.log('PASS: Chapter 1-8 Guided Lab source/content audit');
