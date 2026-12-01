import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=path=>fs.readFileSync(path,'utf8');
const prefix='signals-systems/';
const common=read(prefix+'assets/ss-common-header.js');
assert.match(common,/Expected four static navigation controls/,'Shared JS must bind pre-authored arrows rather than recreate them');
assert.match(common,/studioLink\.href=location\.hostname/,'Studio Home must resolve to the integrated ELS portal');
assert.match(common,/applications\.href='\.\/applications\.html'/,'Applications must be included in the S&S menu');
assert.doesNotMatch(common,/existing\.remove\(\)/,'Do not remove pre-authored arrows at runtime');
for(const page of ['index.html',...Array.from({length:8},(_,i)=>'chapter'+(i+1)+'.html'),'applications.html']){
 const html=read(prefix+page);
 const header=html.slice(html.indexOf('<header '),html.indexOf('</header>')+9);
 assert.ok(header.includes('href="../"'),'Studio Home link must point outside S&S on '+page);
 assert.ok(header.includes('ss-language-icon'),'Shared language icon missing on '+page);
 assert.ok(html.includes('../assets/els-course-header.css'),'Shared header stylesheet missing on '+page);
 assert.ok(html.includes('ss-common-header.js?v=restore-20261130'),'Restored controller version missing on '+page);
 if(/^chapter[1-8]\.html$/.test(page)||page==='applications.html'){
  assert.equal((header.match(/class="ss-chapter-arrow /g)||[]).length,4,'Four SVG arrow controls required on '+page);
  assert.equal((header.match(/<svg /g)||[]).length,4,'SVG arrow icons required on '+page);
 }
 if(page==='chapter8.html')assert.match(header,/href="\.\/applications\.html"/,'Chapter 8 must navigate forward to Applications');
}
assert.match(read(prefix+'index.html'),/ss-common-language-select/,'Overview must use the shared language selector');
assert.doesNotMatch(read(prefix+'index.html'),/ss-language-label-text">Language/,'Obsolete language label must not return');

const graphJs=read(prefix+'assets/ss-graph-math.js');
const graphCss=read(prefix+'assets/ss-graph-math.css');
const formulaCss=read(prefix+'assets/ss-formula-standard.css');
assert.match(graphJs,/function typesetCaptionText\(/,'Plot title, axis note and legend math typesetting must remain');
assert.match(graphJs,/typesetCaptionText\(\)/,'Plot math typesetting must be invoked during enhancement');
for(const token of ['X[k]','|H(e^{jΩ})|','Δf']) assert.ok(graphJs.includes(token),'Graph math mapping missing '+token);
assert.match(graphCss,/\.ss-graph-caption-math/,'Math caption CSS must be present');
assert.match(formulaCss,/@media\(max-width:700px\)/,'Mobile math overflow protection must remain');
for(const asset of ['ss-guided-lab-contract.js','ss-guided-lab-controller.js','ss-guided-lab-shared.css']) {
 assert.ok(fs.existsSync(prefix+'assets/'+asset),'Recent Guided Lab asset must remain: '+asset);
}
assert.match(read(prefix+'index.html'),/id="ss-learning-journey"/,'Integrated Learning Map must not be removed');
assert.match(read(prefix+'index.html'),/feedback-repository" content="YSCho-HGU\/engineering-learning-studio"/,'Feedback must use integrated repository');

console.log('PASS: restored S&S header contract across overview, Ch1-8 and Applications.');
