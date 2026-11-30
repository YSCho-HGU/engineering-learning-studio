import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
const header=read('signals-systems/assets/ss-common-header.js');
const overview=read('signals-systems/index.html');
const applications=read('signals-systems/applications.html');
assert.match(header,/applications\.href='\.\/applications\.html'/,'Shared menu must link to Applications');
assert.match(header,/fragment\.appendChild\(applications\)/,'Applications must appear in shared menu');
assert.match(header,/chapterNumber===8\?'\.\/applications\.html'/,'Chapter 8 next chapter must route to Applications');
assert.match(header,/dataset\.ssView='applications'/,'Applications active state must be supported');
assert.match(overview,/id="ss-learning-journey"/,'Original integrated Learning Map must remain');
assert.match(overview,/function applicationsCard\(\)/,'Overview must render live Applications card');
assert.match(overview,/href="\.\/applications\.html"/,'Overview must link to Applications');
assert.match(overview,/feedback-repository" content="YSCho-HGU\/engineering-learning-studio"/,'Feedback must target integrated repository');
assert.doesNotMatch(overview,/Applications · planned extension|Coming later · 추후 확장/,'Do not restore stale placeholder');
assert.match(overview,/<option value="applications">Applications<\/option>/,'Course picker must include Applications');
assert.match(applications,/id="part-a"/);assert.match(applications,/id="part-b"/);
assert.match(applications,/id="part-c"/);assert.match(applications,/id="part-d"/);
for(let ch=1;ch<=8;ch++){
 const source=read('signals-systems/chapter'+ch+'.html');
 assert.match(source,/ss-common-header\.js\?v=/,'Chapter '+ch+' must load the common header');
 assert.match(source,/ss-four-navigation/,'Chapter '+ch+' must preserve four arrows');
 assert.match(source,/href="\.\.\/"/,'Chapter '+ch+' must preserve Studio home');
}
assert.match(applications,/ss-common-header\.js\?v=/);
console.log('PASS: integrated Studio home, Learning Map, canonical feedback, Applications A-D, 8 chapters and static four-arrow navigation.');
