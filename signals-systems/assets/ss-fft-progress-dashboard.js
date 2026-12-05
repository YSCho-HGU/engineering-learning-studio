/* Six-lesson FFT learning review: grounded statuses, no fabricated scores. */
(function(){
"use strict";
const P=window.SSFFTProgress;if(!P)return;
const $=id=>document.getElementById(id);
const lessons=[
 ["01","FFT from sample data","표본으로 FFT 이해하기","applications-fft-lab.html","frequency-units"],
 ["02","Resolution and leakage","분해능과 누설","applications-fft-resolution.html","observation-resolution"],
 ["03","DFT vs FFT","DFT와 FFT","applications-dft-fft.html","dft-fft-equivalence"],
 ["04","DTMF decoding","DTMF 해독","applications-fft-dtmf.html","dual-tone"],
 ["05","Sound fingerprints","소리의 주파수 지문","applications-fft-sound-fingerprint.html","harmonic-timbre"],
 ["06","Real audio and sensor FFT","실제 오디오·센서 FFT","applications-fft-upload.html","real-data"]
];
const labels={
 "not-recorded":["Not evaluated","미평가"],
 "exploring":["Exploring","탐구 중"],
 "evidence-recorded":["Evidence recorded","실습 근거 확보"],
 "transfer-confirmed":["Transfer demonstrated in this lab","해당 실습에서 응용 확인"],
 "revisit":["Revisit recommended","재학습 권장"]
};
const t=(a,b)=>{const l=window.ELSLanguage?.get?.()||"mixed";return l==="ko"?b:l==="en"?a:a+" · "+b};
const el=(tag,cls,txt)=>{const v=document.createElement(tag);if(cls)v.className=cls;if(txt!==undefined)v.textContent=txt;return v};
const LINK=lesson=>"./"+lesson[3];
function render(){
 document.querySelectorAll("[data-fft-progress-en][data-fft-progress-ko]").forEach(node=>{
  node.textContent=t(node.dataset.fftProgressEn,node.dataset.fftProgressKo);
 });
 const snapshot=P.get(),all=snapshot.records,active=snapshot.current||{};
 const container=$("fft-progress-lessons");container.replaceChildren();
 const count=lessons.filter(item=>all[item[0]]?.level==="transfer-confirmed").length;
 $("fft-progress-summary").textContent=t(
  count+" of 6 modules have recorded transfer evidence. A recorded result applies only to the completed activity.",
  "6개 중 "+count+"개 실습에서 응용 근거를 기록했습니다. 이 기록은 해당 과제에서의 확인을 뜻합니다.");
 for(const item of lessons){
  const rec=all[item[0]],level=rec?.level||"not-recorded";
  const row=el("article","fft-progress-row");row.dataset.level=level;
  const heading=el("div","fft-progress-row-heading");
  const headingName=el("div","fft-progress-row-name");
  headingName.append(el("span","fft-progress-number",item[0]),el("strong","",t(item[1],item[2])));
  const status=el("span","fft-progress-status",t(...labels[level]));
  heading.append(headingName,status);row.append(heading);
  const explain=el("p","fft-progress-detail",
   rec?t("Last recorded: ","마지막 기록: ")+new Date(rec.at).toLocaleString():
   t("No verified learning evidence has been recorded for this module.","이 모듈에서 검증된 학습 기록이 아직 없습니다."));
  row.append(explain);
  const present=active[item[0]];
  if(present?.status==="needs-recheck"){
   const warning=el("p","fft-progress-current-status",
    t("Current experiment: settings or data changed. Re-run and verify this result; the past achievement above is preserved.",
      "현재 실험: 설정·데이터가 변경되었습니다. 새 결과를 다시 검증하세요. 위의 과거 학습 성취 기록은 유지됩니다."));
   warning.dataset.currentStatus="needs-recheck";
   row.append(warning);
  }else if(present?.status==="exploring"&&rec?.level==="transfer-confirmed"){
   const progress=el("p","fft-progress-current-status",
    t("Current experiment: exploring again. The previously verified activity remains recorded.",
      "현재 실험: 새로운 탐구를 진행 중입니다. 이전 과제의 검증 기록은 유지됩니다."));
   progress.dataset.currentStatus="exploring";row.append(progress);
  }
  if(rec){
   const details=el("details","fft-progress-evidence");
   details.append(el("summary","",t("Why this status?","이 상태의 근거")));
   const evidence=rec.evidence||{};
   const evidenceText=t(
    "Actual result: "+(evidence.nativeResult?"recorded":"not recorded")+
    " · Transfer: "+(evidence.transfer?"verified":"not recorded"),
    "실제 결과: "+(evidence.nativeResult?"기록됨":"기록 없음")+
    " · 응용 확인: "+(evidence.transfer?"확인됨":"기록 없음")
   );
   details.append(el("p","",evidenceText));
   if(evidence.measurement&&Object.keys(evidence.measurement).length)
    details.append(el("p","",t("Saved measurement summary: ","저장된 측정값 요약: ")+
     Object.entries(evidence.measurement).map(([k,v])=>k+"="+String(v)).join(", ")));
   row.append(details);
  }
  const action=el("a","fft-progress-open",t("Open this experiment","이 실습으로 이동"));
  action.href=LINK(item);row.append(action);
  container.append(row);
 }
 const missing=lessons.find(item=>all[item[0]]?.level!=="transfer-confirmed");
 const recommendation=$("fft-progress-next");recommendation.replaceChildren();
 if(missing){
  recommendation.append(el("strong","",t("Suggested next experiment","추천 다음 실습")));
  recommendation.append(el("p","",t("Continue with "+missing[1]+". Check the evidence and the transfer question.","‘"+missing[2]+"’에서 실습 근거와 응용 문제를 확인해 보세요.")));
  const link=el("a","fft-progress-open",t("Go to experiment","실습 시작"));link.href=LINK(missing);recommendation.append(link);
 }else recommendation.append(el("strong","",t("Six modules have recorded transfer evidence. Try a new dataset to test generalization.","6개 실습에서 응용 근거를 기록했습니다. 새로운 데이터로 일반화 가능성을 확인해 보세요.")));
 $("fft-progress-persist").checked=P.persistent();
}
function download(){
 const data=JSON.stringify(P.get(),null,2);
 const blob=new Blob([data],{type:"application/json"});
 const url=URL.createObjectURL(blob);
 const a=document.createElement("a");a.href=url;a.download="fft-learning-progress.json";a.click();URL.revokeObjectURL(url);
}
$("fft-progress-persist").addEventListener("change",e=>{P.setPersistence(e.target.checked);render()});
$("fft-progress-export").addEventListener("click",download);
$("fft-progress-reset").addEventListener("click",()=>{
 if(!window.confirm(t("Clear all FFT learning records on this browser?","이 브라우저의 FFT 학습 기록을 모두 삭제할까요?")))return;
 P.clear();render();
});
window.addEventListener("ss-fft-progress-changed",render);
window.ELSLanguage?.subscribe?.(render);
render();
})();
