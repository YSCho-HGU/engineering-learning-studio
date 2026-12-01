/* Studio CI release gate: fail closed if any required scoped QA is not green.
 * The gate is intentionally the one stable required check for branch protection.
 */
import fs from 'node:fs';

export const scopeJobs = Object.freeze({
 c: ['c-static','c-browser'],
 chapters: ['chapters'],
 apps: ['apps-static','apps-labs','apps-fft'],
 shared: ['shared-static','shared-browser'],
 admin: ['admin']
});

export function validateGate(needs) {
 const errors = [], expected = new Set();
 const changes = needs?.changes;
 if (changes?.result !== 'success') errors.push('change-scope detection did not succeed');
 const activeScopes = Object.keys(scopeJobs).filter(k => changes?.outputs?.[k] === 'true');
 if (!activeScopes.length) errors.push('no active scope detected (fail closed)');
 for (const scope of activeScopes) for (const job of scopeJobs[scope]) expected.add(job);
 for (const [scope, jobs] of Object.entries(scopeJobs)) {
  for (const job of jobs) {
   const outcome = needs?.[job]?.result;
   if (!outcome) errors.push('missing result for '+job);
   else if (outcome !== (expected.has(job) ? 'success' : 'skipped')) {
    errors.push(job+'='+outcome+'; expected '+(expected.has(job)?'success':'skipped')+' (scope '+scope+')');
   }
  }
 }
 return {ok:errors.length === 0,errors,activeScopes,expectedJobs:[...expected]};
}

export function validateBaseline(baseline) {
 const errors=[];
 if (baseline?.schemaVersion!==1) errors.push('baseline schema');
 if (!/^[0-9a-f]{40}$/.test(baseline?.releaseCommit||'')) errors.push('baseline SHA');
 if (baseline?.acceptance?.ciJobsPassed!==10) errors.push('expected full Studio CI baseline');
 if (baseline?.acceptance?.productionSmokePassed!==54 || baseline?.acceptance?.productionSmokeFailed!==0) errors.push('baseline smoke result');
 for (const key of ['studioCI','pagesProduction','postdeployQA']) {
  if (!baseline?.evidence?.[key]?.startsWith('https://github.com/')) errors.push('missing '+key+' evidence');
 }
 return errors;
}

if (process.argv[1]?.endsWith('studio-release-gate.mjs')) {
 const baseline=JSON.parse(fs.readFileSync('.github/release-baseline.json','utf8'));
 const problems=validateBaseline(baseline);
 if (!process.env.STUDIO_GATE_NEEDS) problems.push('STUDIO_GATE_NEEDS was not provided');
 else {
  const result=validateGate(JSON.parse(process.env.STUDIO_GATE_NEEDS));
  problems.push(...result.errors);
  console.log('Active QA scopes:',result.activeScopes.join(', ') || '(none)');
  console.log('Required completed jobs:',result.expectedJobs.join(', '));
 }
 if (problems.length) {
  for (const problem of problems) console.error('FAIL Studio release gate: '+problem);
  process.exitCode=1;
 } else console.log('PASS Studio release gate: all required suites succeeded and the baseline is valid');
}
