/* Native visible-copy localization for Chapters 1–4.
 * Derived DOM presentation only; never modifies authored/numeric lesson models.
 * English mode must not leak bilingual instructional text in legacy graph notes. */
(function(){
"use strict";
const ORIGINAL=new WeakMap(),hangul=/[가-힣]/;
const authored={
 "n=3일 때 유효 k를 직접 나열하고 곱을 더해 보세요.":["At n=3, list the valid k indices and add the products.","n=3일 때 유효 k를 직접 나열하고 곱을 더해 보세요."],
 "펄스의 The width is A=2 s, B=1.5 s.":["The pulse widths are A=2 s and B=1.5 s.","펄스의 너비는 A=2 s, B=1.5 s입니다."],
 "A=2, B=1.5 to y(t)의 최대값은 얼마인가요?":["For A=2, B=1.5, what is the maximum value of y(t)?","A=2, B=1.5일 때 y(t)의 최대값은 얼마인가요?"],
 "M=5일 때 입력이 일정한 2라면 정상상태 출력은 얼마인가요?":["For M=5 and a constant input of 2, what is the steady-state output?","M=5일 때 입력이 일정한 2라면 정상상태 출력은 얼마인가요?"]
};
const SKIP="script,style,code,pre,kbd,samp,svg,math,textarea,select,option,.katex,.ss-graph-axis-math,[data-ss-authored],[contenteditable],[aria-hidden='true']";
const mode=()=>window.ELSLanguage?.get?.()||localStorage.getItem("els-language")||"mixed";
const localize=(original,m)=>{
 const raw=String(original);
 if(!hangul.test(raw))return raw;
 const pair=authored[raw.trim()];
 if(pair)return m==="en"?pair[0]:m==="ko"?pair[1]:pair[0]+"\n"+pair[1];
 const lines=raw.match(/^(\s*)(.*?)(\s*(?:\/|·)\s*)(.*?)(\s*)$/s);
 if(lines&&!hangul.test(lines[2])&&hangul.test(lines[4])&&lines[2].trim()){
  const en=lines[2],ko=lines[4];
  return lines[1]+(m==="en"?en:m==="ko"?ko:en+"\n"+ko)+lines[5];
 }
 const transformed=window.SSContentModel?.text?.(raw,m)||raw;
 if(m==="en"&&hangul.test(transformed)){
   const i=raw.lastIndexOf(" / ");
   if(i>0&&!hangul.test(raw.slice(0,i)))return raw.slice(0,i);
 }
 return transformed;
};
let scheduled=false;
function apply(){
 scheduled=false;
 const root=document.querySelector(".ss-layout-root");if(!root)return;
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 const m=mode();
 while(walker.nextNode()){
  const node=walker.currentNode,parent=node.parentElement;
  if(!parent||parent.closest(SKIP))continue;
  const current=node.nodeValue||"",saved=ORIGINAL.get(node);
  if(!saved&&!hangul.test(current))continue;
  const raw=saved&&current===saved.last?saved.raw:current;
  if(!hangul.test(raw)&&!saved)continue;
  const next=localize(raw,m);
  ORIGINAL.set(node,{raw,last:next});
  if(next!==current)node.nodeValue=next;
 }
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(apply)}}
function ready(){
 const root=document.querySelector(".ss-layout-root");if(!root)return;
 new MutationObserver(schedule).observe(root,{subtree:true,childList:true,characterData:true});
 window.ELSLanguage?.subscribe?.(schedule);
 document.addEventListener("els-language-change",schedule);
 document.addEventListener("els:languagechange",schedule);
 schedule();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",ready,{once:true});
else ready();
})();