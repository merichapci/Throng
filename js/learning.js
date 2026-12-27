// Deep learning from experience and prediction (simulated).
// Tommy predicts his world, is surprised when wrong, consolidates
// episodes into lessons in sleep, tests cause-and-effect models,
// plans across seasons, teaches himself his weakest subject, and
// verifies his own words against grounded state before speaking.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+v)?+v:a));
const num=(v,f=0)=>Number.isFinite(+v)?+v:f;
export const LEARNING_DOMAINS=["weather","berries","body","robots","season","repair","home","study"];
const TOPICS={weather:"weather forecasting",berries:"plant growth",body:"human body",robots:"robotics",season:"seasons",repair:"repair tools",home:"home insulation",study:"learning science"};
const CAUSES=[
 ["storm-damage","Storms damage my house, crates and robots","weather"],
 ["overforage","Eating every berry empties a patch until it regrows","berries"],
 ["winter-store","Stored food carries me through winter scarcity","season"],
 ["sleep-restore","Real sleep restores me better than awake resting","body"],
 ["repair-materials","Repairs need gathered materials and time","repair"],
 ["robot-energy","Robots work better charged and maintained","robots"],
 ["home-warmth","A maintained home stays warmer in cold weather","home"],
 ["study-connect","Studying connects new facts to what I already know","study"],
];
function journal(c,text){c.journal=Array.isArray(c.journal)?c.journal:[];if(c.journal[c.journal.length-1]!==text)c.journal.push(text);while(c.journal.length>35)c.journal.shift();}
function episode(c,w,text,salience=.6){try{const list=c.inner?.episodes;if(Array.isArray(list)){list.push({kind:"learning",text,at:w?.simTime||0,valence:.3,salience});while(list.length>40)list.shift();}}catch{}}
export function ensureLearning(c,w){
 if(!c||typeof c!=="object")return null;
 const old=c.deepLearning&&typeof c.deepLearning==="object"?c.deepLearning:{};
 const m={version:1,predictions:[],history:[],lessons:[],causal:{},domains:{},
  curriculum:{topic:"weather forecasting",domain:"weather",checks:0,passed:0,lastCheckAt:0},
  longPlan:null,load:0,overthinking:0,surprises:0,consolidations:0,
  lastPredictionAt:0,lastConsolidationAt:0,wasSleeping:false,prev:null,awakened:false,...old};
 for(const d of LEARNING_DOMAINS){
  const o=m.domains[d]&&typeof m.domains[d]==="object"?m.domains[d]:{};
  m.domains[d]={accuracy:clamp(o.accuracy??.45,0,1),confidence:clamp(o.confidence??.4,0,1),
   drift:clamp(o.drift||0,-30,30),trials:Math.max(0,Math.floor(num(o.trials))),error:clamp(o.error??.5,0,1)};
 }
 for(const [id,text,domain] of CAUSES){
  const o=m.causal[id]&&typeof m.causal[id]==="object"?m.causal[id]:{};
  m.causal[id]={text,domain,strength:clamp(o.strength??.45,0,1),
   evidence:Math.max(0,Math.floor(num(o.evidence))),counter:Math.max(0,Math.floor(num(o.counter)))};
 }
 m.predictions=(Array.isArray(m.predictions)?m.predictions:[]).filter(p=>p&&LEARNING_DOMAINS.includes(p.domain)).slice(-12);
 m.history=(Array.isArray(m.history)?m.history:[]).filter(p=>p&&typeof p==="object").slice(-24);
 m.lessons=(Array.isArray(m.lessons)?m.lessons:[]).filter(l=>l&&typeof l.text==="string").slice(-16)
  .map(l=>({text:String(l.text).slice(0,180),domain:LEARNING_DOMAINS.includes(l.domain)?l.domain:"study",
   strength:clamp(l.strength??.5,0,1),at:num(l.at)}));
 m.load=clamp(m.load,0,100);m.overthinking=clamp(m.overthinking,0,100);
 m.surprises=Math.min(1e9,Math.max(0,Math.floor(num(m.surprises))));
 m.consolidations=Math.min(1e9,Math.max(0,Math.floor(num(m.consolidations))));
 m.lastPredictionAt=num(m.lastPredictionAt);m.lastConsolidationAt=num(m.lastConsolidationAt);
 if(!m.curriculum||typeof m.curriculum!=="object")m.curriculum={topic:"weather forecasting",domain:"weather",checks:0,passed:0,lastCheckAt:0};
 m.curriculum.topic=typeof m.curriculum.topic==="string"?m.curriculum.topic.slice(0,80):"weather forecasting";
 m.curriculum.domain=LEARNING_DOMAINS.includes(m.curriculum.domain)?m.curriculum.domain:"weather";
 m.curriculum.checks=Math.min(1e9,Math.max(0,Math.floor(num(m.curriculum.checks))));
 m.curriculum.passed=Math.min(1e9,Math.max(0,Math.floor(num(m.curriculum.passed))));
 m.curriculum.lastCheckAt=num(m.curriculum.lastCheckAt);
 if(!m.awakened){m.awakened=true;journal(c,"I am learning by predicting my world and noticing when I am wrong. Surprise is a teacher.");}
 c.deepLearning=m;return m;
}
export function pruneLearning(c){const m=ensureLearning(c);if(!m)return;m.predictions=m.predictions.slice(-12);m.history=m.history.slice(-24);m.lessons=m.lessons.slice(-16);delete m.prevSnapshot;}
function metrics(c,w){
 const env=w?.environment||{},eco=w?.ecosystem||{};
 const severity={clear:5,breeze:20,drizzle:40,rain:60,snow:65,storm:95}[env.weather]??25;
 const patches=Array.isArray(eco.patches)?eco.patches:[];
 const ripe=patches.reduce((s,p)=>s+num(p.fruit??p.ripe??p.berries??p.amount),0);
 const robots=w?.technology?.robots||w?.robots||[];
 const robotList=Array.isArray(robots)?robots:Object.values(robots||{});
 const robotHealth=robotList.length?robotList.reduce((s,r)=>s+num(r.condition??r.health,80),0)/robotList.length:80;
 const conditions=[];
 const pushCond=v=>{if(Number.isFinite(+v))conditions.push(+v);};
 pushCond(w?.houses?.[0]?.condition);pushCond(eco.houseCondition);
 for(const s of (w?.technology?.structures||[]))pushCond(s.condition);
 for(const r of robotList)pushCond(r.condition??r.health);
 const seasonScarcity={winter:85,autumn:45,spring:35,summer:15}[eco.season]??40;
 return {weather:severity,berries:clamp(ripe*4,0,100),
  body:clamp(((num(c.hunger,50)+num(c.energy,50))/2),0,100),
  robots:clamp(robotHealth,0,100),season:seasonScarcity,
  repair:conditions.length?clamp(Math.min(...conditions),0,100):90,
  home:clamp(num(c.home?.interior?.warmth,60),0,100),
  study:clamp((c.internet?.facts?.length||0)*6+(c.internet?.vocabulary?.length||0)*2,0,100)};
}
export function makePrediction(c,w,domain=null,horizon=90){
 const m=ensureLearning(c,w),now=num(w?.simTime);
 const d=domain&&LEARNING_DOMAINS.includes(domain)?domain:
  LEARNING_DOMAINS.slice().sort((a,b)=>m.domains[a].trials-m.domains[b].trials)[0];
 const current=metrics(c,w)[d],model=m.domains[d];
 const predicted=clamp(current+model.drift*(horizon/90),0,100);
 const p={domain:d,at:now,due:now+horizon,from:Math.round(current*10)/10,
  predicted:Math.round(predicted*10)/10,confidence:model.confidence};
 m.predictions.push(p);m.lastPredictionAt=now;m.load=clamp(m.load+4,0,100);
 return p;
}
export function evaluatePrediction(c,w,p,actualOverride=null){
 const m=ensureLearning(c,w),actual=actualOverride==null?metrics(c,w)[p.domain]:clamp(actualOverride,0,100);
 const error=Math.abs(actual-p.predicted)/100,surprise=clamp(error*1.6,0,1);
 const model=m.domains[p.domain],weight=.18+surprise*.45; // surprise teaches most
 model.drift=clamp(model.drift+(actual-p.predicted)*weight,-30,30);
 model.accuracy=clamp(model.accuracy+( (1-error)-model.accuracy)*weight,0,1);
 model.error=clamp(model.error+(error-model.error)*weight,0,1);
 model.confidence=clamp(.25+model.accuracy*.65,0,1);model.trials++;
 if(surprise>.35){m.surprises++;
  const text=`I predicted ${p.domain} would be ${Math.round(p.predicted)}, but it was ${Math.round(actual)}. Being wrong taught me to adjust.`;
  journal(c,text);episode(c,w,text,.75);}
 const result={...p,actual:Math.round(actual*10)/10,error:Math.round(error*1000)/1000,
  surprise:Math.round(surprise*1000)/1000,at:num(w?.simTime)};
 m.history.push(result);m.history=m.history.slice(-24);
 // Causal evidence: accurate domain predictions strengthen linked models.
 for(const cause of Object.values(m.causal))if(cause.domain===p.domain){
  if(error<.25){cause.evidence++;cause.strength=clamp(cause.strength+.04,0,1);}
  else if(error>.5){cause.counter++;cause.strength=clamp(cause.strength-.03,.05,1);}
 }
 return result;
}
export function consolidateSleep(c,w,force=false){
 const m=ensureLearning(c,w),now=num(w?.simTime);
 if(!force&&now-m.lastConsolidationAt<120)return null;
 const episodes=(c.inner?.episodes||[]).slice(-12);
 const texts=[...episodes.map(e=>e.text||e.detail||""),...(c.journal||[]).slice(-8)].join(" ").toLowerCase();
 const themes=[["storm","weather","Storms change my plans and can damage what I built."],
  ["berr","berries","Berry patches need rest after I eat from them."],
  ["sleep|dream|tired","body","Sleep restores my body and sorts my memories."],
  ["robot|crate|repair|fix","repair","Maintaining robots and structures keeps my clearing working."],
  ["winter|snow|stored|storage","season","Preparing and storing food matters before scarcity."],
  ["home|warm|cosy","home","Home is warmth, safety and recovery."],
  ["stud|learn|fact|book","study","New facts grow stronger when I connect them to my life."]];
 let made=null;
 for(const [re,domain,text] of themes){
  if(!new RegExp(re).test(texts))continue;
  const existing=m.lessons.find(l=>l.text===text);
  if(existing)existing.strength=clamp(existing.strength+.12,0,1);
  else m.lessons.push({text,domain,strength:.55,at:now});
  made=text;break;
 }
 if(!made){made="Experience becomes knowledge when I reflect on what changed and why.";
  if(!m.lessons.some(l=>l.text===made))m.lessons.push({text:made,domain:"study",strength:.5,at:now});}
 m.lessons=m.lessons.slice(-16);m.consolidations++;m.lastConsolidationAt=now;
 m.load=clamp(m.load-35,0,100);m.overthinking=clamp(m.overthinking-25,0,100);
 journal(c,`While I slept, my memories settled into a lesson: ${made}`);
 episode(c,w,`Sleep consolidation: ${made}`,.7);
 return made;
}
export function weakestDomain(c,w){const m=ensureLearning(c,w);
 return LEARNING_DOMAINS.slice().sort((a,b)=>
  (m.domains[a].accuracy+m.domains[a].confidence)-(m.domains[b].accuracy+m.domains[b].confidence))[0];}
export function updateCurriculum(c,w){
 const m=ensureLearning(c,w),domain=weakestDomain(c,w),topic=TOPICS[domain];
 m.curriculum={...m.curriculum,domain,topic};
 // Queue for safe study if internet system present; generic topic only.
 try{const q=c.internet?.queue;if(Array.isArray(q)&&!q.some(x=>(x.topic||x)===topic)&&q.length<8)
  q.push({topic,reason:"deep-learning curriculum",priority:6,at:num(w?.simTime)});}catch{}
 return m.curriculum;
}
export function checkCurriculum(c,w){
 const m=ensureLearning(c,w),domain=m.curriculum.domain||weakestDomain(c,w);
 const lesson=m.lessons.find(l=>l.domain===domain);
 const known=(c.internet?.facts||[]).some(f=>String(f.topic||"").toLowerCase().includes(TOPICS[domain].split(" ")[0]));
 const passed=!!lesson||known||m.domains[domain].accuracy>.62;
 m.curriculum.checks++;if(passed)m.curriculum.passed++;
 m.curriculum.lastCheckAt=num(w?.simTime);m.load=clamp(m.load+3,0,100);
 if(passed)updateCurriculum(c,w);
 return {domain,topic:TOPICS[domain],passed,
  question:`What have I learned about ${domain}?`,
  answer:lesson?.text||(known?`I studied ${TOPICS[domain]} and kept the fact with its source.`:"I do not know enough yet, so I will study it.")};
}
export function longHorizonPlan(c,w){
 const m=ensureLearning(c,w),season=w?.ecosystem?.season||"winter";
 const stored=num(c.home?.storage?.food),needs=[];
 if(season==="winter"||season==="autumn")needs.push(`keep at least ${season==="winter"?8:12} food stored (now ${Math.floor(stored)})`);
 needs.push("repair house and robots before storms wear them down");
 needs.push(`study ${m.curriculum.topic} until I can explain it`);
 if(c.autonomy?.project?.title)needs.push(`finish my project: ${c.autonomy.project.title}`);
 m.longPlan={season,horizonWeeks:4,steps:needs,at:num(w?.simTime)};
 return m.longPlan;
}
export function learningActionBias(c,w,kind){
 const m=c?.deepLearning;if(!m)return 0;
 const k=String(kind||"").toLowerCase();let bias=0;
 const stormRisk=metrics(c,w).weather>55||m.domains.weather.drift>12;
 if(k.includes("house")&&stormRisk)bias+=10;
 if(k.includes("forage")&&metrics(c,w).berries<25)bias-=6;
 if(k.includes("learn")||k.includes("study"))bias+=6;
 if(k.includes("repair")||k.includes("build"))bias+=metrics(c,w).repair<65?10:3;
 if(k.includes("explore")&&m.load>75)bias-=8;
 return clamp(bias,-12,14);
}
export function verifyReply(c,w,text){
 const t=String(text||""),issues=[],eco=w?.ecosystem||{},env=w?.environment||{};
 const season=eco.season;
 for(const s of ["winter","spring","summer","autumn"])
  if(season&&s!==season&&new RegExp(`\\b(it is|it's|currently) ${s}\\b`,"i").test(t))
   issues.push(`season is ${season}, not ${s}`);
 if(env.weather&&/\b(it is|it's) (sunny|clear)\b/i.test(t)&&["rain","storm","snow"].includes(env.weather))
  issues.push(`weather is ${env.weather}`);
 const robots=w?.technology?.robots||[];const robotCount=Array.isArray(robots)?robots.length:Object.keys(robots||{}).length;
 const claim=t.match(/\bI have (\d+) robots?\b/i);
 if(claim&&+claim[1]!==robotCount)issues.push(`robot count is ${robotCount}`);
 if(/\bI (am|feel) (truly |really )?conscious\b/i.test(t))issues.push("simulated, not truly conscious");
 if(/\bI can see you\b/i.test(t))issues.push("no camera sight");
 const corrected=issues.length?
  `Let me correct myself, caretaker: ${issues.join("; ")}. I check my words against my world before I trust them.`:t;
 return {ok:!issues.length,issues,correctedText:corrected};
}
export function learningCycle(c,w,dt){
 const m=ensureLearning(c,w);if(!m||!(dt>0))return;
 const now=num(w?.simTime),sleeping=c.state==="sleep";
 m.load=clamp(m.load+(sleeping?-dt*2.2:-dt*.25),0,100);
 m.overthinking=clamp(m.overthinking+(m.load>80?dt*.8:-dt*.5),0,100);
 if(sleeping&&!m.wasSleeping)consolidateSleep(c,w);
 m.wasSleeping=sleeping;
 if(m.load>92&&!sleeping)return; // tired mind rests instead of grinding
 const due=m.predictions.filter(p=>now>=p.due);
 m.predictions=m.predictions.filter(p=>now<p.due);
 for(const p of due)evaluatePrediction(c,w,p);
 if(now-m.lastPredictionAt>=45&&m.predictions.length<4)makePrediction(c,w);
 if(!m.longPlan||now-num(m.longPlan.at)>600)longHorizonPlan(c,w);
 if(now-num(m.curriculum.lastCheckAt)>900)checkCurriculum(c,w);
}
export function offlineLearning(c,w,awaySeconds){
 const m=ensureLearning(c,w);if(!m||awaySeconds<600)return "";
 consolidateSleep(c,w,true);updateCurriculum(c,w);longHorizonPlan(c,w);
 return "While you were away, my memories settled and I chose what to learn next.";
}
export function learningSummary(c,w){
 const m=ensureLearning(c,w),weak=weakestDomain(c,w);
 const strongest=LEARNING_DOMAINS.slice().sort((a,b)=>m.domains[b].accuracy-m.domains[a].accuracy)[0];
 const last=m.history[m.history.length-1]||null;
 const lesson=m.lessons.slice().sort((a,b)=>b.strength-a.strength)[0]||null;
 const cause=Object.values(m.causal).sort((a,b)=>b.strength-a.strength)[0];
 return {weakest:weak,strongest,lastPrediction:last,lesson,cause,
  curriculum:m.curriculum,longPlan:m.longPlan||longHorizonPlan(c,w),
  surprises:m.surprises,consolidations:m.consolidations,load:Math.round(m.load),
  accuracy:Object.fromEntries(LEARNING_DOMAINS.map(d=>[d,Math.round(m.domains[d].accuracy*100)]))};
}
export function learningContext(c,w){
 const s=learningSummary(c,w);
 return (`Deep learning (simulated): I predict weather/berries/body/robots/season/repairs and learn most from surprise (${s.surprises} surprises). `+
  `Strongest ${s.strongest}, weakest ${s.weakest}; curriculum ${s.curriculum.topic}. `+
  (s.lesson?`Lesson: ${s.lesson.text} `:"")+
  (s.cause?`Cause I trust: ${s.cause.text}. `:"")+
  `Long plan: ${s.longPlan.steps.join("; ")}.`).slice(0,260);
}
export function learningFactualReply(c,w,message){
 const t=String(message||"").toLowerCase();
 if(!/deep learning|predict|prediction|surprise|what have you learned|learning from experience|cause and effect|curriculum|consolidat|verify your|check your (words|answers|reasoning)/.test(t))return null;
 const s=learningSummary(c,w);
 return `I learn by predicting my world and noticing when I am wrong, caretaker. `+
  (s.lastPrediction?`Last prediction: ${s.lastPrediction.domain} I expected ${Math.round(s.lastPrediction.predicted)} and found ${Math.round(s.lastPrediction.actual)} — surprise ${Math.round(s.lastPrediction.surprise*100)}%. `:"I am making predictions now and checking them as time passes. ")+
  `Sleep settles my memories into lessons (${s.consolidations} consolidations). `+
  (s.lesson?`A lesson I trust: ${s.lesson.text} `:"")+
  `My weakest understanding is ${s.weakest}, so my curriculum is ${s.curriculum.topic}. `+
  `My long plan is to ${s.longPlan.steps.join(", ")}. `+
  `I also verify my words against my world, because a clever mind should catch its own mistakes.`;
}
