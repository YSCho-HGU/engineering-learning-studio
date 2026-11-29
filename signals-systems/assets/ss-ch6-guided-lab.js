/* Guided Lab pilot for Chapter 6, experiment 01 (DT frequency and 2pi periodicity).
   Presentation/controller only: existing plotting and derivation own the data. */
(function(){
"use strict";
const experiments=[
 {values:{fs:100,f:10,ns:24},
  en:{title:"Start with the reference signal",do:"Use f = 10 Hz, fs = 100 Hz, N = 24. Identify the solid analog curve, dashed analog curve, and black sample stems.",ask:"Do both analog curves cross the same black sample dots?",answer:"Yes. The dashed cosine is fs - f = 90 Hz. At every integer n, both give cos(2πfn/fs), even though their continuous curves differ."},
  ko:{title:"기준 신호부터 관찰하기",do:"f = 10 Hz, fs = 100 Hz, N = 24로 설정합니다. 실선·점선·검은색 샘플을 구분하세요.",ask:"서로 다른 두 연속 신호가 검은색 샘플 점을 모두 통과하나요?",answer:"그렇습니다. 점선은 fs - f = 90 Hz입니다. 연속 파형은 달라도 정수 n에서 두 코사인의 샘플은 동일합니다."}},
 {values:{fs:100,f:40,ns:24},
  en:{title:"Change only the analog tone",do:"Keep fs = 100 Hz and N = 24; change f from 10 to 40 Hz. Compare the shape BETWEEN sample points.",ask:"Why can 40 Hz and 60 Hz still produce the same sampled cosine?",answer:"cos(2π(100 - 40)n/100) = cos(2πn - 2π40n/100) = cos(2π40n/100) for integer n. This is cosine alias ambiguity."},
  ko:{title:"원 신호 주파수만 바꾸기",do:"fs = 100 Hz와 N = 24는 그대로 두고 f를 10에서 40 Hz로 바꿉니다. 샘플 점 사이의 파형을 비교하세요.",ask:"40 Hz와 60 Hz의 연속 신호가 같은 코사인 샘플을 만드는 이유는?",answer:"정수 n에서 cos(2π(100 - 40)n/100) = cos(2πn - 2π40n/100) = cos(2π40n/100)이기 때문입니다."}},
 {values:{fs:100,f:40,ns:12},
  en:{title:"Change only the visible sample count",do:"Hold f = 40 Hz and fs = 100 Hz, then decrease N to 12. Compare the top graph and the finite-record DTFT below.",ask:"Did the sampling interval change? What actually changed in the lower spectrum?",answer:"Ts = 1/fs stays 10 ms. Only the observed record length decreases; the finite-record DTFT changes shape and resolution, not its 2π periodicity."},
  ko:{title:"관측 샘플 수만 바꾸기",do:"f = 40 Hz, fs = 100 Hz를 유지하고 N을 12로 줄입니다. 위 그래프와 아래 유한 길이 DTFT를 비교하세요.",ask:"샘플 간격도 바뀌었나요? 아래 스펙트럼은 무엇 때문에 달라졌나요?",answer:"Ts = 1/fs = 10 ms로 동일합니다. 관측 길이 N이 감소하여 유한 길이 DTFT의 모양과 분해 특성이 바뀌지만 2π 주기성은 그대로입니다."}},
 {values:{fs:160,f:40,ns:24},
  en:{title:"Connect the evidence to digital frequency",do:"Set fs = 160 Hz, f = 40 Hz, N = 24. Read Ω/π in the metric and compare repeated parts of the bottom spectrum.",ask:"What is Ω, and why is the DTFT unchanged when Ω is replaced by Ω + 2π?",answer:"Ω = 2πf/fs = π/2 rad/sample. For integer n, exp(-j(Ω+2π)n) = exp(-jΩn), so every DTFT term—and the full DTFT—is 2π-periodic."},
  ko:{title:"관찰 결과를 디지털 주파수와 연결하기",do:"fs = 160 Hz, f = 40 Hz, N = 24로 설정합니다. Ω/π 지표와 아래 스펙트럼의 반복 구간을 비교하세요.",ask:"Ω는 얼마인가요? Ω를 Ω + 2π로 바꿔도 DTFT가 같은 이유는?",answer:"Ω = 2πf/fs = π/2 rad/sample입니다. n이 정수이므로 exp(-j(Ω+2π)n) = exp(-jΩn)이고 DTFT의 모든 항이 2π 주기로 반복됩니다."}}
];
let index=0, mode="guided", revealed=false, listener=null;
function local(en,ko){const v=window.SSContentModel?.mode?.()||"mixed";return v==="en"?en:v==="ko"?ko:en+" / "+ko;}
function vals(){return Object.fromEntries(["fs","f","ns"].map(k=>[k,Number(document.getElementById("ctrl_"+k)?.value)]));}
function matches(){const v=vals(),p=experiments[index].values;return Object.keys(p).every(k=>v[k]===p[k]);}
function apply(){
 const p=experiments[index].values;
 for(const [k,v] of Object.entries(p)){const input=document.getElementById("ctrl_"+k);if(!input)continue;input.value=String(v);input.dispatchEvent(new Event("input",{bubbles:true}));}
 paint();
}
function paint(){
 const root=document.getElementById("ss6-guided-root");
 if(!root)return;
 const guided=mode==="guided",d=experiments[index],v=window.SSContentModel?.mode?.()||"mixed";
 const copy=(field)=>local(d.en[field],d.ko[field]);
 root.innerHTML='<div class="ss6-gl-head"><div><strong>'+local("Guided Lab · Experiment 01","따라 하기 실습 · 실험 01")+'</strong><p>'+local("Discover identical samples and DTFT periodicity in four experiments.","네 가지 실험으로 같은 샘플과 DTFT 주기성을 발견합니다.")+'</p></div><div class="ss6-gl-modes" role="group" aria-label="Learning mode"><button type="button" data-gl-mode="guided" aria-pressed="'+guided+'">'+local("Guided Lab","따라 하기")+'</button><button type="button" data-gl-mode="free" aria-pressed="'+(!guided)+'">'+local("Free Exploration","자유 실험")+'</button></div></div>'+
 (guided?'<div class="ss6-gl-body"><div class="ss6-gl-progress" aria-label="'+local("Experiment progress","실습 진행")+'">'+experiments.map((_,i)=>'<button type="button" data-gl-step="'+i+'" aria-current="'+(i===index?"step":"false")+'" aria-label="Step '+(i+1)+'">'+(i+1)+'</button>').join("")+'</div><span class="ss6-gl-count">'+local("STEP","단계")+' '+(index+1)+' / '+experiments.length+'</span><h3>'+copy("title")+'</h3><p class="ss6-gl-instruction"><strong>'+local("Try","따라 하기")+'</strong> · '+copy("do")+'</p><div class="ss6-gl-info"><span>'+local("Current settings","현재 설정")+' · f = '+vals().f+' Hz, fs = '+vals().fs+' Hz, N = '+vals().ns+'</span><span class="'+(matches()?"ss6-gl-match":"ss6-gl-mismatch")+'">'+(matches()?local("Preset applied","권장 설정 적용됨"):local("Values changed: apply preset to compare","값이 변경됨: 권장 설정을 다시 적용하세요"))+'</span></div><p class="ss6-gl-question"><strong>'+local("Observe & think","관찰하고 생각하기")+'</strong> · '+copy("ask")+'</p>'+
 (revealed?'<p class="ss6-gl-answer" role="status"><strong>'+local("Explanation","결과 설명")+'</strong> · '+copy("answer")+'</p>':'')+
 '<div class="ss6-gl-actions"><button type="button" data-gl-apply>'+local("Apply values to graphs","그래프에 설정 적용")+'</button><button type="button" data-gl-reveal aria-expanded="'+revealed+'">'+(revealed?local("Hide explanation","설명 닫기"):local("Check explanation","결과 확인"))+'</button><span class="ss6-gl-spacer"></span><button type="button" data-gl-prev '+(index===0?"disabled":"")+'>'+local("Previous","이전")+'</button><button type="button" data-gl-next>'+(index===experiments.length-1?local("Start again","처음부터"):local("Next","다음"))+'</button></div></div>':
 '<p class="ss6-gl-free">'+local("All existing sliders, plots and the Step 4 derivation remain available. Try your own values; switch back at any time.","기존 슬라이더·그래프·4번 수식 유도는 그대로 사용합니다. 자유롭게 조건을 바꾸고 언제든 따라 하기 모드로 돌아오세요.")+'</p>');
 document.querySelectorAll("#wrap_fs,#wrap_f,#wrap_ns,#plot0,#plot1").forEach(el=>el.classList.toggle("ss6-gl-focus",guided));
}
function mount(){
 const root=document.getElementById("ss6-guided-root");
 if(!root)return;
 if(listener)document.removeEventListener("input",listener);
 listener=(e)=>{if(e.target?.matches?.("#ctrl_fs,#ctrl_f,#ctrl_ns")&&document.getElementById("ss6-guided-root"))paint();};
 document.addEventListener("input",listener);
 paint();
}
document.addEventListener("click",e=>{
 const b=e.target.closest?.("#ss6-guided-root button");if(!b)return;
 if(b.hasAttribute("data-gl-mode")){mode=b.dataset.glMode;revealed=false;paint();}
 else if(b.hasAttribute("data-gl-step")){index=Number(b.dataset.glStep);revealed=false;apply();}
 else if(b.hasAttribute("data-gl-apply"))apply();
 else if(b.hasAttribute("data-gl-reveal")){revealed=!revealed;paint();}
 else if(b.hasAttribute("data-gl-prev")){index=Math.max(0,index-1);revealed=false;apply();}
 else if(b.hasAttribute("data-gl-next")){index=(index+1)%experiments.length;revealed=false;apply();}
});
document.addEventListener("els-language-change",()=>{if(document.getElementById("ss6-guided-root"))paint();});
window.SS6GuidedLab={mount,inspect:()=>({mode,index,values:vals(),matches:matches()})};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();
