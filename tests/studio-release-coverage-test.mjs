/* Release-policy integrity: do not silently remove core regression suites
 * or weaken verified SHA-based CI -> Pages -> live QA sequencing.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
const ci=read('.github/workflows/ci-studio.yml');
const deploy=read('.github/workflows/pages-deploy.yml');
const post=read('.github/workflows/pages-postdeploy-qa.yml');
const expected=[
 'tests/c-site-integrity.mjs',
 'tests/ss-guided-content-audit.mjs',
 'tests/ss-chapters-full-qa.mjs',
 'tests/ss-ch6-learning-direction-browser.mjs',
 'tests/studio-header-contract-e2e.mjs',
 'tests/header-layout-preflight.mjs',
 'tests/image-fft-browser.mjs',
 'tests/ss-applications-comprehensive-browser.mjs',
 'tests/studio-cross-course-state-e2e.mjs',
 'tests/studio-theme-math-e2e.mjs'
];
for(const test of expected)assert.ok(ci.includes(test),'Required baseline QA missing: '+test);
assert.match(ci,/let full = true;/,'full regression matrix required');
assert.match(ci,/release-gate:\s*\n\s*name: Studio release gate/,'stable release gate context');
assert.match(ci,/if: always\(\)/,'release gate must run even on upstream failure');
assert.match(ci,/STUDIO_GATE_NEEDS:/,'gate must use actual job results');
assert.match(deploy,/workflows: \["Studio CI - scoped quality gates"\]/,'Pages must depend on Studio CI');
assert.match(deploy,/workflow_run\.conclusion == 'success'/,'deploy only successful CI');
assert.match(deploy,/workflow_run\.head_branch == 'main'/,'deploy only main');
assert.match(deploy,/ref: \$\{\{ github\.event\.workflow_run\.head_sha \}\}/,'publish tested SHA only');
assert.match(deploy,/release_sha|RELEASE_SHA/i,'record release SHA in build-info');
assert.match(post,/workflows: \["Studio Pages - production"\]/,'postdeploy must follow Pages');
for(const test of ['tests/pages-production-smoke.mjs','tests/studio-deployed-smoke.mjs']){
 assert.ok(post.includes(test),'postdeploy verification removed: '+test);
}
assert.match(post,/test "\$\{\{ steps\.live\.outcome \}\}" = success/,'postdeploy failure must be reported');
console.log('PASS: baseline coverage and SHA-bound deployment topology');
