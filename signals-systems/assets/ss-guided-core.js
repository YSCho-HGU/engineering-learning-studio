/* Guided Lab 2.0 — shared, presentation-only learning controller.
   Each chapter supplies scenario data and a native lab adapter.
   Never clones a native slider or canvas; never owns numerical models. */
(function(){
"use strict";
const local=(en,ko)=>{
 const lang=window.SSContentModel?.mode?.()||"mixed";
 return lang==="en"?en:lang==="ko"?ko:en+" / "+ko;
};
function build(config,adapter){
 if(!config?.experiments?.length||!adapter)throw Error("Guided Lab configuration or adapter missing");
 const steps=config.experiments;
 const dom={
  root:adapter.dom?.root||"ss6-guided-root",
  check:adapter.dom?.check||"ss6-guided-check",
  host:adapter.dom?.host||".ss6-guided-embedded",
  more:adapter.dom?.more||"ss6-control-more"
 };
 const byId=id=>document.getElementById(id);
 let index=0,mode="guided",expanded=false,revealed=false,selected="",verified=false,prediction="";
 let container=null,cleanup=null,renderToken=0,initialized=false;
 const selectedByStep=new Map();
 const htmlEscape=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const phrase=p=>local(p?.en||"",p?.ko||"");
 const step=()=>steps[index];
 function paint(){
  if(adapter.isActive&&!adapter.isActive())return;
  const root=byId(dom.root),check=byId(dom.check);
  const host=document.querySelector(dom.host);
  if(!root||!check||!host)return;
  const guided=mode==="guided",s=step(),v=adapter.read(),matches=adapter.matches(s.values);
  host.classList.toggle("ss6-guided-free",!guided);
  host.classList.toggle("ss6-show-all-controls",guided&&expanded);
  const questions=steps.map((e,i)=>'<button type="button" data-gl-step="'+i+'" aria-current="'+(index===i?"step":"false")+'" title="'+htmlEscape(phrase({en:"Experiment "+(i+1),ko:"실험 "+(i+1)}))+'">'+(i+1)+'</button>').join("");
  root.innerHTML='<div class="ss6-gl-head"><strong>'+local("Guided Lab 2.0","따라 하기 2.0")+'</strong><div class="ss6-gl-modes"><button type="button" data-gl-mode="guided" aria-pressed="'+guided+'">'+local("Guided","가이드")+'</button><button type="button" data-gl-mode="free" aria-pressed="'+(!guided)+'">'+local("Explore","자유 실험")+'</button></div></div>'+
   (guided?'<div class="ss6-gl-body"><div class="ss6-gl-progress">'+questions+'</div><span class="ss6-gl-count">'+local("EXPERIMENT ","실험 ")+(index+1)+' / '+steps.length+'</span><h3>'+htmlEscape(phrase({en:s.en.title,ko:s.ko.title}))+'</h3>'+
   '<div class="ss-gl2-prediction"><strong>'+local("1 Predict","1 예측")+'</strong><p>'+htmlEscape(phrase({en:s.en.ask,ko:s.ko.ask}))+'</p><textarea data-gl-prediction rows="2" placeholder="'+htmlEscape(local("Write or think about your prediction","실험 결과를 예상해 보세요"))+'"></textarea></div>'+
   '<p class="ss6-gl-change"><strong>'+local("2 Change","2 변경")+'</strong> · '+htmlEscape(phrase(s.change))+'</p></div>':
   '<p class="ss6-gl-free">'+local("Use native controls to explore freely.","기존 변수 조절기로 자유롭게 탐색하세요.")+'</p>');
  const textArea=root.querySelector("[data-gl-prediction]");
  if(textArea)textArea.value=prediction;
  const choice=s.checkpoint,found=selectedByStep.get(s.id);
  selected=found?.choice||selected;verified=!!found?.verified;
  const selection=choice?.options?.map((opt,i)=>
   '<label class="ss-gl2-option"><input type="radio" name="ss-gl2-'+index+'" data-gl-choice="'+htmlEscape(opt.id)+'" '+(selected===opt.id?"checked":"")+'><span>'+htmlEscape(phrase(opt))+'</span></label>'
  ).join("")||"";
  const correct=selected===choice?.correct;
  const feedback=verified?'<p class="ss-gl2-feedback" role="status">'+
    (correct?local("Correct. Compare the explanation with your graph.","정답입니다. 그래프와 해설을 연결해 보세요."):
      local("Review the graph and try again.","그래프를 다시 관찰하고 답을 확인해 보세요."))+'</p>':"";
  check.innerHTML=guided?
   '<div class="ss-gl2-observe ss6-gl-target"><strong>'+local("3 Observe","3 관찰")+'</strong><p>'+htmlEscape(phrase(s.look))+'</p></div>'+
   '<fieldset class="ss-gl2-checkpoint"><legend>'+local("4 Check understanding","4 이해 확인")+'</legend>'+selection+'</fieldset>'+
   feedback+(revealed?'<div class="ss6-gl-answer" role="note"><strong>'+local("Explain","수식으로 설명")+'</strong><p>'+htmlEscape(phrase({en:s.en.answer,ko:s.ko.answer}))+'</p></div>':"")+
   '<div class="ss6-gl-actions"><button type="button" data-gl-apply>'+local("Set example values","예제값 적용")+'</button><button type="button" data-gl-verify '+(!selected?"disabled":"")+'>'+local("Check choice","선택 확인")+'</button><button type="button" data-gl-reveal aria-expanded="'+revealed+'">'+(revealed?local("Hide explanation","해설 닫기"):local("Show explanation","해설 보기"))+'</button><button type="button" data-gl-prev '+(index===0?"disabled":"")+'>'+local("Previous","이전")+'</button><button type="button" data-gl-next>'+(index===steps.length-1?local("Restart","처음부터"):local("Next","다음"))+'</button></div>':
   "";
  const focusKeys=s.focus||[];
  for(const key of adapter.controlKeys||["f","fs","ns"])adapter.controlWrap?.(key)?.classList.toggle("ss6-gl-target-control",guided&&focusKeys.includes(key));
  const more=byId(dom.more);
  if(more){
   const rest=Object.entries(adapter.controlLabels||{f:"f",fs:"fs",ns:"N"}).filter(([k])=>!focusKeys.includes(k)&&adapter.controlInput?.(k));
   more.innerHTML=guided&&rest.length?
    '<span>'+local("Other values","그 외 설정")+': '+rest.map(([k,label])=>label+" = "+htmlEscape(v[k])+(k==="ns"?"":" Hz")).join(" · ")+'</span> <button type="button" data-gl-more aria-expanded="'+expanded+'">'+(expanded?local("Hide extras","추가 변수 접기"):local("Show extras","추가 변수 펼치기"))+'</button>':"";
  }
  adapter.onPaint?.({mode,index,step:s,values:v,matches});
  const token=++renderToken;
  requestAnimationFrame(()=>{if(token===renderToken)adapter.annotate?.({mode,index,values:adapter.read()})});
 }
 function activate(next){
  index=(next+steps.length)%steps.length;revealed=false;expanded=false;selected="";verified=false;
  prediction="";
  adapter.apply(steps[index].values);
  paint();
 }
 function handleClick(e){
  if(adapter.isActive&&!adapter.isActive())return;
  const button=e.target.closest?.("button");
  if(button&&![byId(dom.root),byId(dom.check),byId(dom.more)].some(el=>el?.contains(button)))return;
  if(!button)return;
  if(button.hasAttribute("data-gl-mode")){mode=button.dataset.glMode;expanded=false;revealed=false;paint();}
  else if(button.hasAttribute("data-gl-more")){expanded=!expanded;paint();}
  else if(button.hasAttribute("data-gl-step"))activate(Number(button.dataset.glStep));
  else if(button.hasAttribute("data-gl-prev"))activate(Math.max(0,index-1));
  else if(button.hasAttribute("data-gl-next"))activate(index+1);
  else if(button.hasAttribute("data-gl-apply")){adapter.apply(step().values);paint();}
  else if(button.hasAttribute("data-gl-reveal")){revealed=!revealed;paint();}
  else if(button.hasAttribute("data-gl-verify")){
   verified=true;
   selectedByStep.set(step().id,{choice:selected,verified:true});
   paint();
  }
 }
 function handleChange(e){
  if(adapter.isActive&&!adapter.isActive())return;
  if(e.target?.matches?.("[data-gl-choice]")){
   selected=e.target.dataset.glChoice;verified=false;
   selectedByStep.set(step().id,{choice:selected,verified:false});paint();
  }
 }
 function handleInput(e){
  if(adapter.isActive&&!adapter.isActive())return;
  if(e.target?.matches?.("[data-gl-prediction]")){prediction=e.target.value;return;}
  if(adapter.isControlInput?.(e.target))paint();
 }
 function mount(){
  if(adapter.isActive&&!adapter.isActive())return;
  if(!byId(dom.root))return;
  if(!initialized){initialized=true;if(!adapter.matches(steps[0].values))adapter.apply(steps[0].values);}
  if(!cleanup){
   document.addEventListener("click",handleClick);
   document.addEventListener("change",handleChange);
   document.addEventListener("input",handleInput);
   document.addEventListener("els-language-change",paint);
   cleanup=true;
  }
  paint();
 }
 const api={
  mount,refresh:paint,annotate:(values)=>adapter.annotate?.({mode,index,values}),inspect:()=>({mode,index,values:adapter.read(),matches:adapter.matches(step().values),
   checkpoint:{choice:selected,checked:verified,correct:selected===step().checkpoint.correct},
   prediction,version:"2.0",id:config.id}),
  get mode(){return mode}
 };
 return api;
}
window.SSGuidedLabCore={create:build,version:"2.0"};
})();
