/* Regression: authored Chapter 6 understanding card should typeset math, and
   the parameter card should not echo the same assessment question. */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const root='signals-systems/assets/';
const raw=fs.readFileSync(root+'ss-ch567-authored.js','utf8');
const controller=fs.readFileSync(root+'ss-ch567-authored-controller.js','utf8');
const context={window:{}};context.window.window=context.window;
vm.runInNewContext(raw,context);
const lesson=context.window.SSCh567Authored[6][0];
assert.match(lesson.answer.en,/\\\(e\^\{j/,'explanation must use typeset-ready math');
assert.match(lesson.answer.ko,/\\\(e\^\{j/,'Korean answer must use typeset-ready math');
assert.match(lesson.question.en,/\\\(\\Omega/,'question must use inline math');
assert.ok(!controller.includes('put(block,item.question);'),'no duplicate question inside controls');
assert.ok(controller.includes("controls.querySelector('.ss-authored-predict-question')?.remove();"),'remove stale repeated question');
assert.ok(controller.includes('katex.renderToString'),'render authored inline expressions');
const frequency=fs.readFileSync(root+'ss-ch6-frequency-foundations.js','utf8');
assert.ok(!frequency.includes('"Ω = 2πF rad/sample"'),'Avoid competing inline converters in changing metric caption');
assert.ok(frequency.includes('Converted from F to rad/sample'),'Preserve a descriptive metric explanation');
console.log('PASS: Chapter 6 authored math and question de-duplication');