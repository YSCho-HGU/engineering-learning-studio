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
const concepts={
 "01":["FFT bin and frequency units","FFT Bin과 주파수 단위"],
 "02":["Observation length, window and zero-padding","관측 길이·창 함수·Zero-padding"],
 "03":["DFT and FFT give the same transform","DFT와 FFT의 계산 결과 비교"],
 "04":["Decode a key from two frequency peaks","두 주파수 피크로 버튼 해독"],
 "05":["Harmonics explain sound color","고조파와 음색의 관계"],
 "06":["Interpret FFT peaks in actual data","실제 데이터의 FFT 피크 해석"]
};
const currentCopy={
 "needs-recheck":["New settings or data: this experiment needs fresh verification.","설정이나 데이터가 달라졌습니다. 현재 실험을 다시 검증하세요."],
 "exploring":["A new experiment is in progress; earlier verification remains recorded.","새로운 실험을 진행 중입니다. 이전 검증 기록은 유지됩니다."],
 "verified":["This experiment has verified evidence.","현재 실험에서도 근거를 확인했습니다."]
};
function render(){
 document.querySelectorAll("[data-fft-progress-en][data-fft-progress-ko]").forEach(node=>{
  node.textContent=t(node.dataset.fftProgressEn,node.dataset.fftProgressKo);
 });
 const snapshot=P.get(),all=snapshot.records,active=snapshot.current||{};
 const container=$("fft-progress-lessons");container.replaceChildren();
 const count=lessons.filter(item=>all[item[0]]?.level==="transfer-confirmed").length;
 const revisit=lessons.filter(item=>active[item[0]]?.status==="needs-recheck").length;
 const exploring=lessons.filter(item=>active[item[0]]?.status==="exploring"||all[item[0]]?.level==="exploring").length;
 const summary=$("fft-progress-summary");summary.replaceChildren();
 const metrics=el("div","fft-progress-metrics");
 for(const [value,en,ko] of [
  [count,t("Evidence verified","검증된 실습"),t("Previously verified activities","이전에 확인한 과제")],
  [revisit,t("Recheck now","현재 재검증"),t("Changed experiments requiring fresh evidence","변경 후 다시 확인할 실험")],
  [6-count,t("Not yet verified","응용 미확인"),t("Modules without verified transfer","응용 검증 기록이 없는 실습")]
 ]){
  const tile=el("div","fft-progress-metric");
  tile.append(el("strong","fft-progress-metric-value",String(value)),el("span","fft-progress-metric-label",en));
  tile.title=ko;metrics.append(tile);
 }
 summary.append(metrics,el("p","fft-progress-summary-note",t(
  "These are exercise records, not grades. A past verified activity remains valid even when the current experiment needs a new check.",
  "이 수치는 성적이 아닌 실습 기록입니다. 현재 실험을 다시 검증해야 하더라도 이전 과제의 확인 기록은 유지됩니다."
 )));
 for(const item of lessons){
  const rec=all[item[0]],level=rec?.level||"not-recorded";
  const row=el("article","fft-progress-row");row.dataset.level=level;
  const heading=el("div","fft-progress-row-heading");
  const headingName=el("div","fft-progress-row-name");
  headingName.append(el("span","fft-progress-number",item[0]),el("strong","",t(item[1],item[2])));
  const status=el("span","fft-progress-status",t(...labels[level]));
  heading.append(headingName,status);row.append(heading);
  row.append(el("p","fft-progress-concept",t(...concepts[item[0]])));
  const explain=el("p","fft-progress-detail",
   rec?t("Past learning record · ","이전 학습 기록 · ")+new Date(rec.at).toLocaleString():
   t("No verified transfer evidence yet. Begin the experiment to create your own record.","아직 응용 확인 기록이 없습니다. 실습을 시작하여 직접 근거를 만들어 보세요."));
  row.append(explain);
  const present=active[item[0]];
  if(present?.status==="needs-recheck"||present?.status==="exploring"&&rec?.level==="transfer-confirmed"||present?.status==="verified"){
   const progress=el("div","fft-progress-current-status");
   progress.dataset.currentStatus=present.status;
   progress.append(el("strong","",t("Current experiment","현재 실험")),el("span","",t(...currentCopy[present.status])));
   row.append(progress);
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
 const stale=lessons.find(item=>active[item[0]]?.status==="needs-recheck");
 const resumed=lessons.find(item=>active[item[0]]?.status==="exploring"&&all[item[0]]?.level==="transfer-confirmed");
 const recommendation=$("fft-progress-next");recommendation.replaceChildren();
 if(stale){
  recommendation.dataset.recommendation="recheck";
  recommendation.append(el("strong","",t("First, verify the changed experiment","먼저 변경한 실험을 다시 확인하세요")));
  recommendation.append(el("p","",t(
   "In "+stale[1]+", settings or data changed. Compare the new result with your earlier reasoning, then complete the check again.",
   "‘"+stale[2]+"’의 설정이나 데이터가 바뀌었습니다. 이전 설명과 새 결과를 비교하고 검증을 다시 완료해 보세요."
  )));
  const link=el("a","fft-progress-open",t("Recheck current experiment","현재 실험 재검증"));link.href=LINK(stale);recommendation.append(link);
 }else if(resumed){
  recommendation.dataset.recommendation="continue";
  recommendation.append(el("strong","",t("Continue your new experiment","진행 중인 새 실험을 마무리하세요")));
  recommendation.append(el("p","",t(
   "You started another attempt in "+resumed[1]+". Observe the updated result and complete verification before starting a different module.",
   "‘"+resumed[2]+"’에서 새로운 탐구를 시작했습니다. 변경된 결과를 관찰하고 확인을 마친 뒤 다른 실습으로 이동해 보세요."
  )));
  const link=el("a","fft-progress-open",t("Continue experiment","실험 계속하기"));link.href=LINK(resumed);recommendation.append(link);
 }else if(missing){
  recommendation.dataset.recommendation="new";
  recommendation.append(el("strong","",t("Next discovery","다음에 탐구할 개념")));
  recommendation.append(el("p","",t(
   "Explore "+missing[1]+": "+concepts[missing[0]][0]+". Predict, observe, explain, then test your conclusion.",
   "‘"+missing[2]+"’에서 "+concepts[missing[0]][1]+"을(를) 탐구해 보세요. 예측·관찰·설명·응용 순서로 확인합니다."
  )));
  const link=el("a","fft-progress-open",t("Start this experiment","이 실습 시작"));link.href=LINK(missing);recommendation.append(link);
 }else{
  recommendation.dataset.recommendation="extend";
  recommendation.append(el("strong","",t("Ready for a new challenge","새로운 데이터로 도전할 차례입니다")));
  recommendation.append(el("p","",t("All six modules contain verified evidence. Use different data in FFT 06 to check how well the concepts transfer.",
    "6개 실습에 응용 근거가 있습니다. FFT 06에서 다른 데이터를 분석하여 개념을 새로운 조건에 적용해 보세요.")));
  const link=el("a","fft-progress-open",t("Analyze new data","새 데이터 분석"));link.href=LINK(lessons[5]);recommendation.append(link);
 }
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
