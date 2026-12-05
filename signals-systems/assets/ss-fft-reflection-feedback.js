/* Evidence-linked formative feedback for FFT 03/05/06.
 * This is an explainable, local checklist, NOT semantic/AI grading or a verified mastery score.
 */
(function(global){
 "use strict";
 const normalize=s=>String(s||"").toLowerCase().replace(/,/g,"").replace(/\s+/g," ").trim();
 const matches=(s,patterns)=>patterns.some(p=>p.test(s));
 const numberToken=(s,value)=>{
  if(!Number.isFinite(value))return false;
  const nums=String(s||"").match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi)||[];
  return nums.some(token=>{
   const n=Number(token);if(!Number.isFinite(n))return false;
   return Math.abs(n-value)<=Math.max(Math.abs(value)*0.025,0.005);
  });
 };
 const textNumber=s=>{
  const m=String(s||"").replace(/,/g,"").match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/i);
  return m?Number(m[0]):null;
 };
 const checks={
  algorithm:{
   observation:[/dft/i,/fft/i],
   relation:[/same|equal|identical|match|agree|일치|같(?:다|은|이|게|고)|동일|거의\s*같/],
   reason:[/error|round|precision|오차|반올림|유한\s*정밀|근사|수치/]
  },
  fingerprint:{
   observation:[/h\s*=\s*\d|고조파|harmonic|배음/],
   relation:[/f\s*0|f₀|기본\s*주파수|fundamental|음높이|pitch/],
   reason:[/amplitude|relative|ratio|magnitude|size|크기|진폭|비율|분포|차이|높이|강도|세기/]
  },
  upload:{
   observation:[/peak|bin|k\s*=|피크|빈\s*번호|주파수\s*성분/],
   relation:[/sampling|sample\s*rate|f\s*s|fₛ|표본화|샘플링|표본\s*주파수|메타데이터|metadata/],
   reason:[/hz|cycles\s*\/\s*sample|주파수|frequency|단위|unit/]
  }
 };
 function evaluate(lesson,answer,observation={}){
  const rubric=checks[lesson];
  if(!rubric)return {ok:false,checks:[],message:"Unsupported lesson"};
  const s=normalize(answer);
  const actual=observation||{};
  const concepts={
   observation:lesson==="algorithm"?rubric.observation.every(p=>p.test(s)):matches(s,rubric.observation),
   relation:matches(s,rubric.relation),
   reason:matches(s,rubric.reason)
  };
  let grounded=false,groundHint="";
  if(lesson==="algorithm"){
   const error=textNumber(actual.error);
   grounded=(Number.isFinite(error)&&numberToken(s,error)) ||
    (Number.isFinite(error)&&error<1e-6&&matches(s,[/near\s*zero|approximately\s*zero|very\s*small|tiny|0에\s*가깝|거의\s*0|매우\s*작|작은\s*오차/]));
   groundHint="Quote the displayed maximum |DFT − FFT| error (or explain that it is close to zero).";
  }else if(lesson==="fingerprint"){
   const f0=Number(actual.f0);
   const order=(String(actual.harmonicText||"").match(/h\s*=\s*(\d+)/i)||[])[1];
   grounded=(Number.isFinite(f0)&&f0>0&&numberToken(s,f0)) ||
     (order!==undefined&&matches(s,[new RegExp("h\\s*=\\s*"+order+"(?:\\b|$)","i")]));
   groundHint="Name the observed reference f0 (Hz) or the displayed strongest harmonic order h.";
  }else{
   const peak=textNumber(actual.peak);
   const bin=textNumber(actual.bin);
   grounded=(Number.isFinite(peak)&&numberToken(s,peak))||
    (Number.isFinite(bin)&&matches(s,[new RegExp("(?:bin|k|빈|인덱스)\\s*(?:=|:|번호는|는)?\\s*"+bin+"(?:\\b|$)","i")]));
   const unit=String(actual.unit||"").toLowerCase();
   if(unit==="unknown")concepts.reason=concepts.reason&&
     matches(s,[/cycles\s*\/\s*sample|bin|빈|정규화|normalized|hz\s*(?:is\s*)?(?:unknown|not|cannot)|hz[^.!?]{0,24}(?:모르|알\s*수\s*없|아니)/]);
   groundHint="Use the displayed dominant peak frequency or its k bin index, and keep the correct axis unit.";
  }
  // Detect common explicit misconceptions before reporting a positive rubric match.
  const contradiction={
   algorithm:/dft[^.!?]{0,45}fft[^.!?]{0,45}(?:different|not\s+(?:the\s+)?same|unequal)|(?:dft|fft)[^.!?]{0,38}(?:다르|같지\s*않|일치하지\s*않)/,
   fingerprint:/harmonic[^.!?]{0,55}(?:does\s+not|cannot|never)\s+(?:affect|change)[^.!?]{0,22}timbre|고조파[^.!?]{0,40}음색[^.!?]{0,15}(?:영향이\s*없|바뀌지\s*않)/,
   upload:actual.unit==="unknown"?/fft[^.!?]{0,45}(?:automatically\s+knows|determines)[^.!?]{0,30}(?:sampling\s+rate|hz)|(?:fft|표본)[^.!?]{0,35}(?:자동으로|만으로)[^.!?]{0,25}hz[^.!?]{0,18}(?:알|구)/:/$^/
  }[lesson];
  if(contradiction.test(s))concepts.relation=false;
  // Concept-level parity checks accept paraphrases while rejecting explicit misconceptions.
  // Negative claims are scoped to a sentence/short clause, not the entire answer.
  const clause=s.split(/[.!?;\n]+/).map(x=>x.trim()).filter(Boolean);
  const has=(re)=>clause.some(x=>re.test(x));
  const contradictionNotes=[];
  const deny=(name,condition)=>{if(condition){contradictionNotes.push(name);concepts.relation=false;}};
  if(lesson==="algorithm"){
   const same=/same|equivalen|identical|agree|match|equal|일치|동일|같(?:다|은|이|게|고|아)|같은\s*결과|동등|일치한다/;
   const different=/(?:different|unequal|disagree|not\s+(?:the\s+)?same|does\s+not\s+match|다르|같지\s*않|일치하지\s*않|서로\s*다른)/;
   deny("algorithm-unequal",has(/(?:dft|fft).{0,65}(?:dft|fft).{0,65}(?:different|unequal|disagree|not\s+(?:the\s+)?same|다르|같지\s*않|일치하지\s*않)/i));
   // A statement explicitly distinguishing speed is not a claim about different coefficients.
   if(has(/(?:dft|fft).{0,55}(?:speed|time|complexity|속도|연산량).{0,35}(?:different|다르)/i))contradictionNotes.splice(contradictionNotes.indexOf("algorithm-unequal"),contradictionNotes.includes("algorithm-unequal")?1:0);
   deny("algorithm-rounding-not-cause",has(/(?:rounding|precision|오차|반올림|정밀도).{0,28}(?:not\s+(?:cause|due)|irrelevant|무관|때문이\s*아니|발생하지\s*않)/i));
   concepts.relation=concepts.relation||has(same);
   concepts.reason=concepts.reason||has(/floating.point|numerical\s*(?:precision|noise)|부동\s*소수점|계산\s*정밀도/);
  }
  if(lesson==="fingerprint"){
   concepts.observation=concepts.observation||has(/배음|partial|스펙트럼\s*봉우리|배수\s*성분/);
   concepts.relation=concepts.relation||has(/기음|f[_ ]?0|음정|fundamental|pitch|기본\s*진동수/);
   concepts.reason=concepts.reason||has(/세기\s*비|상대\s*세기|스펙트럼\s*모양|spectral\s*shape|strength\s*pattern/);
   deny("timbre-independent",has(/(?:harmonic|고조파|배음).{0,55}(?:timbre|음색).{0,20}(?:unchanged|unaffected|irrelevant|관계없|영향없|변하지\s*않)/i));
   deny("timbre-requires-different-pitch",has(/(?:timbre|음색).{0,40}(?:only\s+if|requires|must).{0,22}(?:pitch|f0|fundamental|음높이|기본\s*주파수)/i));
  }
  if(lesson==="upload"){
   concepts.observation=concepts.observation||has(/dominant\s*(?:component|frequency)|가장\s*큰\s*성분|최대\s*주파수\s*성분|스펙트럼\s*봉우리/);
   concepts.relation=concepts.relation||has(/sample\s*frequency|sampling\s*interval|time\s*step|샘플\s*간격|취득\s*주기|측정\s*주기/);
   concepts.reason=concepts.reason||has(/physical\s*units|실제\s*주파수|정규화\s*주파수/);
   if(actual.unit==="unknown"){
    const unjustifiedHz=has(/(?:fft|transform|변환).{0,48}(?:automatically|directly|alone|itself|자동|바로|만으로).{0,28}(?:hz|sampling\s*rate|표본화\s*주파수)/i)||
     has(/(?:unknown|missing|없는|모르).{0,35}(?:sampling\s*rate|fs|표본화).{0,50}(?:still|always|그대로|당연히).{0,20}hz/i);
    deny("unknown-fs-hz",unjustifiedHz);
   }else{
    deny("known-fs-no-hz",has(/(?:known|provided|given|확인된|알려진).{0,35}(?:fs|sampling|표본화).{0,40}(?:cannot|never|불가능|알\s*수\s*없).{0,25}hz/i));
   }
  }
  if(contradictionNotes.length)concepts.reason=false;
  const items=[
   {id:"observation",ok:concepts.observation,hint:{
    algorithm:"Identify both DFT and FFT results.",
    fingerprint:"Describe an observed harmonic peak/order.",
    upload:"Identify a measured peak or FFT bin."}[lesson]},
   {id:"grounded",ok:grounded,hint:groundHint},
   {id:"relation",ok:concepts.relation,hint:{
    algorithm:"Explain whether the two complex spectra agree.",
    fingerprint:"Connect the harmonic distribution to the reference f0 (or pitch).",
    upload:"Explain how the sampling rate affects physical frequency interpretation."}[lesson]},
   {id:"reason",ok:concepts.reason,hint:{
    algorithm:"Explain why a small numerical error can remain.",
    fingerprint:"Explain how relative harmonic amplitudes affect timbre.",
    upload:"State the justified frequency unit (Hz only with known fs)."}[lesson]}
  ];
  const matched=items.filter(x=>x.ok).length;
  return {ok:items.every(x=>x.ok),checks:items,matched,total:items.length,
   stage:matched<=1?"starting":matched<=3?"developing":"evidence-linked",
   assessment:"formative-paraphrase-check",contradictions:contradictionNotes,unit:actual.unit||null};
 }
 global.SSFFTReflection=Object.freeze({evaluate});
 if(typeof module!=="undefined"&&module.exports)module.exports={evaluate};
})(typeof window!=="undefined"?window:globalThis);
