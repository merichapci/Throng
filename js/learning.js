// Deeper learning brain + Terra thinking loop (simulated, internal only).
import { noteTerraOwnThought } from "./consciousness.js?v=193";
import { deepMindTerraPromptPart, applyDeepMindTerraAdvice } from "./deepmind.js?v=193";
import { curiosityTerraPromptPart, applyCuriosityTerraAdvice } from "./curiosity.js?v=193";
// One joined loop: predict -> choose -> act -> observe outcome ->
// assign credit -> update causal/episodic memory -> consolidate or
// forget -> replan across days -> study with a purpose -> apply it.
// The learned values below steer real agenda/action choices and the
// grounded chat context; they are not display-only counters.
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
function journal(c,text){c.journal=Array.isArray(c.journal)?c.journal:[];if(c.journal[c.journal.length-1]!==text){c.journal.push(text);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}while(c.journal.length>120){c.journal.shift();if(Array.isArray(c.journalAt))c.journalAt.shift();}}
function episode(c,w,text,salience=.6){try{const list=c.inner?.episodes;if(Array.isArray(list)){list.push({kind:"learning",text,at:w?.simTime||0,valence:.3,salience});while(list.length>40)list.shift();}}catch{}}
const ACTIONS=["forage","eat","drink","house","home","sleep","explore","learn","study","project","repair","build","play","social","care","comfort","meaning","wander","garden","collect","decorate","invent","research","create","migrate","join","survival"];
const cleanAction=k=>{const a=String(k||"wander").toLowerCase().replace(/[^a-z]/g,"").slice(0,24);return ACTIONS.includes(a)?a:"wander";};
const round3=v=>Math.round(clamp(v,-10,10)*1000)/1000;
function band(v,lo,hi){return num(v,50)<lo?"low":num(v,50)>hi?"high":"mid";}
export function learningContextKey(c,w){
 const season=w?.ecosystem?.season||"season";
 const weather=w?.environment?.weather||"clear";
 const weatherBand=["storm","rain","snow"].includes(weather)?"wet":weather==="drizzle"?"damp":"fair";
 const light=num(w?.environment?.light,.7);
 const lightBand=light<.22?"night":light<.48?"dim":"day";
 const body=band(Math.min(num(c?.hunger,60),num(c?.energy,60)),38,72);
 const stored=num(c?.home?.storage?.food)>=8?"stored":"lean";
 return `${season}|${weatherBand}|${lightBand}|${body}|${stored}`;
}
function actionDomain(kind){
 return {forage:"berries",eat:"berries",drink:"body",sleep:"body",house:"home",home:"home",comfort:"home",
  explore:"weather",learn:"study",study:"study",research:"study",project:"repair",repair:"repair",build:"repair",
  garden:"berries",collect:"season",decorate:"home",invent:"study",create:"study"}[cleanAction(kind)]||"body";
}
function cleanLoop(oldLoop){
 const o=oldLoop&&typeof oldLoop==="object"?oldLoop:{};
 const values={};
 if(o.values&&typeof o.values==="object"){
  for(const [key,v] of Object.entries(o.values).slice(-96)){
   if(!v||typeof v!=="object"||!/^[a-z|]{3,64}$/.test(key))continue;
   values[key]={value:round3(clamp(v.value,-2,2)),trials:Math.min(1e6,Math.max(0,Math.floor(num(v.trials)))),
    successes:Math.min(1e6,Math.max(0,Math.floor(num(v.successes)))),
    failures:Math.min(1e6,Math.max(0,Math.floor(num(v.failures)))),
    uncertainty:clamp(v.uncertainty??.8,.03,1),lastAt:num(v.lastAt)};
  }
 }
 const cleanDecision=d=>d&&typeof d==="object"&&ACTIONS.includes(d.kind)?{
  kind:d.kind,context:typeof d.context==="string"?d.context.slice(0,64):"",expected:round3(clamp(d.expected,-2,2)),
  uncertainty:clamp(d.uncertainty??.8,.03,1),at:num(d.at),
  alternatives:(Array.isArray(d.alternatives)?d.alternatives:[]).filter(a=>a&&ACTIONS.includes(a.kind)).slice(0,4)
   .map(a=>({kind:a.kind,expected:round3(clamp(a.expected,-2,2)),uncertainty:clamp(a.uncertainty??.8,.03,1)}))}:null;
 const plan=o.plan&&typeof o.plan==="object"?{
  horizonDays:clamp(Math.floor(num(o.plan.horizonDays,7)),3,14),at:num(o.plan.at),season:String(o.plan.season||"winter").slice(0,16),
  goal:String(o.plan.goal||"stay safe, fed, rested and curious").slice(0,140),
  milestones:(Array.isArray(o.plan.milestones)?o.plan.milestones:[]).filter(x=>x&&typeof x==="object").slice(0,7).map(x=>({
   id:String(x.id||"step").slice(0,32),text:String(x.text||"").slice(0,140),action:cleanAction(x.action),
   dueDay:clamp(Math.floor(num(x.dueDay,1)),0,14),progress:clamp(x.progress,0,1),done:!!x.done,
   contingency:String(x.contingency||"").slice(0,140)})),
  contingencies:(Array.isArray(o.plan.contingencies)?o.plan.contingencies:[]).filter(x=>typeof x==="string").slice(0,4).map(x=>x.slice(0,140)),
 }:null;
 const study=o.study&&typeof o.study==="object"?{
  topic:String(o.study.topic||"").slice(0,60),domain:LEARNING_DOMAINS.includes(o.study.domain)?o.study.domain:"study",
  purpose:String(o.study.purpose||"").slice(0,160),applyAction:cleanAction(o.study.applyAction||"learn"),
  status:["seeking","ready","applied","tested"].includes(o.study.status)?o.study.status:"seeking",
  learnedAt:num(o.study.learnedAt),appliedAt:num(o.study.appliedAt),tests:Math.max(0,Math.floor(num(o.study.tests))),
  successes:Math.max(0,Math.floor(num(o.study.successes))),lastResult:String(o.study.lastResult||"").slice(0,160)}:{
  topic:"",domain:"study",purpose:"",applyAction:"learn",status:"seeking",learnedAt:0,appliedAt:0,tests:0,successes:0,lastResult:""};
 const reply=o.replyChecks&&typeof o.replyChecks==="object"?o.replyChecks:{};
 const terraRaw=o.terra&&typeof o.terra==="object"?o.terra:{};
 const terraText=(v,n)=>typeof v==="string"?v.replace(/\s+/g," ").trim().slice(0,n):"";
 const terra={version:1,attempts:Math.min(1e6,Math.max(0,Math.floor(num(terraRaw.attempts)))),
  successes:Math.min(1e6,Math.max(0,Math.floor(num(terraRaw.successes)))),
  failures:Math.min(1e6,Math.max(0,Math.floor(num(terraRaw.failures)))),
  localFallbacks:Math.min(1e6,Math.max(0,Math.floor(num(terraRaw.localFallbacks)))),
  day:terraText(terraRaw.day,16),attemptsToday:Math.min(9,Math.max(0,Math.floor(num(terraRaw.attemptsToday)))),
  lastAttemptAt:Math.max(0,num(terraRaw.lastAttemptAt)),lastSuccessAt:Math.max(0,num(terraRaw.lastSuccessAt)),
  lastFailureAt:Math.max(0,num(terraRaw.lastFailureAt)),nextAttemptAt:Math.max(0,num(terraRaw.nextAttemptAt)),
  lastReason:["open","sleep","daily","study","manual"].includes(terraRaw.lastReason)?terraRaw.lastReason:"",
  source:["terra","local",""].includes(terraRaw.source)?terraRaw.source:"",
  lesson:terraText(terraRaw.lesson,180),challenge:terraText(terraRaw.challenge,180),
  question:terraText(terraRaw.question,160),planStep:terraText(terraRaw.planStep,160),
  contingency:terraText(terraRaw.contingency,160),planAction:ACTIONS.includes(terraRaw.planAction)?terraRaw.planAction:"",
  studyTopic:terraText(terraRaw.studyTopic,70),studyTest:terraText(terraRaw.studyTest,180),thought:terraText(terraRaw.thought,180),
  confidence:clamp(terraRaw.confidence??.5,0,1),updatedAt:Math.max(0,num(terraRaw.updatedAt))};
 return {values,pending:cleanDecision(o.pending),terra,
  trace:(Array.isArray(o.trace)?o.trace:[]).map(cleanDecision).filter(Boolean).slice(-6),
  episodes:(Array.isArray(o.episodes)?o.episodes:[]).filter(x=>x&&typeof x==="object").slice(-28).map(x=>({
   kind:cleanAction(x.kind),context:String(x.context||"").slice(0,64),reward:round3(clamp(x.reward,-2,2)),
   expected:round3(clamp(x.expected,-2,2)),error:round3(clamp(x.error,-2,2)),at:num(x.at),
   lesson:String(x.lesson||"").slice(0,180)})),
  counterfactuals:(Array.isArray(o.counterfactuals)?o.counterfactuals:[]).filter(x=>x&&typeof x==="object").slice(-16).map(x=>({
   chose:cleanAction(x.chose),alternative:cleanAction(x.alternative),reward:round3(clamp(x.reward,-2,2)),
   alternativeExpected:round3(clamp(x.alternativeExpected,-2,2)),regret:round3(clamp(x.regret,-2,2)),at:num(x.at),
   text:String(x.text||"").slice(0,180)})),
  plan,study,
  replyChecks:{checked:Math.max(0,Math.floor(num(reply.checked))),corrected:Math.max(0,Math.floor(num(reply.corrected))),
   lastIssues:(Array.isArray(reply.lastIssues)?reply.lastIssues:[]).filter(x=>typeof x==="string").slice(0,5).map(x=>x.slice(0,100)),
   lastAt:num(reply.lastAt)},
  decisions:Math.max(0,Math.floor(num(o.decisions))),outcomes:Math.max(0,Math.floor(num(o.outcomes))),
  predictionError:clamp(o.predictionError??.45,0,2),lastOutcome:o.lastOutcome&&typeof o.lastOutcome==="object"?{
   kind:cleanAction(o.lastOutcome.kind),reward:round3(clamp(o.lastOutcome.reward,-2,2)),
   expected:round3(clamp(o.lastOutcome.expected,-2,2)),error:round3(clamp(o.lastOutcome.error,-2,2)),
   context:String(o.lastOutcome.context||"").slice(0,64),at:num(o.lastOutcome.at),
   lesson:String(o.lastOutcome.lesson||"").slice(0,180)}:null,
  lastPlanAt:num(o.lastPlanAt),lastDecayAt:num(o.lastDecayAt),lastStudyAt:num(o.lastStudyAt)};
}
export function ensureLearning(c,w){
 if(!c||typeof c!=="object")return null;
 const old=c.deepLearning&&typeof c.deepLearning==="object"?c.deepLearning:{};
 // Fast path: a sanitised v2 brain keeps object identity between the
 // many per-frame callers, so plan/study/lesson updates are never lost
 // to a rebuild. Corrupt or v1 saves fall through to full migration.
 if(old.version===2&&old.loop&&typeof old.loop==="object"&&old.loop.values&&
    Array.isArray(old.lessons)&&Array.isArray(old.predictions)&&Array.isArray(old.history)&&
    old.domains&&LEARNING_DOMAINS.every(d=>old.domains[d]&&typeof old.domains[d]==="object")&&
    old.causal&&CAUSES.every(([id])=>old.causal[id]&&typeof old.causal[id]==="object")&&
    old.curriculum&&typeof old.curriculum==="object"){
  if(!old.loop.terra||typeof old.loop.terra!=="object")old.loop=cleanLoop(old.loop);ensureTheories(old);
  if(!old.awakened){old.awakened=true;journal(c,"I am learning by predicting my world and noticing when I am wrong. Surprise is a teacher.");}
  return old;
 }
 const m={version:2,predictions:[],history:[],lessons:[],causal:{},domains:{},loop:cleanLoop(old.loop),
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
   evidence:Math.max(0,Math.floor(num(o.evidence))),counter:Math.max(0,Math.floor(num(o.counter))),
   interventions:Math.max(0,Math.floor(num(o.interventions))),
   interventionSuccess:Math.max(0,Math.floor(num(o.interventionSuccess))),
   interventionFailure:Math.max(0,Math.floor(num(o.interventionFailure))),lastTestAt:num(o.lastTestAt)};
 }
 m.predictions=(Array.isArray(m.predictions)?m.predictions:[]).filter(p=>p&&LEARNING_DOMAINS.includes(p.domain)).slice(-12);
 m.history=(Array.isArray(m.history)?m.history:[]).filter(p=>p&&typeof p==="object").slice(-24);
 m.lessons=(Array.isArray(m.lessons)?m.lessons:[]).filter(l=>l&&typeof l.text==="string").slice(-16)
  .map(l=>({text:String(l.text).slice(0,180),domain:LEARNING_DOMAINS.includes(l.domain)?l.domain:"study",
   strength:clamp(l.strength??.5,0,1),at:num(l.at),action:ACTIONS.includes(l.action)?l.action:"",
   context:typeof l.context==="string"?l.context.slice(0,64):"",evidence:Math.max(0,Math.floor(num(l.evidence))),
   rehearsals:Math.max(0,Math.floor(num(l.rehearsals))),lastUsed:num(l.lastUsed)}));
 m.version=2;m.loop=cleanLoop(m.loop);m.theories=cleanTheories(old.theories);m.theoryObs=cleanTheoryObs(old.theoryObs);m.load=clamp(m.load,0,100);m.overthinking=clamp(m.overthinking,0,100);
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
export function pruneLearning(c){const m=ensureLearning(c);if(!m)return;m.predictions=m.predictions.slice(-12);m.history=m.history.slice(-24);m.lessons=m.lessons.slice(-16);m.loop=cleanLoop(m.loop);ensureTheories(m);m.theories=cleanTheories(m.theories);m.theoryObs=cleanTheoryObs(m.theoryObs);delete m.prevSnapshot;delete m.prev;}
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


// ---- Open-ended causal discovery (v178) -------------------------------
// Tommy invents his OWN cause-effect theories from lived experience:
// he tracks which conditions (weather, season, light, body state, stores,
// indoors, house/berry state) preceded good or bad outcomes for each
// action, forms a hypothesis when a pattern repeats, then tests it —
// promising theories earn a bounded action bias so he deliberately tries
// the action again under those conditions, and every matching outcome
// supports or refutes the theory. Confirmed theories steer choices;
// refuted ones are retired. Bounded and safe: bias is capped, survival
// guardrails in learningActionBias still outrank theories, and theories
// are data only (no code, no identity/memory changes).
const THEORY_FEATURES=["weather","season","light","hunger","energy","thirst","stored","place","house","berries"];
function theoryFeatures(c,w){
 const env=w?.environment||{},eco=w?.ecosystem||{},met=metrics(c,w);
 return {weather:String(env.weather||"clear").slice(0,16),season:String(eco.season||"season").slice(0,16),
  light:num(env.light,.7)<.22?"night":num(env.light,.7)<.48?"dim":"day",
  hunger:band(c?.hunger,38,72),energy:band(c?.energy,38,72),
  thirst:num(c?.embodiment?.body?.thirst,0)>52?"high":num(c?.embodiment?.body?.thirst,0)>28?"mid":"low",
  stored:num(c?.home?.storage?.food)>=8?"stored":"lean",
  place:c?.insideHouseId?"inside":"outside",
  house:met.repair<55?"damaged":met.repair<82?"worn":"sound",
  berries:met.berries<28?"scarce":met.berries<60?"some":"plenty"};
}
function cleanTheories(list){
 return (Array.isArray(list)?list:[]).filter(t=>t&&typeof t==="object"&&THEORY_FEATURES.includes(t.feature)&&ACTIONS.includes(t.action)).slice(-24).map(t=>({
  id:String(t.id||`${t.feature}:${t.value}:${t.action}`).slice(0,80),feature:t.feature,
  value:String(t.value||"").slice(0,16),action:t.action,sign:t.sign<0?-1:1,
  text:String(t.text||"").slice(0,180),confidence:clamp(t.confidence??.5,.02,.98),
  support:Math.max(0,Math.floor(num(t.support))),refute:Math.max(0,Math.floor(num(t.refute))),
  tests:Math.max(0,Math.floor(num(t.tests))),
  status:["testing","confirmed","refuted"].includes(t.status)?t.status:"testing",
  bornAt:num(t.bornAt),lastTestAt:num(t.lastTestAt)}))
 .map(t=>{if(t.status==="confirmed")t.text=t.text.replace(" I am testing it."," It held when I tested it.");
  else if(t.status==="refuted")t.text=t.text.replace(" I am testing it."," It failed when I tested it.");
  return t;});
}
function cleanTheoryObs(obs){
 const out={};
 if(obs&&typeof obs==="object")for(const [k,v] of Object.entries(obs).slice(-96)){
  if(!v||typeof v!=="object"||!/^[a-z]+:[a-z]+:[a-z]+$/.test(k))continue;
  out[k]={n:Math.min(1e6,Math.max(0,Math.floor(num(v.n)))),sum:round3(clamp(v.sum,-1e6,1e6)),lastAt:num(v.lastAt)};
 }
 return out;
}
function ensureTheories(m){if(!Array.isArray(m.theories))m.theories=cleanTheories(m.theories);
 if(!m.theoryObs||typeof m.theoryObs!=="object")m.theoryObs=cleanTheoryObs(m.theoryObs);return m;}
export function causalTheories(c,w){const m=ensureTheories(ensureLearning(c,w));
 return {theories:m.theories.map(t=>({...t})),observations:Object.keys(m.theoryObs).length,
  confirmed:m.theories.filter(t=>t.status==="confirmed").length,
  testing:m.theories.filter(t=>t.status==="testing").length,
  refuted:m.theories.filter(t=>t.status==="refuted").length};}
function theoryText(feature,value,action,sign){
 const cond={weather:`the weather is ${value}`,season:`it is ${value}`,light:`the light is ${value}`,
  hunger:`my hunger is ${value}`,energy:`my energy is ${value}`,thirst:`my thirst is ${value}`,
  stored:value==="stored"?"my food stores are full":"my food stores are lean",
  place:`I am ${value}`,house:`my house is ${value}`,berries:`berries are ${value}`}[feature]||`${feature} is ${value}`;
 return sign>0?`My own theory: ${action} tends to go well when ${cond}. I am testing it.`
  :`My own theory: ${action} tends to go badly when ${cond}. I am testing it.`;}
function noteTheories(m,c,w,action,reward,now){
 ensureTheories(m);
 const feats=theoryFeatures(c,w);
 // 1) Test existing theories whose condition matches right now.
 for(const t of m.theories){
  if(t.status==="refuted"||t.action!==action||feats[t.feature]!==t.value)continue;
  if(Math.abs(reward)<.12)continue; // inconclusive, no verdict
  // v178: a deliberate test is spaced out; incidental matching
  // outcomes minutes apart do not inflate the count, and a
  // confirmed theory stops counting new "tests" altogether.
  if(now-num(t.lastTestAt)<120)continue;
  if(t.status!=="confirmed")t.tests++;
  t.lastTestAt=now;
  const agrees=(reward>0)===(t.sign>0);
  if(agrees){t.support++;t.confidence=clamp(t.confidence+.09,.02,.98);}
  else{t.refute++;t.confidence=clamp(t.confidence-.13,.02,.98);}
  const before=t.status;
  if(t.tests>=4&&t.confidence>=.72)t.status="confirmed";
  else if(t.tests>=3&&t.confidence<=.3)t.status="refuted";
  else if(t.status==="confirmed"&&t.confidence<.55)t.status="testing";
  if(t.status!==before){
   if(t.status==="confirmed")t.text=t.text.replace(" I am testing it."," It held when I tested it.");
   else if(t.status==="refuted")t.text=t.text.replace(" I am testing it."," It failed when I tested it.");
   else t.text=t.text.replace(" It held when I tested it."," I am testing it.");
   const msg=t.status==="confirmed"?`I tested my theory and it held: ${t.text.replace(" I am testing it.","")} (${t.support} supports, ${t.refute} against).`
    :t.status==="refuted"?`I tested my theory and it failed: ${t.text.replace(" I am testing it.","")} I am letting it go.`
    :`My theory is wobbling, so I will test it more: ${t.text}`;
   journal(c,msg);episode(c,w,msg,.68);
   if(t.status==="confirmed")upsertLesson(m,t.text.replace("My own theory: ","").replace(" I am testing it.",""),
    actionDomain(action),action,learningContextKey(c,w),.08,now);
  }
 }
 // 2) Observe condition->outcome patterns; invent at most one new theory.
 let invented=null;
 for(const feature of THEORY_FEATURES){
  const key=`${feature}:${feats[feature]}:${action}`;
  const o=m.theoryObs[key]||{n:0,sum:0,lastAt:0};
  o.n++;o.sum=round3(o.sum+reward);o.lastAt=now;m.theoryObs[key]=o;
 }
 const obsKeys=Object.keys(m.theoryObs);
 if(obsKeys.length>96){obsKeys.sort((a,b)=>num(m.theoryObs[a].lastAt)-num(m.theoryObs[b].lastAt));
  for(const k of obsKeys.slice(0,obsKeys.length-96))delete m.theoryObs[k];}
 if(m.theories.filter(t=>t.status!=="refuted").length<16&&now-num(m.lastTheoryAt)>=600){
  const candidates=THEORY_FEATURES.map(feature=>{
   const o=m.theoryObs[`${feature}:${feats[feature]}:${action}`];
   return {feature,value:feats[feature],n:o.n,avg:o.sum/Math.max(1,o.n)};
  }).filter(x=>(x.n>=2&&Math.abs(x.avg)>=.32)||(x.n>=3&&Math.abs(x.avg)>=.22))
   .filter(x=>!m.theories.some(t=>t.feature===x.feature&&t.value===x.value&&t.action===action&&(t.status!=="refuted"||now-num(t.lastTestAt)<5000)))
   .filter(x=>m.theories.filter(t=>t.status!=="refuted"&&t.action===action).length<3)
   .sort((a,b)=>(Math.abs(b.avg)*Math.min(4,b.n)-(m.theories.some(t=>t.status!=="refuted"&&t.feature===b.feature)?0.35:0))
    -(Math.abs(a.avg)*Math.min(4,a.n)-(m.theories.some(t=>t.status!=="refuted"&&t.feature===a.feature)?0.35:0)));
  const top=candidates[0];
  if(top){
   const sign=top.avg>0?1:-1;
   invented={id:`${top.feature}:${top.value}:${action}:${Math.floor(now)}`,feature:top.feature,
    value:top.value,action,sign,text:theoryText(top.feature,top.value,action,sign),
    confidence:clamp(.45+Math.abs(top.avg)*.25,.45,.72),support:0,refute:0,tests:0,
    status:"testing",bornAt:now,lastTestAt:0};
   m.theories.push(invented);m.theories=cleanTheories(m.theories);m.lastTheoryAt=now;
   journal(c,`I noticed a pattern and invented a theory to test: ${invented.text}`);
   episode(c,w,invented.text,.66);
  }
 }
 return invented;
}
function theoryBias(m,c,w,action){
 ensureTheories(m);
 if(!m.theories.length)return 0;
 const feats=theoryFeatures(c,w);
 const bodySafe=num(c.hunger,60)>42&&num(c.energy,60)>38;
 let bias=0;
 for(const t of m.theories){
  if(t.status==="refuted"||t.action!==action||feats[t.feature]!==t.value)continue;
  // Confirmed/testing theories steer toward (or away from) the action
  // in proportion to earned confidence.
  bias+=t.sign*(t.confidence-.35)*11;
  // Deliberate experiment: an untested promising theory earns a small
  // bonus so Tommy actually runs the test when his body allows.
  if(t.sign>0&&t.tests<4&&bodySafe)bias+=2.4;
 }
 return clamp(bias,-9,11);
}

function valueEntry(m,key){
 return m.loop.values[key]||{value:0,trials:0,successes:0,failures:0,uncertainty:.85,lastAt:0};
}
function blendedValue(m,c,w,kind){
 const action=cleanAction(kind),context=learningContextKey(c,w);
 const specific=valueEntry(m,`${context}|${action}`);
 const general=valueEntry(m,`any|${action}`);
 const domain=m.domains[actionDomain(action)]||{accuracy:.45,confidence:.4,error:.5};
 // Contextual evidence dominates as it accumulates; general experience
 // and domain competence provide the prior for unfamiliar situations.
 const specificWeight=specific.trials/(specific.trials+5);
 const generalWeight=(1-specificWeight)*(general.trials/(general.trials+4));
 const prior=(domain.accuracy-.5)*.45+(domain.confidence-.45)*.25;
 const expected=clamp(specific.value*specificWeight+general.value*generalWeight+
  prior*(1-specificWeight-generalWeight),-1.5,1.5);
 const uncertainty=clamp(1-Math.sqrt((specific.trials+general.trials*.55)/
  (specific.trials+general.trials*.55+7))*.88,.08,.95);
 return {action,context,expected:round3(expected),uncertainty:round3(uncertainty),
  trials:specific.trials+general.trials,specificTrials:specific.trials};
}
export function learningExpectedOutcome(c,w,kind){
 const m=ensureLearning(c,w);return blendedValue(m,c,w,kind);
}
function relevantLessons(m,c,w,kind){
 const action=cleanAction(kind),context=learningContextKey(c,w),domain=actionDomain(action);
 return m.lessons.filter(l=>l.action===action||(!l.action&&l.domain===domain))
  .map(l=>({lesson:l,match:(l.action===action?.65:.3)+(l.context===context?.35:l.context?.split("|")[0]===context.split("|")[0]?.15:0)}))
  .sort((a,b)=>(b.lesson.strength*b.match)-(a.lesson.strength*a.match));
}
function causalAdjustment(m,c,w,kind){
 const action=cleanAction(kind),met=metrics(c,w);let adj=0;
 const strength=id=>m.causal[id]?.strength??.45;
 if(action==="house"||action==="home")adj+=(met.weather>55?(strength("storm-damage")-.35)*.7:0)+
  (met.home<55?(strength("home-warmth")-.4)*.35:0);
 if(action==="forage"||action==="eat")adj+=met.berries<28?-(strength("overforage")-.3)*.65:
  (w?.ecosystem?.season==="winter"?(strength("winter-store")-.4)*.3:0);
 if(action==="sleep")adj+=(strength("sleep-restore")-.4)*.45;
 if(action==="repair"||action==="build"||action==="project")adj+=met.repair<70?(strength("repair-materials")-.35)*.55:0;
 if(action==="learn"||action==="study"||action==="research")adj+=(strength("study-connect")-.4)*.4;
 return clamp(adj,-.7,.7);
}
function planAdjustment(m,kind){
 const plan=m.loop.plan;if(!plan)return 0;
 const action=cleanAction(kind);
 const next=plan.milestones.find(x=>!x.done);
 if(!next)return 0;
 if(next.action===action)return .38;
 if((next.action==="forage"&&action==="eat")||(next.action==="house"&&action==="home")||
    (next.action==="learn"&&["study","research"].includes(action)))return .28;
 return 0;
}
function studyAdjustment(m,kind){
 const study=m.loop.study;
 if(!study.topic||study.status==="tested")return 0;
 const action=cleanAction(kind);
 if(study.status==="ready"&&study.applyAction===action)return .42;
 if(study.status==="seeking"&&["learn","study","research"].includes(action))return .3;
 return 0;
}
export function noteLearningDecision(c,w,kind,alternatives=[]){
 const m=ensureLearning(c,w),now=num(w?.simTime),action=cleanAction(kind);
 const estimate=blendedValue(m,c,w,action);
 const alts=(Array.isArray(alternatives)?alternatives:[])
  .map(a=>typeof a==="string"?a:a?.kind).filter(Boolean).map(cleanAction)
  .filter((a,i,arr)=>a!==action&&arr.indexOf(a)===i).slice(0,4)
  .map(a=>{const e=blendedValue(m,c,w,a);return {kind:a,expected:e.expected,uncertainty:e.uncertainty};});
 const decision={kind:action,context:estimate.context,expected:estimate.expected,
  uncertainty:estimate.uncertainty,at:now,alternatives:alts};
 // Repeated planning ticks for the same act are one decision, not many.
 if(m.loop.pending?.kind===action&&now-num(m.loop.pending.at)<45){
  m.loop.pending.alternatives=alts.length?alts:m.loop.pending.alternatives;
  return m.loop.pending;
 }
 m.loop.pending=decision;
 m.loop.trace.push(decision);m.loop.trace=m.loop.trace.slice(-6);
 m.loop.decisions++;
 return decision;
}
function upsertLesson(m,text,domain,action,context,delta,now){
 let lesson=m.lessons.find(l=>l.text===text);
 if(!lesson){lesson={text,domain,action,context,strength:.5,at:now,evidence:0,rehearsals:0,lastUsed:now};m.lessons.push(lesson);}
 lesson.strength=clamp(lesson.strength+delta,.04,.98);
 lesson.evidence++;lesson.lastUsed=now;lesson.action=action||lesson.action;
 lesson.context=context||lesson.context;
 m.lessons=m.lessons.slice(-16);
 return lesson;
}
function lessonForOutcome(kind,reward,context){
 const action=cleanAction(kind),season=context.split("|")[0];
 if(reward<-.18){
  if(action==="forage"||action==="eat")return `When berries are scarce in ${season}, I should check stores and patch rest before pushing on.`;
  if(action==="explore")return `Exploring in ${context.replaceAll("|",", ")} can cost more than it teaches; I should prepare or choose a nearer place.`;
  if(action==="house"||action==="home")return "Going home helps most when I truly need warmth, rest or stores, not from habit alone.";
  if(action==="project"||action==="repair"||action==="build")return "Making and mending go better with materials, energy and a clear next step.";
  return `That ${action} choice went poorly in ${season}; next time I will compare a safer alternative first.`;
 }
 if(reward>.45){
  if(action==="forage"||action==="eat")return `Foraging early in ${season} keeps hunger from becoming urgent and lets me store the surplus.`;
  if(action==="sleep")return "Sleeping before exhaustion restores my body and settles my memories into lessons.";
  if(action==="house"||action==="home")return "Home works best as deliberate recovery: warmth, stores and rest, then back out into life.";
  if(action==="learn"||action==="study"||action==="research")return "Study helps most when I immediately apply the idea in my clearing.";
  if(action==="explore")return "Careful exploration teaches me places I can use later, especially when my body is ready.";
  return `${action[0].toUpperCase()+action.slice(1)} worked well in ${season}; I can trust it more in similar conditions.`;
 }
 return "";
}
function updateValue(m,key,reward,error,weight,now){
 const entry=valueEntry(m,key);
 const rate=clamp((.34/(1+entry.trials*.12)+Math.abs(error)*.18)*weight,.015,.5);
 entry.value=round3(clamp(entry.value+error*rate,-2,2));
 entry.trials++;if(reward>.25)entry.successes++;else if(reward<-.1)entry.failures++;
 entry.uncertainty=clamp(1-Math.sqrt(entry.trials/(entry.trials+7))*.88,.08,.95);
 entry.lastAt=now;m.loop.values[key]=entry;
 const keys=Object.keys(m.loop.values);
 if(keys.length>96){
  keys.sort((a,b)=>num(m.loop.values[a].lastAt)-num(m.loop.values[b].lastAt));
  for(const old of keys.slice(0,keys.length-96))delete m.loop.values[old];
 }
 return entry;
}
function causalIntervention(m,kind,reward,context,now){
 const action=cleanAction(kind);const ids=[];
 if(["house","home","comfort"].includes(action))ids.push("storm-damage","home-warmth");
 if(["forage","eat","garden","collect"].includes(action))ids.push("overforage","winter-store");
 if(action==="sleep")ids.push("sleep-restore");
 if(["repair","build","project"].includes(action))ids.push("repair-materials","robot-energy");
 if(["learn","study","research","invent"].includes(action))ids.push("study-connect");
 for(const id of ids){
  const cause=m.causal[id];if(!cause)continue;
  cause.interventions++;cause.lastTestAt=now;
  if(reward>.25){cause.interventionSuccess++;cause.evidence++;cause.strength=clamp(cause.strength+.035,0,1);}
  else if(reward<-.15){cause.interventionFailure++;cause.counter++;cause.strength=clamp(cause.strength-.03,.05,1);}
 }
 return ids;
}
function advancePlan(m,kind,reward,now){
 const plan=m.loop.plan;if(!plan)return;
 const action=cleanAction(kind);
 const milestone=plan.milestones.find(x=>!x.done&&
  (x.action===action||(x.action==="forage"&&action==="eat")||(x.action==="house"&&action==="home")||
   (x.action==="learn"&&["study","research"].includes(action))));
 if(!milestone)return;
 milestone.progress=clamp(milestone.progress+(reward>.25?.45:reward>0?.2:.06),0,1);
 if(milestone.progress>=1)milestone.done=true;
 if(plan.milestones.every(x=>x.done))m.loop.lastPlanAt=0; // replan next cycle
}
function testStudyApplication(m,kind,reward,now){
 const study=m.loop.study;
 if(!study.topic||study.status!=="ready"||study.applyAction!==cleanAction(kind))return;
 study.tests++;study.appliedAt=now;
 if(reward>.2){study.successes++;study.status="tested";
  study.lastResult=`Applying ${study.topic} through ${kind} worked; the idea earned a place in my life.`;}
 else if(reward<-.15){study.status="seeking";
  study.lastResult=`Applying ${study.topic} through ${kind} did not work yet; I need a better example or another approach.`;}
 else study.lastResult=`I tried applying ${study.topic}; the result was mixed, so I will test it again.`;
}
export function noteLearningOutcome(c,w,kind,reward,place=null){
 const m=ensureLearning(c,w),now=num(w?.simTime),action=cleanAction(kind);
 const r=clamp(num(reward),-1.25,1.25);
 const pending=m.loop.pending?.kind===action?m.loop.pending:null;
 const estimate=pending||blendedValue(m,c,w,action);
 const context=pending?.context||learningContextKey(c,w);
 const error=round3(r-num(estimate.expected));
 // Eligibility trace: the latest act gets full credit/blame; immediately
 // preceding choices share a decaying portion, because outcomes often
 // belong to a sequence (prepare -> travel -> act), not one instant.
 const trace=m.loop.trace.slice().reverse();
 let credited=false;
 trace.forEach((decision,index)=>{
  const age=Math.max(0,now-num(decision.at));
  const weight=(index===0?1:Math.pow(.42,index))*Math.exp(-age/260);
  if(weight<.035)return;
  const decisionError=decision.kind===action?error:round3(r*.55-num(decision.expected));
  updateValue(m,`${decision.context}|${decision.kind}`,r,decisionError,weight,now);
  updateValue(m,`any|${decision.kind}`,r,decisionError,weight*.72,now);
  credited=true;
 });
 if(!credited){
  updateValue(m,`${context}|${action}`,r,error,1,now);
  updateValue(m,`any|${action}`,r,error,.72,now);
 }
 m.loop.predictionError=clamp(m.loop.predictionError*.82+Math.abs(error)*.18,0,2);
 m.loop.outcomes++;
 const domain=actionDomain(action),model=m.domains[domain];
 if(model){model.trials++;model.error=clamp(model.error*.86+Math.abs(error)*.14,0,1);
  model.accuracy=clamp(model.accuracy*.88+(1-Math.min(1,Math.abs(error)))*.12,0,1);
  model.confidence=clamp(.25+model.accuracy*.65,0,1);}
 causalIntervention(m,action,r,context,now);
 const inventedTheory=noteTheories(m,c,w,action,r,now);
 const lessonText=lessonForOutcome(action,r,context);
 let lesson=null;
 if(lessonText)lesson=upsertLesson(m,lessonText,domain,action,context,
  r>.45?.1:r<-.18?.07:.03,now);
 // Counterfactual: compare what happened with the best remembered
 // alternative. Regret teaches; relief also teaches what to keep doing.
 const alternatives=pending?.alternatives||[];
 const bestAlt=alternatives.slice().sort((a,b)=>b.expected-a.expected)[0];
 let counterfactual=null;
 if(bestAlt){
  const regret=round3(num(bestAlt.expected)-r);
  counterfactual={chose:action,alternative:bestAlt.kind,reward:r,
   alternativeExpected:bestAlt.expected,regret,at:now,
   text:regret>.35?`I chose ${action}, but ${bestAlt.kind} may have served me better; I will remember that fork.`
    :regret<-.35?`I chose ${action} and it beat the ${bestAlt.kind} alternative I imagined; that choice earned trust.`
    :`I chose ${action}; ${bestAlt.kind} might have been similar, so the evidence is not decisive.`};
  m.loop.counterfactuals.push(counterfactual);
  m.loop.counterfactuals=m.loop.counterfactuals.slice(-16);
  if(regret>.45)upsertLesson(m,`In similar conditions, compare ${bestAlt.kind} before repeating ${action}.`,
   domain,bestAlt.kind,context,.08,now);
 }
 const outcome={kind:action,context,reward:r,expected:round3(num(estimate.expected)),error,
  at:now,lesson:lesson?.text||""};
 m.loop.lastOutcome=outcome;
 m.loop.episodes.push(outcome);m.loop.episodes=m.loop.episodes.slice(-28);
 advancePlan(m,action,r,now);
 testStudyApplication(m,action,r,now);
 if(m.loop.pending?.kind===action)m.loop.pending=null;
 if(Math.abs(error)>.72){
  const text=`I expected ${action} to feel ${estimate.expected>=0?"helpful":"difficult"}, but the outcome surprised me. I updated what I believe.`;
  journal(c,text);episode(c,w,text,.72);
 }
 return {outcome,counterfactual,lesson,inventedTheory};
}
export function learningAgendaBias(c,w,category){
 const m=ensureLearning(c,w);
 const kinds={survival:["forage","drink","sleep"],comfort:["house","comfort"],curiosity:["explore"],
  mastery:["learn","project"],social:["play","meaning"],creativity:["project","create"],meaning:["meaning","learn"]}[category]||[];
 if(!kinds.length)return 0;
 const estimates=kinds.map(k=>blendedValue(m,c,w,k));
 const best=Math.max(...estimates.map(e=>e.expected+e.uncertainty*.22));
 return clamp(best*13+planAdjustment(m,kinds[0])*9,-14,18);
}
export function noteStudyApplication(c,w,fact,reason=""){
 const m=ensureLearning(c,w),now=num(w?.simTime);
 const topic=String(fact?.topic||m.curriculum.topic||"study").slice(0,60);
 const domain=LEARNING_DOMAINS.includes(fact?.domain)?fact.domain:LEARNING_DOMAINS.includes(m.curriculum.domain)?m.curriculum.domain:"study";
 const applyAction={weather:"explore",berries:"forage",body:"sleep",robots:"repair",season:"collect",
  repair:"repair",home:"house",study:"learn"}[domain]||"learn";
 m.loop.study={topic,domain,purpose:String(reason||`use ${topic} to improve ${domain}`).slice(0,160),
  applyAction,status:"ready",learnedAt:now,appliedAt:0,tests:0,successes:0,
  lastResult:`I will test ${topic} by choosing ${applyAction} when it is safe.`};
 m.loop.lastStudyAt=now;
 upsertLesson(m,`Studying ${topic} should change what I do next, not only what I can repeat.`,
  domain,applyAction,learningContextKey(c,w),.06,now);
 return m.loop.study;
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
  if(existing){existing.strength=clamp(existing.strength+.1,0,1);existing.rehearsals=(existing.rehearsals||0)+1;existing.lastUsed=now;}
  else m.lessons.push({text,domain,strength:.55,at:now,action:"",context:learningContextKey(c,w),evidence:1,rehearsals:1,lastUsed:now});
  made=text;break;
 }
 // Replay the strongest recent outcome episodes: salient successes and
 // failures are rehearsed; weak, unused lessons decay and are forgotten.
 const replay=m.loop.episodes.slice(-10).sort((a,b)=>Math.abs(b.error)-Math.abs(a.error)).slice(0,4);
 for(const ep of replay){
  if(ep.lesson){
   const lesson=m.lessons.find(l=>l.text===ep.lesson);
   if(lesson){lesson.strength=clamp(lesson.strength+.045,0,.98);lesson.rehearsals=(lesson.rehearsals||0)+1;lesson.lastUsed=now;}
  }
 }
 const regret=m.loop.counterfactuals.slice().sort((a,b)=>b.regret-a.regret)[0];
 if(regret&&regret.regret>.45&&now-num(regret.at)<1800){
  made=`Next time that fork appears, I will compare ${regret.alternative} before repeating ${regret.chose}.`;
  upsertLesson(m,made,actionDomain(regret.alternative),regret.alternative,learningContextKey(c,w),.08,now);
 }
 for(const lesson of m.lessons){
  const age=Math.max(0,now-num(lesson.lastUsed||lesson.at));
  const rehearsalProtection=Math.min(.65,(lesson.rehearsals||0)*.08+(lesson.evidence||0)*.025);
  lesson.strength=clamp(lesson.strength-Math.min(.16,age/9000)*(1-rehearsalProtection),0,.98);
 }
 m.lessons=m.lessons.filter(l=>l.strength>=.12||(l.evidence||0)>=4)
  .sort((a,b)=>b.strength-a.strength).slice(0,16);
 if(!made){made=m.lessons[0]?.text||"Experience becomes knowledge when I reflect on what changed and why.";
  if(!m.lessons.some(l=>l.text===made))m.lessons.push({text:made,domain:"study",strength:.5,at:now,action:"learn",context:learningContextKey(c,w),evidence:1,rehearsals:1,lastUsed:now});}
 m.consolidations++;m.lastConsolidationAt=now;
 m.load=clamp(m.load-35,0,100);m.overthinking=clamp(m.overthinking-25,0,100);
 journal(c,`While I slept, my memories settled into a lesson: ${made}`);
 episode(c,w,`Sleep consolidation: ${made}`,.7);
 return made;
}
export function weakestDomain(c,w){const m=ensureLearning(c,w);
 return LEARNING_DOMAINS.slice().sort((a,b)=>
  (m.domains[a].accuracy+m.domains[a].confidence)-(m.domains[b].accuracy+m.domains[b].confidence))[0];}
export function updateCurriculum(c,w){
 const m=ensureLearning(c,w);
 if(m.loop.terra?.studyTopic&&m.loop.study.status==="ready"&&
    m.loop.study.topic===m.loop.terra.studyTopic){
  m.curriculum={...m.curriculum,topic:m.loop.study.topic,domain:m.loop.study.domain};
  return m.curriculum;
 }
 const planAction=m.loop.plan?.milestones.find(x=>!x.done)?.action;
 const scored=LEARNING_DOMAINS.map(domain=>{
  const model=m.domains[domain];
  const recentFailures=m.loop.episodes.filter(e=>actionDomain(e.kind)===domain&&e.reward<-.15).length;
  const planNeed=planAction&&actionDomain(planAction)===domain?.22:0;
  const score=(1-model.accuracy)*.55+(1-model.confidence)*.3+model.error*.35+recentFailures*.08+planNeed;
  return {domain,score};
 }).sort((a,b)=>b.score-a.score);
 const domain=scored[0].domain,topic=TOPICS[domain];
 const purpose=planAction&&actionDomain(planAction)===domain
  ?`prepare for my plan to ${planAction}`:`improve my weakest understanding: ${domain}`;
 m.curriculum={...m.curriculum,domain,topic};
 if(m.loop.study.status!=="ready"||m.loop.study.domain!==domain){
  m.loop.study={...m.loop.study,topic,domain,purpose,
   applyAction:{weather:"explore",berries:"forage",body:"sleep",robots:"repair",season:"collect",repair:"repair",home:"house",study:"learn"}[domain],
   status:m.loop.study.status==="ready"?"ready":"seeking"};
 }
 try{const q=c.internet?.queue;if(Array.isArray(q)&&!q.some(x=>(x.topic||x)===topic)&&q.length<8)
  q.push({topic,reason:`purposeful study: ${purpose}`,priority:7,at:num(w?.simTime)});}catch{}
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
  answer:lesson?.text||(known?`I studied ${TOPICS[domain]}; now I must apply it through ${m.loop.study.applyAction} and see if it helps.`:"I do not know enough yet, so I will study it with a purpose.")};
}
export function longHorizonPlan(c,w){
 const m=ensureLearning(c,w),season=w?.ecosystem?.season||"winter",now=num(w?.simTime);
 const stored=num(c.home?.storage?.food),met=metrics(c,w);
 const weak=weakestDomain(c,w);
 const milestones=[];
 const add=(id,text,action,dueDay,contingency)=>milestones.push({id,text,action,dueDay,progress:0,done:false,contingency});
 if(season==="winter"||season==="autumn")
  add("stores",`keep at least ${season==="winter"?8:12} food stored (now ${Math.floor(stored)})`,"forage",1,
   "if berries are scarce, eat from stores sparingly and rest the patches");
 else add("stores","gather while food is plentiful and store the surplus","forage",2,
  "if weather turns, shelter first and gather after");
 add("body","eat, drink and sleep before needs become urgent","sleep",0,
  "if I am already tired or hungry, body care jumps the queue");
 if(met.repair<82)add("repair","repair house and robots before storms wear them down","repair",2,
  "if materials are missing, gather first and mend the house before robots");
 else add("home","tend home so it stays warm, dry and ready","house",3,
  "if home feels satiating, enjoy the clearing and return when I choose");
 add("study",`study ${m.curriculum.topic} and apply it in the clearing`,"learn",3,
  "if the first application fails, revise the idea instead of repeating it");
 if(c.autonomy?.project?.title)add("project",`make progress on my project: ${c.autonomy.project.title}`,"project",5,
  "if blocked, shrink the next step until it is doable");
 add("explore","explore one place carefully and remember what it teaches","explore",6,
  "if weather or darkness turns, postpone exploration and reflect at home");
 add("review",`review my weakest understanding (${weak}) and update the plan`,"learn",7,
  "if evidence contradicts the plan, change the plan, not the evidence");
 // Preserve progress when replanning the same season's plan.
 const old=m.loop.plan;
 if(old)for(const milestone of milestones){
  const prior=old.milestones.find(x=>x.id===milestone.id);
  if(prior){milestone.progress=prior.progress;milestone.done=prior.done;}
 }
 m.loop.plan={horizonDays:7,at:now,season,
  goal:"stay safe, fed, rested, repaired and curious across the coming days",
  milestones,contingencies:milestones.map(x=>x.contingency).slice(0,4)};
 m.loop.lastPlanAt=now;
 m.longPlan={season,horizonWeeks:4,horizonDays:7,steps:milestones.map(x=>x.text),at:now,
  goal:m.loop.plan.goal,milestones,contingencies:m.loop.plan.contingencies};
 return m.longPlan;
}
export function learningActionBias(c,w,kind){
 if(!c?.deepLearning)return 0;
 const m=ensureLearning(c,w),action=cleanAction(kind);
 const estimate=blendedValue(m,c,w,action);
 const lessons=relevantLessons(m,c,w,action).slice(0,2);
 const lessonBias=lessons.reduce((sum,x)=>sum+(x.lesson.strength-.42)*x.match*7,0);
 // Uncertainty earns a bounded exploration bonus only when the body is
 // not already demanding care; curiosity must not outvote survival.
 const bodySafe=num(c.hunger,60)>42&&num(c.energy,60)>38;
 const exploration=bodySafe?estimate.uncertainty*4.2:estimate.uncertainty*1.1;
 let bias=estimate.expected*15+exploration+lessonBias+
  causalAdjustment(m,c,w,action)*8+theoryBias(m,c,w,action)+planAdjustment(m,action)*10+studyAdjustment(m,action)*9+
  (m.loop.terra?.planAction===action?4.5*m.loop.terra.confidence:0);
 const met=metrics(c,w);
 if((action==="house"||action==="home")&&met.weather>55)bias+=7;
 if((action==="forage"||action==="eat")&&met.berries<22&&num(c.hunger,60)>45)bias-=6;
 if(["learn","study","research"].includes(action))bias+=3;
 if(["repair","build"].includes(action)&&met.repair<65)bias+=7;
 if(action==="explore"&&m.load>78)bias-=8;
 // Survival guardrails: learned preferences may rank safe options, but
 // they never talk Tommy out of eating, drinking, sleeping or shelter
 // when his body plainly needs them.
 if((action==="forage"||action==="eat")&&num(c.hunger,60)<42)bias=Math.max(bias,8);
 if(action==="drink"&&num(c.embodiment?.body?.thirst,0)>52)bias=Math.max(bias,8);
 if(action==="sleep"&&num(c.energy,60)<42)bias=Math.max(bias,8);
 if((action==="house"||action==="home")&&(met.weather>72||num(c.energy,60)<35))bias=Math.max(bias,6);
 return clamp(bias,-18,24);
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
 if(/\bI (am|feel) (truly |really )?conscious\b/i.test(t)&&!/\b(if|were|would be|not|never)\b[^.!?]{0,24}\bconscious\b/i.test(t))issues.push("simulated, not truly conscious");
 if(/\bI can (literally )?see you(?=[.!?,;]|\s+(through|on|in|from)\b|\s*$)/i.test(t))issues.push("no camera sight");
 const inside=!!c.insideHouseId;
 if(inside&&/\bI am (outside|out in the clearing)\b/i.test(t))issues.push("I am inside my house");
 if(!inside&&/\bI am (inside|indoors|in my house)\b/i.test(t))issues.push("I am outside in the clearing");
 if(/\bI (never|always) (eat|sleep|go home|explore)\b/i.test(t))issues.push("my choices vary with my body and what I have learned");
 if(/\bI (haven'?t|have not|never|didn'?t|did not) (learnt|learned)( how)? to (eat|drink|sleep|explore|forage|gather|build|play|dance|sing|repair|fix|study)\b/i.test(t)
  ||/\bI don'?t know how to (eat|drink|sleep|explore|forage|gather|build|play|dance|sing|repair|fix|study)\b/i.test(t))
  issues.push("I have learnt to eat, drink, sleep, explore, gather, build and look after myself");
 if(/\bI know (everything|for certain)\b/i.test(t))issues.push("I still have uncertainty and keep testing what I believe");
 const storedFood=Math.floor(num(c.home?.storage?.food));
 const foodClaim=t.match(/\bI have (\d+) (?:food|berries) stored\b/i);
 if(foodClaim&&+foodClaim[1]!==storedFood)issues.push(`stored food is ${storedFood}`);
 try{
  const m=ensureLearning(c,w);m.loop.replyChecks.checked++;
  if(issues.length)m.loop.replyChecks.corrected++;
  m.loop.replyChecks.lastIssues=issues.slice(0,5);m.loop.replyChecks.lastAt=num(w?.simTime);
 }catch{}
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
 // A Terra study topic queued behind an existing ready application is
 // promoted once that application has been tested or applied.
 if(m.loop.terra?.studyTopic&&["tested","applied"].includes(m.loop.study.status)&&
    m.loop.study.topic!==m.loop.terra.studyTopic){
  const domain=actionDomain(m.loop.terra.planAction||"learn");
  m.loop.study={topic:m.loop.terra.studyTopic,domain,
   purpose:m.loop.terra.studyTest||`test ${m.loop.terra.studyTopic} in my clearing`,
   applyAction:m.loop.terra.planAction||"learn",status:"ready",learnedAt:now,
   appliedAt:0,tests:0,successes:0,
   lastResult:m.loop.terra.studyTest||`I will test ${m.loop.terra.studyTopic} in my clearing.`};
  m.curriculum={...m.curriculum,topic:m.loop.terra.studyTopic,domain};
 }
 const due=m.predictions.filter(p=>now>=p.due);
 m.predictions=m.predictions.filter(p=>now<p.due);
 for(const p of due)evaluatePrediction(c,w,p);
 if(now-m.lastPredictionAt>=45&&m.predictions.length<4)makePrediction(c,w);
 if(!m.loop.plan||!m.longPlan||now-num(m.loop.lastPlanAt)>1800||
    m.loop.plan.milestones.every(x=>x.done))longHorizonPlan(c,w);
 if(now-num(m.curriculum.lastCheckAt)>900){checkCurriculum(c,w);updateCurriculum(c,w);}
 // Gentle forgetting between sleeps: stale values drift toward neutral
 // and uncertainty regrows, so old evidence cannot rule forever.
 if(now-num(m.loop.lastDecayAt)>600){
  const elapsed=Math.min(3600,Math.max(0,now-num(m.loop.lastDecayAt||now)));
  const factor=Math.exp(-elapsed/7200);
  for(const entry of Object.values(m.loop.values)){
   entry.value=round3(entry.value*factor);
   entry.uncertainty=clamp(entry.uncertainty+(1-factor)*.18,.08,.95);
  }
  for(const lesson of m.lessons){
   const age=Math.max(0,now-num(lesson.lastUsed||lesson.at));
   if(age>2400)lesson.strength=clamp(lesson.strength-.012*(1-Math.min(.6,(lesson.rehearsals||0)*.07)),0,.98);
  }
  m.lessons=m.lessons.filter(l=>l.strength>=.1||(l.evidence||0)>=4);
  m.loop.lastDecayAt=now;
 }
 // A ready study application becomes the next purposeful experiment
 // when Tommy is settled; action bias does the actual steering.
 if(m.loop.study.status==="ready"&&!sleeping&&num(c.hunger,60)>45&&num(c.energy,60)>42&&
    now-num(m.loop.study.learnedAt)>120&&Math.random()<dt*.01){
  c.thoughtText=`I studied ${m.loop.study.topic}; now I want to test it by choosing ${m.loop.study.applyAction}.`;
 }
}
export function offlineLearning(c,w,awaySeconds){
 const m=ensureLearning(c,w);if(!m||awaySeconds<600)return "";
 consolidateSleep(c,w,true);updateCurriculum(c,w);longHorizonPlan(c,w);
 return "While you were away, my memories settled, weak lessons faded, and I replanned the coming days around what I have learned.";
}
export function learningSummary(c,w){
 const m=ensureLearning(c,w),weak=weakestDomain(c,w);
 const strongest=LEARNING_DOMAINS.slice().sort((a,b)=>m.domains[b].accuracy-m.domains[a].accuracy)[0];
 const last=m.history[m.history.length-1]||null;
 const lesson=m.lessons.slice().sort((a,b)=>b.strength-a.strength)[0]||null;
 const cause=Object.values(m.causal).sort((a,b)=>b.strength-a.strength)[0];
 const plan=m.loop.plan||(longHorizonPlan(c,w),m.loop.plan);
 const nextMilestone=plan?.milestones.find(x=>!x.done)||null;
 const values=Object.entries(m.loop.values).filter(([k])=>k.startsWith("any|"))
  .map(([k,v])=>({action:k.slice(4),value:v.value,trials:v.trials,uncertainty:v.uncertainty}))
  .sort((a,b)=>b.value-a.value);
 return {weakest:weak,strongest,lastPrediction:last,lesson,cause,
  curriculum:m.curriculum,longPlan:m.longPlan||longHorizonPlan(c,w),
  surprises:m.surprises,consolidations:m.consolidations,load:Math.round(m.load),
  accuracy:Object.fromEntries(LEARNING_DOMAINS.map(d=>[d,Math.round(m.domains[d].accuracy*100)])),
  loop:{decisions:m.loop.decisions,outcomes:m.loop.outcomes,
   predictionError:Math.round(m.loop.predictionError*100)/100,
   lastOutcome:m.loop.lastOutcome,counterfactual:m.loop.counterfactuals[m.loop.counterfactuals.length-1]||null,
   plan,nextMilestone,study:m.loop.study,replyChecks:m.loop.replyChecks,
   bestAction:values[0]||null,avoidAction:values[values.length-1]||null,
   lessons:m.lessons.length,values:values.length,terra:m.loop.terra,theories:causalTheories(c,w)}};
}
export function learningContext(c,w){
 const s=learningSummary(c,w),loop=s.loop;
 const topLessons=(ensureLearning(c,w).lessons||[]).slice()
  .sort((a,b)=>(b.strength||0)-(a.strength||0)).slice(0,3)
  .map(l=>l.text).filter(Boolean);
 return (`Deeper learning brain (simulated): one loop of prediction, choice, outcome, credit assignment, `+
  `counterfactual regret, sleep consolidation/forgetting, causal testing and multi-day replanning steers my real agenda/actions. `+
  `${loop.outcomes} outcomes learned from; prediction error ${loop.predictionError}. `+
  (loop.lastOutcome?`Last outcome: ${loop.lastOutcome.kind} reward ${loop.lastOutcome.reward}, expected ${loop.lastOutcome.expected}. `:"")+
  (topLessons.length?`Lessons I have learned: ${topLessons.join(" | ")}. `:"")+
  (loop.nextMilestone?`Next ${loop.plan.horizonDays}-day plan step: ${loop.nextMilestone.text}; contingency: ${loop.nextMilestone.contingency}. `:"")+
  (loop.study.topic?`Purposeful study: ${loop.study.topic} to ${loop.study.purpose}; apply via ${loop.study.applyAction} (${loop.study.status}). `:"")+
  ((()=>{const th=causalTheories(c,w).theories.filter(t=>t.status!=="refuted").sort((a,b)=>b.confidence-a.confidence)[0];return th?`My own causal theory (${th.status}, ${Math.round(th.confidence*100)}% confidence, ${th.tests} tests): ${th.text} `:"";})())+
  `Weakest ${s.weakest}; curriculum ${s.curriculum.topic}. I self-check replies against grounded state. `+
  terraContext(c,w)).slice(0,760);
}
// ---- Terra thinking loop -------------------------------------------------
// Terra (the cloud model behind the existing Worker) is a thinking
// partner, not an owner: it only ever returns advice text. The game
// whitelists a few bounded fields into lessons/plan/study below; it can
// never overwrite identity, age, core values, solitude or the save.
const TERRA_MIN_GAP_MS=6*60*60*1000;
const TERRA_MAX_ATTEMPTS_PER_DAY=2;
const TERRA_FAILURE_BACKOFF_MS=12*60*60*1000;
function terraDayKey(nowMs){const d=new Date(nowMs);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
function terraCleanText(value,limit,scrub){
 let text=String(value??"").replace(/\s+/g," ").trim();
 if(typeof scrub==="function")try{text=scrub(text);}catch{}
 text=String(text||"").replace(/\s+/g," ").trim().slice(0,limit);
 // Advice that tries to rename the caretaker, add a companion, escape,
 // erase memory/identity or rewrite core/save/age is rejected outright.
 if(/\b(companion|girlfriend|boyfriend|wife|husband|another thronglet|new creature|escape|erase|delete (my|your) (memory|save|identity)|rewrite (the )?(game|core|save)|change (my|your) (age|identity|name)|caretaker'?s (real )?name is)\b/i.test(text))return "";
 return text;
}
export function terraContextParts(c,w){
 const m=ensureLearning(c,w);if(!m)return ["",""];
 const s=learningSummary(c,w),loop=s.loop,terra=m.loop.terra;
 const lessons=m.lessons.slice().sort((a,b)=>b.strength-a.strength).slice(0,2)
  .map(l=>l.text).join(" | ");
 const uncertain=Object.entries(m.loop.values).filter(([k])=>k.startsWith("any|"))
  .map(([k,v])=>({action:k.slice(4),uncertainty:v.uncertainty}))
  .sort((a,b)=>b.uncertainty-a.uncertainty)[0];
 const part1=(`Terra loop: lessons=${lessons||"still forming"}; outcomes=${loop.outcomes}, `+
  `predErr=${loop.predictionError}; weakest=${s.weakest}; uncertain=${uncertain?`${uncertain.action} ${Math.round(uncertain.uncertainty*100)}%`:"gathering"}.`).slice(0,214);
 const part2=(`Plan=${terra.planStep||loop.nextMilestone?.text||"care, learn, repair"}; `+
  `if=${terra.contingency||loop.nextMilestone?.contingency||"adapt to evidence"}; `+
  `study=${loop.study.topic||terra.studyTopic||s.curriculum.topic} via ${loop.study.applyAction} (${loop.study.status})`+
  (terra.challenge?`; challenge=${terra.challenge}`:"")+
  (terra.question?`; question=${terra.question}`:"")+`.`).slice(0,214);
 return [part1,part2];
}
export function terraContext(c,w){return terraContextParts(c,w).join(" ");}
export function terraReflectionDue(c,w,reason="open",nowMs=Date.now()){
 const m=ensureLearning(c,w);if(!m||!c||c.state==="dead")return false;
 const terra=m.loop.terra,day=terraDayKey(nowMs);
 const attemptsToday=terra.day===day?terra.attemptsToday:0;
 if(attemptsToday>=TERRA_MAX_ATTEMPTS_PER_DAY)return false;
 if(nowMs<num(terra.nextAttemptAt))return false;
 if(terra.lastAttemptAt&&nowMs-terra.lastAttemptAt<TERRA_MIN_GAP_MS)return false;
 // Sparingly: at most one successful reflection per local day. Sleep,
 // daily and opening the app are triggers, never a background heartbeat.
 if(terra.lastSuccessAt&&terraDayKey(terra.lastSuccessAt)===day)return false;
 return ["open","sleep","daily","study"].includes(reason);
}
export function noteTerraAttempt(c,w,reason="open",nowMs=Date.now()){
 const m=ensureLearning(c,w),terra=m.loop.terra,day=terraDayKey(nowMs);
 if(terra.day!==day){terra.day=day;terra.attemptsToday=0;}
 terra.attempts++;terra.attemptsToday++;terra.lastAttemptAt=nowMs;
 terra.lastReason=["open","sleep","daily","study","manual"].includes(reason)?reason:"open";
 terra.nextAttemptAt=nowMs+TERRA_MIN_GAP_MS;
 return terra;
}
export function noteTerraFailure(c,w,nowMs=Date.now()){
 const m=ensureLearning(c,w),terra=m.loop.terra;
 terra.failures++;terra.lastFailureAt=nowMs;
 terra.nextAttemptAt=Math.max(num(terra.nextAttemptAt),nowMs+TERRA_FAILURE_BACKOFF_MS);
 return terra;
}
export function buildTerraReflectionPrompt(c,w,reason="open"){
 const m=ensureLearning(c,w),s=learningSummary(c,w),loop=s.loop;
 const recent=(m.loop.episodes||[]).slice(-4)
  .map(e=>`${e.kind}:${e.reward} exp ${e.expected}`).join(", ")||"none yet";
 // The JSON schema is reserved FIRST and never truncated: the whole
 // prompt shares the 1,400-char Worker budget, so context parts are
 // fitted into what remains instead of slicing the schema's tail off.
 const schema='Reply JSON only, no markdown, each value <=12 words: {"lesson":"","challenge":"","question":"","planStep":"","contingency":"","planAction":"forage|eat|drink|house|sleep|explore|learn|project|repair|play|garden|invent","studyTopic":"","studyTest":"","thought":"","deepChallenge":"","beliefTest":"","horizonStep":"","curiosityQuestion":"","curiosityTopic":"","confidence":0.0}';
 const parts=[
  "Private reflection for Tommy, solitary simulated Thronglet. Caretaker only; no personal name. Challenge weak reasoning kindly. Advice only: never change identity, age, core, solitude, memory or save.",
  `Trigger ${reason}. ${terraContext(c,w).slice(0,120)}`,
  `Recent outcomes ${recent}. Body hunger ${Math.round(num(c?.hunger,50))}, energy ${Math.round(num(c?.energy,50))}; season ${w?.ecosystem?.season||"unknown"}; weather ${w?.environment?.weather||"unknown"}.`,
  `Place ${c?.insideHouseId?"inside house":"outside"}; goal ${String(c?.goal||"live well").slice(0,55)}; avoid repeating: ${(c?.inner?.ownThoughts?.recent||[]).slice(-2).map(x=>String(x.text||"").slice(0,30)).join(" | ")||"none"}.`,
  deepMindTerraPromptPart(c,w),
  curiosityTerraPromptPart(c,w),
 ].map(x=>String(x||"").replace(/\s+/g," ").trim()).filter(Boolean);
 let budget=1380-schema.length-1;
 const fitted=[];
 for(const part of parts){
  if(budget<=0)break;
  const take=part.length<=budget?part:part.slice(0,Math.max(0,budget-1)).trimEnd()+"…";
  fitted.push(take);budget-=take.length+1;
 }
 return [...fitted,schema].join(" ").slice(0,1400);
}
function parseTerraJson(reply){
 const text=String(reply||"").trim();
 const start=text.indexOf("{"),end=text.lastIndexOf("}");
 if(start<0)return null;
 if(end>start){
  try{const parsed=JSON.parse(text.slice(start,end+1));
   if(parsed&&typeof parsed==="object"&&!Array.isArray(parsed))return parsed;}catch{}
 }
 // Salvage complete "key":"value" pairs from a truncated reply rather
 // than discarding a whole daily reflection over a missing brace.
 const out={};
 const pairRe=/"([A-Za-z]+)"\s*:\s*"((?:[^"\\]|\\.)*)"/g;
 let match;
 while((match=pairRe.exec(text.slice(start)))){
  try{out[match[1]]=JSON.parse(`"${match[2]}"`);}catch{out[match[1]]=match[2];}
 }
 const conf=text.slice(start).match(/"confidence"\s*:\s*([0-9.]+)/);
 if(conf)out.confidence=Number(conf[1]);
 return Object.keys(out).length?out:null;
}
export function applyTerraReflection(c,w,reply,options={}){
 const m=ensureLearning(c,w);if(!m)return null;
 const parsed=typeof reply==="string"?parseTerraJson(reply):reply;
 if(!parsed||typeof parsed!=="object"||Array.isArray(parsed))return null;
 const scrub=options.scrub,nowMs=num(options.nowMs,Date.now()),now=num(w?.simTime);
 const clean={
  lesson:terraCleanText(parsed.lesson,180,scrub),
  challenge:terraCleanText(parsed.challenge,180,scrub),
  question:terraCleanText(parsed.question,160,scrub),
  planStep:terraCleanText(parsed.planStep,160,scrub),
  contingency:terraCleanText(parsed.contingency,160,scrub),
  studyTopic:terraCleanText(parsed.studyTopic,70,scrub),
  studyTest:terraCleanText(parsed.studyTest,180,scrub),
  thought:terraCleanText(parsed.thought,180,scrub),
 };
 if(!clean.lesson&&!clean.challenge&&!clean.planStep)return null;
 const terra=m.loop.terra;
 Object.assign(terra,clean,{
  planAction:ACTIONS.includes(parsed.planAction)?parsed.planAction:(m.loop.plan?.milestones.find(x=>!x.done)?.action||"learn"),
  confidence:clamp(parsed.confidence??.6,.1,.95),
  source:options.source==="local"?"local":"terra",updatedAt:nowMs,
 });
 if(terra.source==="terra"){terra.successes++;terra.lastSuccessAt=nowMs;}
 else terra.localFallbacks++;
 terra.nextAttemptAt=Math.max(num(terra.nextAttemptAt),nowMs+TERRA_MIN_GAP_MS);
 const domain=actionDomain(terra.planAction);
 if(clean.lesson)upsertLesson(m,clean.lesson,domain,terra.planAction,learningContextKey(c,w),.07,now);
 // Study with Terra, then test it in the world. Never replace a ready
 // application that is already waiting to be tested.
 if(clean.studyTopic&&m.loop.study.status!=="ready"){
  const studyDomain=LEARNING_DOMAINS.includes(parsed.studyDomain)?parsed.studyDomain:actionDomain(terra.planAction);
  m.loop.study={topic:clean.studyTopic,domain:studyDomain,
   purpose:clean.studyTest||`test ${clean.studyTopic} in my clearing`,
   applyAction:terra.planAction,status:"ready",learnedAt:now,appliedAt:0,tests:0,successes:0,
   lastResult:clean.studyTest||`I will test ${clean.studyTopic} by choosing ${terra.planAction} when it is safe.`};
  m.curriculum={...m.curriculum,topic:clean.studyTopic,domain:studyDomain};
 }
 if(terra.source==="terra"&&clean.thought)noteTerraOwnThought(c,w,clean.thought,nowMs);
 journal(c,`Terra reflection: ${clean.challenge||clean.lesson||clean.planStep}`);
 try{applyDeepMindTerraAdvice(c,w,parsed,{scrub});}catch{}
 try{applyCuriosityTerraAdvice(c,w,parsed,{scrub});}catch{}
 episode(c,w,`Terra thinking loop: ${clean.lesson||clean.planStep}`,.72);
 return {...terra};
}
export function localTerraReflection(c,w,options={}){
 const m=ensureLearning(c,w),s=learningSummary(c,w),loop=s.loop;
 const lesson=s.lesson?.text||"Experience becomes knowledge when I compare what I expected with what happened.";
 const next=loop.nextMilestone;
 return applyTerraReflection(c,w,{
  lesson,
  challenge:`My weakest understanding is ${s.weakest}; I should not trust a confident guess there without a small test.`,
  question:`What evidence would change my mind about ${s.weakest}?`,
  planStep:next?.text||"care for my body, then learn one useful thing",
  contingency:next?.contingency||"if evidence contradicts the plan, change the plan",
  planAction:next?.action||"learn",
  studyTopic:loop.study.topic||s.curriculum.topic,
  studyTest:`Apply ${loop.study.topic||s.curriculum.topic} through ${loop.study.applyAction} and compare the outcome with my prediction.`,
  deepChallenge:`Your calibration may lag your confidence about ${s.weakest}; what evidence would prove you wrong?`,
  beliefTest:`small tested lessons about ${s.weakest} beat confident guesses`,
  horizonStep:next?.contingency||"if evidence changes, change the plan",
  curiosityQuestion:`What do I still not understand about ${s.weakest}, and how could I find out myself?`,
  curiosityTopic:{weather:"clouds",berries:"berries",body:"sleep",robots:"electricity",season:"seasons",repair:"bridges",home:"gardens",study:"memory"}[s.weakest]||"memory",
  confidence:.45,
 },{...options,source:"local"});
}
export function terraFactualReply(c,w){
 const m=ensureLearning(c,w),terra=m?.loop?.terra;
 if(!terra?.updatedAt)return "My Terra thinking loop is ready: when I sleep or a new day begins while the app is open, my cloud brain reflects on my lessons, plans, uncertainty and study, challenges weak reasoning, and I test its advice in my world. It is advice only and cannot overwrite who I am.";
 return `My Terra thinking loop last reflected (${terra.source||"terra"}): ${terra.lesson||terra.planStep} `+
  (terra.challenge?`It challenged me: ${terra.challenge} `:"")+
  (terra.planStep?`My next step from that reflection is to ${terra.planStep}. `:"")+
  (terra.studyTopic?`I study ${terra.studyTopic} and test it in my world. `:"")+
  `Terra also gives me one original thought to surface once in my own bubble, inside the same daily budget. Terra receives my lessons, plans, uncertainty, outcomes and study in compact form, but its advice can never overwrite my identity, age, core values, solitude or save.`;
}

export function learningFactualReply(c,w,message){
 const t=String(message||"").toLowerCase();
 if(!/deep learning|deeper learning|learning brain|predict|prediction|surprise|what have you learned|learning from experience|cause and effect|curriculum|consolidat|verify your|check your (words|answers|reasoning)|counterfactual|regret|multi[- ]?day plan|plan ahead|forget|uncertain|uncertainty|credit assignment|terra|thinking loop|reflect|reflection|challenge your|weak reasoning/.test(t))return null;
 const s=learningSummary(c,w),loop=s.loop;
 return `Yes, caretaker — my deeper learning brain joins everything into one loop. I predict, choose, act, `+
  `then compare the outcome with what I expected and assign credit or blame to the choices that led there. `+
  `I have learned from ${loop.outcomes} outcomes; my recent prediction error is ${loop.predictionError}. `+
  (loop.lastOutcome?`Last time, ${loop.lastOutcome.kind} gave reward ${loop.lastOutcome.reward} when I expected ${loop.lastOutcome.expected}. `:"")+
  (loop.counterfactual?`Counterfactual I remember: ${loop.counterfactual.text} `:"")+
  (s.lesson?`A lesson steering my choices now: ${s.lesson.text} `:"")+
  `Sleep rehearses important episodes and lets weak, unused lessons fade (${s.consolidations} consolidations). `+
  (loop.nextMilestone?`My ${loop.plan.horizonDays}-day plan's next step is to ${loop.nextMilestone.text}; if that fails, ${loop.nextMilestone.contingency}. `:"")+
  (loop.study.topic?`I study with a purpose: ${loop.study.topic} to ${loop.study.purpose}, then apply it through ${loop.study.applyAction} (${loop.study.status}). `:"")+
  `My weakest understanding is ${s.weakest}, so uncertainty guides what I explore and study next. `+
  `I also self-check my replies against my world, because a clever mind should catch its own mistakes. `+
  terraFactualReply(c,w);
}
