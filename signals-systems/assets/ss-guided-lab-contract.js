/* Cross-chapter Guided Lab interface.
 * Progressive enhancement only: does not redraw, replace, or mutate lesson models.
 * Chapters 1-4 use foundation stages; Chapters 5-8 retain their native engines.
 */
(function(window){
'use strict';
const chapter=Number((document.documentElement.dataset.ssFoundationChapter||location.pathname.match(/chapter([1-8])\.html/)?.[1]||0));
if(chapter<1||chapter>8)return;
const selectors={
 predict:['.ss-found-predict','.ss-found-intro','.ss5-predict','.ss7-stage-predict','.ss8-stage-predict'],
 change:['.ss-found-change','.ss-found-controls','.ss7-stage-change','.ss8-stage-change','#labControls','.controls','.controlgrid'],
 observe:['.ss-found-observe','.ss7-stage-observe','.ss8-stage-observe','.charts','.ss5-observe'],
 derive:['.ss-found-explain .ss-found-live-link','#derivationPanel','.ss-found-explain','.ss7-stage-explain','.ss8-stage-explain'],
 explain:['.ss-found-explain','.ss7-stage-explain','.ss8-stage-explain','#readingPanel','.ss5-followup']
};
function visible(el){return !!el&&!!el.isConnected&&el.getClientRects().length>0}
function find(stage){
 const candidates=selectors[stage]||[];
 for(const selector of candidates){
  const el=[...document.querySelectorAll(selector)].find(visible);
  if(el)return el;
 }
 return null;
}
function controls(){
 const root=find('change');
 if(!root)return [];
 return [...root.querySelectorAll('input[type=range],select,input[type=number]')].filter(visible);
}
function snapshot(){
 const stages={};
 for(const name of Object.keys(selectors))stages[name]=!!find(name);
 const controlsNow=controls();
 const panel=find('derive');
 const formulas=panel?[...panel.querySelectorAll('.ss-found-live-equation,.deriv-math,.katex-display')].filter(visible).length:0;
 return Object.freeze({chapter,stages,controls:controlsNow.length,formulas,
  width:document.documentElement.scrollWidth,viewport:window.innerWidth,
  overflowing:document.documentElement.scrollWidth>window.innerWidth+6});
}
function navigate(stage){
 const node=find(stage);
 if(!node)return false;
 node.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
 return true;
}
window.SSGuidedLabContract=Object.freeze({version:'20261129',chapter,snapshot,navigate,find});
document.documentElement.dataset.ssGuidedContract='20261129';
})(window);
