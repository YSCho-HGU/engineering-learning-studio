/* Source of truth and compatibility audit.
 * Existing course-local mirror files are migration debt, not a deployment error,
 * as long as active shared CSS mirrors match the canonical source.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync(p,'utf8');
const canonical=['assets/design-system.css','assets/design-system.version.json','assets/els-theme-v2.css','assets/els-theme-v2.js','assets/els-language.js'];
for(const file of canonical)assert.ok(fs.existsSync(file),'missing canonical asset: '+file);
let cssMirrors=0;
for(const basename of ['design-system.css','els-theme-v2.css']){
 const mirror='signals-systems/assets/'+basename;
 if(!fs.existsSync(mirror))continue;
 assert.equal(read(mirror),read('assets/'+basename),'CSS mirror differs from canonical '+basename);
 cssMirrors++;
}
for(const file of ['assets/els-theme-v2.js','assets/els-header-controls.js','assets/els-language.js','signals-systems/assets/ss-common-header.js','signals-systems/assets/els-language.js']){
 if(fs.existsSync(file))new vm.Script(read(file),{filename:file});
}
const theme=read('assets/els-theme-v2.js'),header=read('assets/els-header-controls.js');
assert.ok(theme.includes('choices:CHOICES.map'),'theme controller must expose canonical palette');
assert.ok(header.includes('win.ELSTheme.choices'),'global header must use canonical palette');
assert.ok(!header.includes('const themes=[['),'no second palette hardcoding in global header');
for(const page of ['index.html','c-programming/index.html']){
 assert.match(read(page),/els-header-controls\.js/,'global portal header is required in '+page);
}
for(const page of ['signals-systems/index.html',...Array.from({length:8},(_,i)=>'signals-systems/chapter'+(i+1)+'.html')]){
 const html=read(page);
 assert.match(html,/ss-common-header\.css/,'S&S chapter must load its shared header CSS: '+page);
 assert.match(html,/ss-common-header\.js/,'S&S chapter must load its shared header JS: '+page);
 assert.match(html,/els-language\.js/,'S&S language state contract required: '+page);
}
const manifest=JSON.parse(read('assets/design-system.version.json'));
assert.deepEqual(manifest.themes,['white-clean','warm-neutral','warm-dark','navy-dark','neutral-dark']);
assert.equal(manifest.accessibility_target,'WCAG 2.2 AA');
console.log('PASS: shared design tokens, header adapters and palette. CSS compatibility mirrors:',cssMirrors);
if(cssMirrors)console.log('Migration debt: identical course-local CSS mirrors still exist. Remove them only after page references are moved.');
