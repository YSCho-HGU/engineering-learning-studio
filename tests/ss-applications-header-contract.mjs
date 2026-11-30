#!/usr/bin/env node
/* Signals & Systems Ch1–8 and Applications header integration contract. */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {join} from "node:path";
const chapters=Array.from({length:8},(_,i)=>`chapter${i+1}.html`);
const applications=[
 "applications.html","applications-lab.html","applications-system-lab.html",
 "applications-system-compare.html","applications-dft-fft.html",
 "applications-fft-lab.html","applications-fft-resolution.html",
 "applications-fft-dtmf.html","applications-fft-sound-fingerprint.html",
 "applications-fft-upload.html","applications-fft-image.html",
 "applications-chirp-stft.html"
];
const pages=[...chapters,...applications];
let checked=0;
for(const name of pages){
 const html=readFileSync(join("signals-systems",name),"utf8");
 assert.match(html,/ss-common-header\.css/,name+" missing S&S header layer");
 assert.match(html,/(?:ss-common-header|els-course-header)\.css/,name+" missing effective course header stylesheet");
 assert.match(html,/(?:ss-common-header|els-header-controls)\.js/,name+" missing header controller");
 assert.match(html,/ss-common-header\.js/,name+" missing S&S header behavior");
 const head=html.slice(0,html.indexOf("</head>"));
 assert.ok(head.includes("ss-common-header.css"),name+" header CSS must load in head");
 assert.match(html,/ss-common-header/,name+" missing standard header element");
 assert.ok(html.indexOf("ss-common-header.css")<html.indexOf("</head>"),name+" header CSS must load in head");
 checked++;
}
const css=readFileSync("assets/els-course-header.css","utf8");
assert.match(css,/ss-chapter-arrow svg/,"Shared design system must support SVG arrow dimensions");
const controller=readFileSync("signals-systems/assets/ss-common-header.js","utf8");
assert.match(controller,/ss-four-navigation/,"S&S chapter arrows must be created dynamically");
assert.match(controller,/target===9&&direction===1/,"Chapter 8 must link forward to Applications");
console.log("PASS Signals & Systems common header contract: "+checked+" pages (8 chapters, 12 Applications)");
