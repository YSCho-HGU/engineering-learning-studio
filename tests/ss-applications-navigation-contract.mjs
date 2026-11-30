import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
const header=read('signals-systems/assets/ss-common-header.js');
const overview=read('signals-systems/index.html');
const applications=read('signals-systems/applications.html');
assert.match(header,/applications\.href='\.\/applications\.html'/,'Header must link to Applications');
assert.match(header,/fragment\.appendChild\(applications\)/,'Applications must be in the chapter menu');
assert.match(header,/target===9&&direction===1/,'Chapter 8 next arrow must route to Applications');
assert.match(header,/dataset\.ssView='applications'/,'Applications active state must be supported');
assert.match(overview,/ss-application-entry[^]*?href="\.\/applications\.html"/,'Overview must expose Applications');
assert.match(overview,/aria-label="Applications · Part A–D"/,'Learning Map must show active Applications');
assert.doesNotMatch(overview,/Applications · planned extension|Coming later · 추후 확장/,'Stale planned-applications label');
assert.match(overview,/<option value="applications">Applications<\/option>/,'Course picker must include Applications');
assert.match(applications,/id="part-a"/);assert.match(applications,/id="part-b"/);assert.match(applications,/id="part-c"/);assert.match(applications,/id="part-d"/);
for(let ch=1;ch<=8;ch++){
 const source=read('signals-systems/chapter'+ch+'.html');
 assert.match(source,/ss-common-header\.js\?v=20261130-applications-restored/,'Chapter '+ch+' needs cache-busted shared header');
}
assert.match(applications,/ss-common-header\.js\?v=20261130-applications-restored/);
console.log('PASS: Applications routes present in chapter header, Chapter 8 arrow, Overview, Learning Map, 8 chapter pages and Part A-D.');
