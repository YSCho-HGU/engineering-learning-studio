/* FFT08 P1: concise but complete bilingual mobile summaries.
 * English-only and Korean-only modes remain unchanged. Only existing descriptive
 * copy is shortened; numerical observations, correctness feedback and math are untouched.
 */
(function(){
"use strict";
const bilingual={
 "stft-intro": [
  "Full FFT: which frequencies? Moving-window FFT/STFT: when?",
  "전체 FFT: 어떤 주파수인가? STFT: 언제 나타나는가?"
 ],
 "stft-contrast-help":[
  "Same signal, two computed STFTs, one shared dB color scale.",
  "같은 신호의 STFT 두 결과를 동일한 dB 척도로 비교합니다."
 ],
 "stft-time-help":[
  "Shading marks the selected window; closer waves mean higher instantaneous frequency.",
  "음영은 선택한 창이며, 촘촘한 파형은 높은 순간주파수를 뜻합니다."
 ],
 "stft-global-help":[
  "Full FFT shows frequency content but not its timing.",
  "전체 FFT는 주파수 성분을 보여주지만 발생 시간은 알려주지 않습니다."
 ],
 "stft-map-help":[
  "Each column is a window FFT; follow the bright ridge over time.",
  "세로 단면은 창 FFT이며, 밝은 능선의 시간 변화를 보세요."
 ],
 "stft-insight-body":[
  "Full FFT loses time location. Shorter L sharpens timing but broadens spectral features. More overlap adds frame locations, not resolution; padding refines the display grid, not observed data.",
  "전체 FFT는 발생 시간을 구별하지 못합니다. 짧은 L은 시간 구분에 유리하지만 주파수 특징이 퍼집니다. Overlap은 프레임 수만 늘리고, Padding은 표시 격자만 촘촘히 합니다."
 ],
 "stft-mission-prompt":[
  "Choose a signal, move the window to the last quarter, then compare measured and theoretical frequency.",
  "신호를 선택하고 창을 마지막 1/4로 옮겨 실제 피크와 이론 주파수를 비교하세요."
 ],
 "stft-prediction-prompt":[
  "From first to last window: does the local FFT peak rise or fall?",
  "처음 창에서 마지막 창까지 국소 FFT 피크는 상승할까요, 하강할까요?"
 ]
};
function localize(){
 if(window.ELSLanguage?.get?.()!=="mixed")return;
 for(const [id,pair] of Object.entries(bilingual)){
  const el=document.getElementById(id);
  if(el)el.textContent=pair[0]+" · "+pair[1];
 }
}
function start(){
 window.ELSLanguage?.subscribe?.(localize);
 localize();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();
