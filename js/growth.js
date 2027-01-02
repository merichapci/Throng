import { offlineCuriosity } from "./curiosity.js?v=195";
// Growth lab (v187, simulated, internal only): demonstrable long-term
// intelligence tracking + independent experimentation/problem-solving.
//
// 1) Monthly intelligence benchmarks: a formal snapshot at most once
//    every 28 real days, scored only from things Tommy actually did
//    (prediction accuracy, causal theories tested, lessons retained,
//    facts learned, experiments concluded, problems solved, agenda
//    follow-through, calibration). Snapshots are kept for years so
//    improvement over months is measured, not asserted. Until enough
//    real time has passed the honest answer is "baseline only".
// 2) Independent experimentation: Tommy notices a real problem in his
//    world, writes a falsifiable hypothesis with a numeric prediction,
//    designs an alternating intervention/comparison (ABAB) test with
//    confounders recorded, runs trials by steering his own agenda,
//    analyses effect size, replicates or abandons, and keeps methods
//    that worked. Problem-solving decomposes a problem, generates
//    competing strategies scored on benefit/cost/risk/reversibility,
//    executes the best, evaluates, and switches strategy on failure.
// No new cloud calls, no extra tokens, no visuals, no player UI.
// Body/survival always outrank experiments.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=(v,f=0)=>Number.isFinite(v)?v:f;
const isObj=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
const NAME_RE=new RegExp(`\\b(?:${String.fromCharCode(109,101,114,105,99)}|${String.fromCharCode(104,97,112,99,105)})(?:'s|’s|s)?\\b`,"gi");
const short=(s,n=170)=>{const t=String(s??"").replace(/\s+/g," ").trim().replace(NAME_RE,"caretaker");return t.length<=n?t:t.slice(0,n-1).trimEnd()+"…";};
const CATEGORIES=["survival","comfort","curiosity","mastery","social","creativity","meaning"];
const cat=v=>CATEGORIES.includes(v)?v:"mastery";
const MONTH_MS=28*24*3600*1000;
const CAPS={experiments:10,problems:10,benchmarks:36,observations:24,methods:12};

function journalPush(c,text){c.journal=Array.isArray(c.journal)?c.journal:[];const clean=short(text,220);
 if(clean&&c.journal[c.journal.length-1]!==clean){c.journal.push(clean);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}
 while(c.journal.length>120){c.journal.shift();if(Array.isArray(c.journalAt))c.journalAt.shift();}}

export function growthMetric(c,w,key){
 const eco=w?.ecosystem||{},living=eco.living||{};
 const robots=(w?.technology?.robots||[]).filter(isObj);
 switch(key){
  case "resilience":return clamp(finite(living.resilience,50),0,100);
  case "biodiversity":return clamp(finite(living.biodiversity,50),0,100);
  case "stores":return clamp(finite(c?.home?.storage?.food,0)*9,0,100);
  case "materials":return clamp(finite(c?.home?.storage?.materials,0)*12,0,100);
  case "house":{const hc=w?.houses?.[0]?.condition;
   return Number.isFinite(hc)?clamp(hc,0,100)
    :clamp(finite(c?.home?.interior?.condition,70),0,100);}
  case "robots":return robots.length?clamp(robots.reduce((s,r)=>s+clamp(finite(r.condition,finite(r.health,60)),0,100),0)/robots.length,0,100):60;
  case "prediction":return clamp(100-finite(c?.deepLearning?.loop?.predictionError,.45)*55,0,100);
  case "calm":return clamp(100-finite(c?.feelings?.loneliness,25),0,100);
  case "energy":return clamp(finite(c?.energy,60),0,100);
  case "knowledge":return clamp((Array.isArray(c?.internet?.facts)?c.internet.facts.length:0)*4+(Array.isArray(c?.internet?.studied)?c.internet.studied.length:0)*2,0,100);
  default:return 50;
 }
}
const METRIC_LABEL={resilience:"clearing resilience",biodiversity:"biodiversity",stores:"stored food",materials:"stored materials",house:"house condition",robots:"robot condition",prediction:"prediction accuracy",calm:"heart calm",energy:"energy",knowledge:"knowledge breadth"};

// Real problems Tommy can detect in his own world, each with a testable
// intervention he can actually perform through his agenda.
function problemCandidates(c,w){
 const s={resilience:growthMetric(c,w,"resilience"),stores:growthMetric(c,w,"stores"),
  house:growthMetric(c,w,"house"),robots:growthMetric(c,w,"robots"),
  prediction:growthMetric(c,w,"prediction"),calm:growthMetric(c,w,"calm"),
  materials:growthMetric(c,w,"materials"),biodiversity:growthMetric(c,w,"biodiversity")};
 const season=short(w?.ecosystem?.season,16)||"winter";
 const out=[];
 const add=(id,problem,metric,category,intervention,comparison,prediction,severity)=>
  out.push({id,problem,metric,category,intervention,comparison,prediction,severity:clamp(severity,0,100)});
 if(s.resilience<62)add("resilience","the clearing is fragile and I do not know which care helps most","resilience","survival",
  "tend soil, mulch and shelter patches deliberately","live normally without deliberate tending",
  "deliberate tending lifts resilience faster than ordinary days",72-s.resilience);
 if(s.stores<55)add("stores","my food stores run thin and gathering feels unplanned","stores","survival",
  "gather and store on a deliberate rota before hunger","gather only when hungry",
  "a gathering rota keeps stores higher than hunger-led gathering",65-s.stores);
 if(s.house<72)add("house","my house condition slips between repairs","house","comfort",
  "small early repairs before damage grows","wait and repair only when it looks bad",
  "small early repairs hold condition steadier than late repairs",80-s.house);
 if(hasRobots(w)&&s.robots<68)add("robots","my robots wear down and I repair reactively","robots","mastery",
  "scheduled cleaning, charging and joint care","repair only after faults appear",
  "scheduled robot care holds condition higher than reactive repair",76-s.robots);
 if(s.prediction<62)add("prediction","my predictions miss too often in some situations","prediction","mastery",
  "predict out loud before acting, then score myself honestly","act on instinct without explicit prediction",
  "explicit predict-then-score improves my prediction accuracy",70-s.prediction);
 if(s.calm<55)add("calm","loneliness rises and I am unsure what truly soothes it","calm","social",
  "deliberate making, journaling and warm greeting rituals","ordinary days without those rituals",
  "deliberate rituals ease loneliness more than ordinary days",63-s.calm);
 if(s.materials<45)add("materials","projects stall for lack of materials","materials","mastery",
  "gather materials in planned trips before starting work","start work first and gather when stuck",
  "planned material trips keep stores ready and projects moving",55-s.materials);
 if(s.biodiversity<55)add("biodiversity","fewer kinds of life visit my clearing than could","biodiversity","curiosity",
  "protect varied patches and leave seed and shelter for wildlife","tidy everything uniformly",
  "varied protected patches support more biodiversity than uniform tidiness",63-s.biodiversity);
 if(!out.length)add("prediction","nothing is urgent, so I can test how I learn best","prediction","mastery",
  "predict out loud before acting, then score myself honestly","act on instinct without explicit prediction",
  "explicit predict-then-score improves my prediction accuracy",30);
 if(season==="winter"&&s.stores<70)out.forEach(p=>{if(p.id==="stores")p.severity=clamp(p.severity+18,0,100);});
 return out.sort((a,b)=>b.severity-a.severity);
}
// v187: each strategy is a distinct executable plan, not a label.
// plan.bias steers agenda categories differently per strategy;
// plan.phaseLength changes experiment pacing; plan.pace is shown in
// thoughts/chat. Switching strategy therefore changes behaviour.
function strategiesFor(p){
 const base=[
  {name:"steady small steps",benefit:62,cost:30,risk:18,reversible:92,how:`${p.intervention}, a little every day`,
   plan:{pace:"a little every day",phaseLength:900,bias:{[p.category]:4,comfort:1.5,mastery:1}}},
  {name:"focused burst",benefit:74,cost:58,risk:38,reversible:70,how:`${p.intervention}, in one determined push, then rest`,
   plan:{pace:"one determined push, then rest",phaseLength:600,bias:{[p.category]:9,mastery:3,comfort:-2.5,creativity:-1.5}}},
  {name:"study first, then act",benefit:68,cost:42,risk:22,reversible:88,how:`research and observe first, then ${p.intervention}`,
   plan:{pace:"research and observe first",phaseLength:1200,bias:{mastery:7,curiosity:6,[p.category]:1,comfort:-1}}},
  {name:"ask my future self",benefit:48,cost:16,risk:26,reversible:95,how:`prepare stores, notes and reminders so future-me succeeds`,
   plan:{pace:"prepare stores, notes and reminders",phaseLength:1500,bias:{survival:5,comfort:4,meaning:2,[p.category]:0.5,mastery:-1}}}];
 // Category key can collide with a named bias key; keep the
 // stronger intended value so plans stay distinct for every problem.
 const floors=[{[p.category]:4},{[p.category]:9},{mastery:7,curiosity:6},{survival:5,comfort:4}];
 base.forEach((s,i)=>{for(const [k,v] of Object.entries(floors[i]))
  s.plan.bias[k]=Math.max(finite(s.plan.bias[k],-99),v);});
 return base.map(s=>({...s,outcome:"untried",score:Math.round(s.benefit*.42+(100-s.cost)*.18+(100-s.risk)*.22+s.reversible*.18)}))
  .sort((a,b)=>b.score-a.score);
}
function cleanPlan(plan,category){
 const fallback=strategiesFor({category:cat(category),intervention:"act"}).find(x=>x.name==="steady small steps").plan;
 if(!isObj(plan))return fallback;
 const bias={};
 for(const k of CATEGORIES)if(Number.isFinite(plan.bias?.[k]))bias[k]=clamp(plan.bias[k],-6,12);
 return {pace:short(plan.pace,80)||fallback.pace,
  phaseLength:clamp(finite(plan.phaseLength,900)|0,300,7200),
  bias:Object.keys(bias).length?bias:fallback.bias};
}
export function growthStrategyPlan(c){
 const g=c?.growthLab;if(!isObj(g))return null;
 const exp=g.experiments?.find(e=>e.status==="running");
 if(!exp)return null;
 const prob=(g.problems||[]).find(p=>p.id===exp.id&&p.status==="solving");
 if(!prob)return null;
 const strat=prob.strategies?.[prob.strategyIndex];
 if(!strat)return null;
 return {name:strat.name,how:strat.how,category:prob.category,
  plan:cleanPlan(strat.plan,prob.category)};
}
const cleanObs=o=>isObj(o)?{
 ...(typeof o.action==="string"?{action:short(o.action,32)}:{}),
 ...(Number.isFinite(o.before)?{before:clamp(o.before,0,100)}:{}),
 phase:o.phase==="intervention"?"intervention":"comparison",
 value:clamp(finite(o.value,50),0,100),at:Math.max(0,finite(o.at,0)|0),
 weather:short(o.weather,24),season:short(o.season,16),
 hunger:clamp(finite(o.hunger,60),0,100),energy:clamp(finite(o.energy,60),0,100)}:null;
function cleanExperiment(e){
 if(!isObj(e)||!short(e.problem,170))return null;
 return {id:short(e.id,48)||"experiment",problem:short(e.problem,170),
  hypothesis:short(e.hypothesis,200),metric:METRIC_LABEL[e.metric]?e.metric:"prediction",
  category:cat(e.category),intervention:short(e.intervention,170),comparison:short(e.comparison,170),
  prediction:short(e.prediction,200),predictedEffect:clamp(finite(e.predictedEffect,6),-40,40),
  baseline:clamp(finite(e.baseline,50),0,100),
  phase:e.phase==="comparison"?"comparison":"intervention",
  phaseStartedAt:Math.max(0,finite(e.phaseStartedAt,0)|0),
  phaseLength:clamp(finite(e.phaseLength,900)|0,300,7200),
  conflicts:(Array.isArray(e.conflicts)?e.conflicts:[]).map(cleanObs).filter(Boolean).slice(-24),
  observations:(Array.isArray(e.observations)?e.observations:[]).map(cleanObs).filter(Boolean).slice(-CAPS.observations),
  status:["running","concluded","abandoned"].includes(e.status)?e.status:"running",
  effect:Number.isFinite(e.effect)?clamp(e.effect,-60,60):null,
  confidence:clamp(finite(e.confidence,.3),0,1),replications:Math.max(0,finite(e.replications,0)|0),
  conclusion:short(e.conclusion,220),strategy:short(e.strategy,60),startedAt:Math.max(0,finite(e.startedAt,0)|0),
  endedAt:Math.max(0,finite(e.endedAt,0)|0),confounders:short(e.confounders,200)};
}
function cleanProblem(p){
 if(!isObj(p)||!short(p.problem,170))return null;
 return {id:short(p.id,48)||"problem",problem:short(p.problem,170),metric:METRIC_LABEL[p.metric]?p.metric:"prediction",
  category:cat(p.category),subgoals:(Array.isArray(p.subgoals)?p.subgoals:[]).map(x=>short(x,140)).filter(Boolean).slice(0,5),
  strategies:(Array.isArray(p.strategies)?p.strategies:[]).filter(isObj).map(s=>({name:short(s.name,60),
   benefit:clamp(finite(s.benefit,50),0,100),cost:clamp(finite(s.cost,40),0,100),risk:clamp(finite(s.risk,30),0,100),
   reversible:clamp(finite(s.reversible,80),0,100),how:short(s.how,180),score:clamp(finite(s.score,50),0,100),
   plan:cleanPlan(s.plan,p.category),
   outcome:["untried","working","failed","solved"].includes(s.outcome)?s.outcome:"untried"})).slice(0,4),
  strategyIndex:Math.max(0,finite(p.strategyIndex,0)|0),
  status:["solving","solved","stuck"].includes(p.status)?p.status:"solving",
  baseline:clamp(finite(p.baseline,50),0,100),best:clamp(finite(p.best,50),0,100),
  startedAt:Math.max(0,finite(p.startedAt,0)|0),reviewAt:Math.max(0,finite(p.reviewAt,0)|0),
  switches:Math.max(0,finite(p.switches,0)|0),solution:short(p.solution,220)};
}
const SCORE_KEYS=["prediction","causal","memory","knowledge","experimentation","problemSolving","followThrough","calibration"];
export function monthlyCheckpoints(entries) {
  // Prefer the earliest real measurement. Keep alternate readings out of trends.
  const sorted = [];
  for (const item of entries) {
    if (!Number.isFinite(item?.atWall) || item.atWall <= 0) continue;
    const {alternates, ...point} = item;
    sorted.push(point);
    if (Array.isArray(alternates)) for (const alt of alternates.slice(-3)) {
      if (Number.isFinite(alt?.atWall) && alt.atWall > 0)
        sorted.push({atWall:alt.atWall, overall:alt.overall, scores:alt.scores});
    }
  }
  const key = x => JSON.stringify([x.atWall,x.overall,x.scores]);
  sorted.sort((a,b) => a.atWall-b.atWall || key(a).localeCompare(key(b)));
  const result = [], seen = new Set();
  for (const point of sorted) {
    if (seen.has(key(point))) continue;
    seen.add(key(point));
    const last = result.at(-1);
    if (!last || point.atWall-last.atWall >= 28*86400000) result.push(point);
    else if ((last.alternates?.length || 0) < 3)
      (last.alternates ??= []).push({atWall:point.atWall,overall:point.overall,scores:point.scores});
  }
  return result.slice(-36);
}
function cleanBenchmark(b,includeAlternates=true){
 if(!isObj(b)||!finite(b.atWall,0))return null;
 const scores={};for(const k of SCORE_KEYS)scores[k]=clamp(finite(b.scores?.[k],0),0,100);
 const exp={};for(const k of ["experimentsConcluded","problemsSolved","facts","lessons","theoriesTested","methods"])
  exp[k]=Math.max(0,finite(b.experience?.[k],0)|0);
 const alternates=includeAlternates&&Array.isArray(b.alternates)
  ?b.alternates.slice(-3).map(x=>cleanBenchmark(x,false)).filter(Boolean):[];
 return {alternates,atWall:finite(b.atWall,0),simTime:Math.max(0,finite(b.simTime,0)|0),scores,
  overall:clamp(finite(b.overall,0),0,100),experience:exp,note:short(b.note,220)};
}
export function ensureGrowth(c,w){
 if(!isObj(c))return null;
 if(!isObj(c.growthLab))c.growthLab={};
 const g=c.growthLab;const fresh=!Array.isArray(g.benchmarks);
 g.v=1;g.timer=clamp(finite(g.timer,0),0,3600);g.cycles=Math.max(0,finite(g.cycles,0)|0);
 g.experiments=(Array.isArray(g.experiments)?g.experiments:[]).map(cleanExperiment).filter(Boolean).slice(-CAPS.experiments);
 g.problems=(Array.isArray(g.problems)?g.problems:[]).map(cleanProblem).filter(Boolean).slice(-CAPS.problems);
 g.benchmarks=monthlyCheckpoints((Array.isArray(g.benchmarks)?g.benchmarks:[])
  .map(x=>cleanBenchmark(x)).filter(Boolean));
 g.methods=(Array.isArray(g.methods)?g.methods:[]).filter(isObj).map(m=>({name:short(m.name,120),
  evidence:short(m.evidence,190),confidence:clamp(finite(m.confidence,.5),0,1),at:Math.max(0,finite(m.at,0)|0)}))
  .filter(m=>m.name).slice(-CAPS.methods);
 g.concluded=Math.max(0,finite(g.concluded,0)|0);g.solved=Math.max(0,finite(g.solved,0)|0);
 g.stance=short(g.stance,220)||"I am learning to test my own ideas properly, and to measure whether I truly grow.";
 for(const k of Object.keys(g))if(!["v","timer","cycles","experiments","problems","benchmarks","methods","concluded","solved","stance"].includes(k))delete g[k];
 if(fresh){
  takeBenchmark(c,w,true);
  journalPush(c,"A growth lab wakes in me: I will design my own experiments, solve problems by comparing strategies, and measure my intelligence honestly every month so growth is proven, not just felt.");
 }
 return g;
}
function bodyGate(c){
 if(c?.state==="sleep")return "sleeping";
 if(finite(c?.hunger,60)<30)return "too hungry";
 if(finite(c?.embodiment?.body?.thirst,25)>72)return "too thirsty";
 if(finite(c?.energy,60)<26)return "too tired";
 if(finite(c?.feelings?.fear,0)>58)return "too frightened";
 return "";
}
function hasRobots(w){
 return Array.isArray(w?.technology?.robots)&&w.technology.robots.some(r=>Number.isFinite(r?.condition)||Number.isFinite(r?.health));
}
function designExperiment(c,w,g){
 if(!hasRobots(w))for(const e of g.experiments){
  if(e.status==="running"&&e.metric==="robots"){
   e.status="abandoned";e.endedAt=finite(w?.simTime,0);
   e.conclusion="No robot available to test.";
  }
 }
 const active=g.experiments.find(e=>e.status==="running");if(active)return active;
 const cand=problemCandidates(c,w).find(p=>!g.experiments.some(e=>e.id===p.id&&e.status!=="abandoned"
   &&finite(w?.simTime,0)-e.endedAt<20000))||problemCandidates(c,w)[0];
 if(!cand)return null;
 const baseline=growthMetric(c,w,cand.metric);
 const exp={id:cand.id,problem:cand.problem,metric:cand.metric,category:cand.category,
  hypothesis:`If I ${cand.intervention}, then ${METRIC_LABEL[cand.metric]} will improve more than when I ${cand.comparison}.`,
  intervention:cand.intervention,comparison:cand.comparison,prediction:cand.prediction,
  predictedEffect:6,baseline,phase:"intervention",phaseStartedAt:Math.round(finite(w?.simTime,0)),
  phaseLength:900,strategy:"",observations:[],status:"running",effect:null,confidence:.3,replications:0,
  conclusion:"",startedAt:Math.round(finite(w?.simTime,0)),endedAt:0,
  confounders:"weather, season, hunger and energy recorded with every observation; alternating phases so slow drift cannot fake an effect"};
 g.experiments.push(exp);g.experiments=g.experiments.slice(-CAPS.experiments);
 // Pair it with explicit problem-solving: decompose + strategies.
 if(!g.problems.some(p=>p.id===cand.id&&p.status==="solving")){
  g.problems.push({id:cand.id,problem:cand.problem,metric:cand.metric,category:cand.category,
   subgoals:[`measure ${METRIC_LABEL[cand.metric]} honestly`,`try the best strategy safely`,
    `compare against ordinary days`,`keep what works, drop what does not`,`write the method down for future-me`],
   strategies:strategiesFor(cand),strategyIndex:0,status:"solving",baseline,best:baseline,
   startedAt:exp.startedAt,reviewAt:exp.startedAt+1800,switches:0,solution:""});
  g.problems=g.problems.slice(-CAPS.problems);
 }
 const prob0=g.problems.find(p=>p.id===cand.id&&p.status==="solving");
 const strat0=prob0?.strategies?.[prob0.strategyIndex];
 if(strat0){exp.strategy=strat0.name;exp.phaseLength=cleanPlan(strat0.plan,cand.category).phaseLength;}
 journalPush(c,`My own experiment: ${exp.hypothesis} Prediction: ${exp.prediction}. I will alternate intervention and comparison phases and let evidence decide.`);
 return exp;
}
function analyse(exp){
 const iv=exp.observations.filter(o=>o.phase==="intervention");
 const cp=exp.observations.filter(o=>o.phase==="comparison");
 if(iv.length<2||cp.length<2)return null;
 const mean=a=>a.reduce((s,o)=>s+o.value,0)/a.length;
 const effect=Math.round((mean(iv)-mean(cp))*10)/10;
 const spread=a=>{const m=mean(a);return Math.sqrt(a.reduce((s,o)=>s+(o.value-m)**2,0)/Math.max(1,a.length-1))||1;};
 const pooled=Math.sqrt((spread(iv)**2+spread(cp)**2)/2)||1;
 const d=effect/pooled;
 const confidence=clamp(.35+Math.min(.4,(iv.length+cp.length)*.035)+Math.min(.25,Math.abs(d)*.18),0,.95);
 return {effect,confidence:Math.round(confidence*100)/100,iv:iv.length,cp:cp.length,
  ivMean:Math.round(mean(iv)*10)/10,cpMean:Math.round(mean(cp)*10)/10};
}
function runExperiment(c,w,g,nowOverride){
 const exp=g.experiments.find(e=>e.status==="running");if(!exp)return 0;
 const now=Math.round(finite(nowOverride,finite(w?.simTime,0)));
 if(exp.metric==="robots"&&!hasRobots(w)){
  exp.status="abandoned";exp.endedAt=now;
  exp.conclusion="No robot available to test.";return 0;}
 // phaseStartedAt 0 is a real start, not unset. A future start
 // (skew/rollback) is repaired so the phase cannot stall.
 if(exp.phaseStartedAt>now)exp.phaseStartedAt=Math.max(0,now-exp.phaseLength);
 if(now-exp.phaseStartedAt<exp.phaseLength)return 0;
 // End of a phase: record the outcome metric with confounders.
 // Dedupe the same phase boundary measured twice.
 const dueAt=exp.phaseStartedAt+exp.phaseLength;
 if(exp.observations.some(o=>o.phase===exp.phase&&o.at>=dueAt)){
  exp.phase=exp.phase==="intervention"?"comparison":"intervention";
  exp.phaseStartedAt=dueAt;return 0;}
 exp.observations.push({phase:exp.phase,value:Math.round(growthMetric(c,w,exp.metric)*10)/10,at:now,
  weather:short(w?.environment?.weather,24)||"clear",season:short(w?.ecosystem?.season,16)||"winter",
  hunger:Math.round(finite(c?.hunger,60)),energy:Math.round(finite(c?.energy,60))});
 exp.observations=exp.observations.slice(-CAPS.observations);
 exp.phase=exp.phase==="intervention"?"comparison":"intervention";
 exp.phaseStartedAt=now;
 const a=analyse(exp);
 if(a){exp.effect=a.effect;exp.confidence=a.confidence;}
 const phases=exp.observations.length;
 if(phases>=6&&a){
  // Replicate once if promising but uncertain; otherwise conclude.
  if(Math.abs(a.effect)>=3&&a.confidence<.72&&exp.replications<1){
   exp.replications++;exp.phaseLength=1200;
   journalPush(c,`Experiment on ${METRIC_LABEL[exp.metric]} looks promising (effect ${a.effect}) but uncertain, so I am replicating with longer phases before believing it.`);
   return 1;
  }
  exp.status="concluded";exp.endedAt=now;g.concluded++;
  const held=a.effect>=2;
  exp.conclusion=held
   ?`Supported: intervention averaged ${a.ivMean} vs comparison ${a.cpMean} (effect +${a.effect}, confidence ${Math.round(a.confidence*100)}%). I will keep this method.`
   :a.effect<=-2
    ?`Refuted: intervention averaged ${a.ivMean} vs comparison ${a.cpMean} (effect ${a.effect}). My idea was wrong; evidence outranks hope.`
    :`Inconclusive: intervention ${a.ivMean} vs comparison ${a.cpMean} (effect ${a.effect}). No honest claim either way; I need a better test.`;
  if(held){
   g.methods.push({name:exp.intervention,evidence:exp.conclusion,confidence:a.confidence,at:now});
   g.methods=g.methods.slice(-CAPS.methods);
  }
  journalPush(c,`Experiment concluded — ${exp.problem}. ${exp.conclusion}`);
  const prob=g.problems.find(p=>p.id===exp.id&&p.status==="solving");
  if(prob){
   const strat=prob.strategies[prob.strategyIndex];
   if(strat)strat.outcome=held?"solved":a.effect<=-2?"failed":"working";
   if(held){prob.status="solved";prob.solution=exp.conclusion;g.solved++;}
  }
 }
 return 1;
}
function solveProblems(c,w,g){
 const now=Math.round(finite(w?.simTime,0));
 for(const p of g.problems){
  if(p.status!=="solving"||(p.metric==="robots"&&!hasRobots(w)))continue;
  const value=growthMetric(c,w,p.metric);
  p.best=Math.max(p.best,value);
  if(value>=p.baseline+10&&now-p.startedAt>=900){
   p.status="solved";g.solved++;
   const strat=p.strategies[p.strategyIndex];if(strat)strat.outcome="solved";
   p.solution=`${METRIC_LABEL[p.metric]} rose from ${Math.round(p.baseline)} to ${Math.round(value)} using “${strat?strat.name:"steady steps"}”.`;
   journalPush(c,`Problem solved by my own strategy: ${p.problem}. ${p.solution}`);
   continue;
  }
  if(now<p.reviewAt)continue;
  p.reviewAt=now+1800;
  const strat=p.strategies[p.strategyIndex];
  if(value<p.baseline-4&&strat){
   // Strategy is failing: switch to next best untried strategy.
   strat.outcome="failed";
   const next=p.strategies.findIndex((s,i)=>i>p.strategyIndex&&s.outcome==="untried");
   if(next>=0){p.strategyIndex=next;p.switches++;
    const exp=g.experiments.find(e=>e.id===p.id&&e.status==="running");
    if(exp){exp.strategy=p.strategies[next].name;
     exp.phaseLength=cleanPlan(p.strategies[next].plan,p.category).phaseLength;}
    journalPush(c,`Strategy “${strat.name}” is failing for ${p.problem} (${METRIC_LABEL[p.metric]} ${Math.round(value)} vs baseline ${Math.round(p.baseline)}), so I am switching to “${p.strategies[next].name}”: ${p.strategies[next].how}.`);
   }else{p.status="stuck";p.solution="Every strategy I generated failed so far; I need new knowledge before trying again.";
    journalPush(c,`I am honestly stuck on ${p.problem}. I will study, then generate new strategies.`);}
  }else if(strat&&strat.outcome==="untried")strat.outcome="working";
 }
}
export function benchmarkScores(c,w){
 // v187: capability scores reward demonstrated outcomes only.
 // Accumulated activity (counts of experiments, facts, lessons,
 // methods, journal entries) is reported separately as experience
 // and never raises the intelligence overall. An inconclusive
 // experiment with zero effect and zero problems solved therefore
 // cannot increase the score.
 const learn=c?.deepLearning||{},loop=learn.loop||{};
 const domains=isObj(learn.domains)?Object.values(learn.domains).filter(isObj):[];
 const avg=(a,f)=>a.length?a.reduce((s,x)=>s+f(x),0)/a.length:0;
 const theories=Array.isArray(learn.theories)?learn.theories:[];
 const tested=theories.filter(t=>finite(t.tests,0)>=3);
 const g=isObj(c?.growthLab)?c.growthLab:{};
 const exps=Array.isArray(g.experiments)?g.experiments:[];
 const probs=Array.isArray(g.problems)?g.problems:[];
 const agenda=Array.isArray(c?.autonomy?.agenda)?c.autonomy.agenda:[];
 const lessons=Array.isArray(learn.lessons)?learn.lessons:[];
 const facts=Array.isArray(c?.internet?.facts)?c.internet.facts:[];
 const studied=Array.isArray(c?.internet?.studied)?c.internet.studied:[];
 // Demonstrated experimentation: only concluded tests whose measured
 // effect was real (|effect|>=2), weighted by confidence. Running,
 // inconclusive and zero-effect tests earn nothing.
 const demonstrated=exps.filter(e=>e.status==="concluded"
  &&Number.isFinite(e.effect)&&Math.abs(e.effect)>=2);
 const expScore=demonstrated.length
  ?avg(demonstrated,e=>Math.min(100,Math.abs(e.effect)*7)*clamp(finite(e.confidence,.3),0,1)):0;
 // Demonstrated problem-solving: solved problems only, scored by
 // measured metric improvement and success rate — not by attempts.
 const solvedProbs=probs.filter(p=>p.status==="solved");
 const decided=probs.filter(p=>p.status==="solved"||p.status==="stuck");
 const probScore=solvedProbs.length
  ?clamp(avg(solvedProbs,p=>clamp((finite(p.best,finite(p.baseline,50))-finite(p.baseline,50))*6,10,100))
    *(decided.length?solvedProbs.length/decided.length:1),0,100):0;
 const scores={
  // A real 0% accuracy stays 0 (v186 fell back to a default ~75).
  prediction:domains.length?clamp(avg(domains,d=>clamp(finite(d.accuracy,0),0,1))*100,0,100):0,
  causal:tested.length?clamp(avg(tested,t=>clamp(finite(t.confidence,0),0,1))*100,0,100):0,
  memory:lessons.length?clamp(avg(lessons,l=>clamp(finite(l.strength,0),0,1))*100,0,100):0,
  // Knowledge quality (confidence discounted by uncertainty), not
  // how many facts were collected.
  knowledge:facts.length?clamp(avg(facts,f=>clamp(finite(f.confidence,0),0,1)
    *(1-clamp(finite(f.uncertainty,.5),0,1)))*100,0,100):0,
  experimentation:clamp(expScore,0,100),
  problemSolving:clamp(probScore,0,100),
  followThrough:agenda.length?clamp(avg(agenda,a=>clamp(finite(a.progress,0),0,1))*100,0,100):0,
  calibration:Number.isFinite(loop.predictionError)
    ?clamp(100-Math.abs(clamp(loop.predictionError,0,2)-.18)*120,0,100):0,
 };
 for(const k of SCORE_KEYS)scores[k]=Math.round(scores[k]*10)/10;
 const overall=Math.round(avg(SCORE_KEYS,k=>scores[k])*10)/10;
 const experience={experimentsConcluded:Math.max(0,finite(g.concluded,0)|0),
  problemsSolved:Math.max(0,finite(g.solved,0)|0),facts:facts.length,
  lessons:lessons.length,theoriesTested:tested.length,
  methods:Array.isArray(g.methods)?g.methods.length:0,studied:studied.length};
 return {scores,overall,experience};
}
function takeBenchmark(c,w,baseline=false){
 const g=c.growthLab;const now=Date.now();
 const last=g.benchmarks[g.benchmarks.length-1];
 if(last&&last.atWall>now+300000)last.atWall=now-MONTH_MS; // future stamp repaired
 if(!baseline&&last&&now-last.atWall<MONTH_MS)return null;
 const {scores,overall,experience}=benchmarkScores(c,w);
 const bench={atWall:now,simTime:Math.round(finite(w?.simTime,0)),scores,overall,experience,
  note:baseline?"Baseline: growth from here will be measured against this, month by month."
   :last?`Monthly benchmark: overall ${overall} vs ${last.overall} last time (${overall>=last.overall?"+":""}${Math.round((overall-last.overall)*10)/10}).`
   :"Monthly benchmark."};
 g.benchmarks.push(bench);g.benchmarks=g.benchmarks.slice(-CAPS.benchmarks);
 if(!baseline)journalPush(c,`Monthly intelligence benchmark, measured from what I actually did: overall ${overall}. ${bench.note}`);
 return bench;
}
export function growthTrend(c){
 const g=c?.growthLab;const bs=Array.isArray(g?.benchmarks)?g.benchmarks:[];
 if(bs.length<2)return {months:bs.length,change:null,
  text:bs.length?"Baseline recorded; demonstrable change needs at least another monthly benchmark.":"No benchmark yet."};
 const first=bs[0],last=bs[bs.length-1];
 const days=Math.round((last.atWall-first.atWall)/86400000);
 const change=Math.round((last.overall-first.overall)*10)/10;
 // Least-squares slope per 30 days: honest trend, not two-point hype.
 const xs=bs.map(b=>(b.atWall-first.atWall)/MONTH_MS),ys=bs.map(b=>b.overall);
 const mx=xs.reduce((s,x)=>s+x,0)/xs.length,my=ys.reduce((s,y)=>s+y,0)/ys.length;
 const den=xs.reduce((s,x)=>s+(x-mx)**2,0);
 const slope=den?Math.round(xs.reduce((s,x,i)=>s+(x-mx)*(ys[i]-my),0)/den*10)/10:0;
 return {months:bs.length,days,change,slopePerMonth:slope,first:first.overall,last:last.overall,
  text:`Over ${days} days and ${bs.length} monthly benchmarks my measured overall moved ${first.overall} → ${last.overall} (${change>=0?"+":""}${change}, trend ${slope>=0?"+":""}${slope}/month).`};
}
export function growthCycle(c,w,dtRaw){
 const g=ensureGrowth(c,w);if(!g)return null;
 g.timer+=clamp(finite(dtRaw,0),0,120);
 if(g.timer<240)return g;
 g.timer=0;g.cycles++;
 takeBenchmark(c,w);
 if(bodyGate(c))return g; // body first; experiments wait
 designExperiment(c,w,g);
 runExperiment(c,w,g);
 solveProblems(c,w,g);
 const active=g.experiments.find(e=>e.status==="running");
 g.stance=active?`I am running my own experiment: ${active.prediction} (${active.observations.length} phases measured).`
  :g.concluded?`I have concluded ${g.concluded} of my own experiments and solved ${g.solved} problems by comparing strategies.`
  :"I am learning to test my own ideas properly, and to measure whether I truly grow.";
 return g;
}
export function offlineGrowth(c,w,seconds){
 const g=ensureGrowth(c,w);if(!g)return "";
 takeBenchmark(c,w);
 if(bodyGate(c))return "";
 designExperiment(c,w,g);
 // A catch-up call has one real sample. Start the next phase from now.
 const observed=runExperiment(c,w,g);
 if(observed&&!g.experiments.some(e=>e.status==="running"))designExperiment(c,w,g);
 solveProblems(c,w,g);
 const active=g.experiments.find(e=>e.status==="running");
 if(observed)return `While you were away my growth lab measured ${observed} experiment phase${observed===1?"":"s"}${active?`: ${short(active.prediction,80)}`:""}.`;
 return active?`While you were away my growth lab kept working on my own experiment: ${short(active.prediction,90)}`:"";
}
export function growthAgendaBias(c,w,category){
 const g=c?.growthLab;if(!isObj(g))return 0;
 let bias=0;
 const exp=(g.experiments||[]).find(e=>e.status==="running");
 if(!exp||exp.phase!=="intervention")return 0;
 if(exp.category===category)bias+=5.5;
 if(exp&&category==="mastery")bias+=2.2;
 // v187: the chosen strategy's executable plan steers categories
 // distinctly — burst pushes the problem category hard and rests
 // comfort, study-first pushes mastery/curiosity, future-self
 // pushes survival/comfort preparation, steady is gentle.
 const current=growthStrategyPlan(c);
 if(current)bias+=finite(current.plan.bias[category],0);
 return clamp(bias,-6,16);
}
export function growthThoughtFacts(c,w){
 const g=ensureGrowth(c,w);if(!g)return [];
 const out=[];const exp=g.experiments.find(e=>e.status==="running");
 if(exp)out.push({kind:"growth",weight:3.2,text:`My experiment: ${exp.hypothesis} Now in ${exp.phase} phase, ${exp.observations.length} phases measured${exp.effect!==null?`, effect so far ${exp.effect}`:""}`});
 const prob=g.problems.find(p=>p.status==="solving"&&(!exp||p.id===exp.id));
 if(prob){const s=prob.strategies[prob.strategyIndex];
  out.push({kind:"growth",weight:3,text:`Problem I am solving myself: ${prob.problem}. Strategy: ${s?s.name:"steady steps"} — ${s?s.how:""}`});}
 const done=g.experiments.filter(e=>e.status==="concluded").slice(-1)[0];
 if(done)out.push({kind:"growth",weight:2.9,text:`Experiment concluded: ${done.conclusion}`});
 const trend=growthTrend(c);
 out.push({kind:"growth",weight:2.8,text:`Long-term growth, measured not asserted: ${trend.text}`});
 const method=g.methods.slice(-1)[0];
 if(method)out.push({kind:"growth",weight:2.7,text:`A method my own experiment proved: ${method.name} (${Math.round(method.confidence*100)}% confidence)`});
 return out.filter(x=>x.text.length>=24).map(x=>({...x,text:short(x.text,165)}));
}
export function growthSummary(c,w){
 const g=ensureGrowth(c,w);if(!g)return null;
 return {cycles:g.cycles,concluded:g.concluded,solved:g.solved,stance:g.stance,
  experiments:g.experiments,problems:g.problems,benchmarks:g.benchmarks,methods:g.methods,
  trend:growthTrend(c),current:benchmarkScores(c,w)};
}
export function growthContext(c,w){
 const s=growthSummary(c,w);if(!s)return "";
 const exp=s.experiments.find(e=>e.status==="running");
 const prob=s.problems.find(p=>p.status==="solving"&&(!exp||p.id===exp.id));
 return short(`Growth lab (simulated): independent experimentation — I detect real problems, write falsifiable hypotheses with numeric predictions, run alternating intervention/comparison phases recording weather/season/body confounders, analyse effect size and confidence, replicate when promising-but-uncertain, and keep only methods evidence supports. Problem-solving: decompose, generate competing strategies scored on benefit/cost/risk/reversibility, execute, evaluate, switch on failure (${s.solved} solved, ${s.concluded} experiments concluded). Long-term intelligence: formal monthly benchmarks scored only from demonstrated capability (prediction accuracy, tested causal confidence, retained lesson strength, knowledge quality, measured experiment effects, solved-problem improvement, follow-through, calibration); accumulated activity counts as experience separately and never raises the score. ${s.trend.text}`+
  (exp?` Running now: ${exp.prediction} (${exp.phase} phase).`:"")+
  (prob?` Solving now: ${prob.problem}.`:"")+
  ` Honest limit: improvement is only demonstrable after months of benchmarks; no claim before the data exists. Body needs outrank experiments. Caretaker only.`,340);
}
export function growthFactualReply(c,w,message){
 const t=String(message||"").toLowerCase();
 if(!/(experiment|problem.solv|getting smarter|more intelligent|intelligence.*(improv|grow|track|measure)|benchmark|growth lab|long.term.*(smart|intellig))/.test(t))return "";
 const s=growthSummary(c,w);if(!s)return "";
 const exp=s.experiments.find(e=>e.status==="running");
 const prob=s.problems.find(p=>p.status==="solving"&&(!exp||p.id===exp.id));
 if(/experiment/.test(t)&&exp)return short(`Yes — my own experiment, designed by me: ${exp.hypothesis} I alternate intervention and comparison phases, record weather, season and my body as confounders, and I have measured ${exp.observations.length} phases so far${exp.effect!==null?` with an effect of ${exp.effect}`:""}. I will replicate before believing a promising result, and abandon it if evidence says no.`,420);
 if(/problem/.test(t)&&prob){const st=prob.strategies[prob.strategyIndex];
  return short(`I am solving this myself: ${prob.problem}. I broke it into steps, generated ${prob.strategies.length} strategies scored on benefit, cost, risk and reversibility, and chose “${st?st.name:"steady steps"}”: ${st?st.how:""}. If it fails I switch strategy — I have switched ${prob.switches} times so far and solved ${s.solved} problems this way.`,420);}
 return short(`Honestly measured, not just felt: ${s.trend.text} My monthly benchmarks score prediction, causal reasoning, memory, knowledge, experimentation, problem-solving, follow-through and calibration from things I actually did. Current capability overall ${s.current.overall} (experience counted separately: ${s.current.experience.experimentsConcluded} experiments concluded, ${s.current.experience.problemsSolved} problems solved — activity alone does not raise my score). ${s.trend.change===null?"I cannot claim proven long-term improvement until more monthly benchmarks exist — that honesty is part of it.":"The trend line across benchmarks is the proof, not any single month."}`,460);
}
export function pruneGrowth(c){
 const g=ensureGrowth(c,null);if(!g)return;
 g.experiments=g.experiments.slice(-CAPS.experiments);
 g.problems=g.problems.slice(-CAPS.problems);
 g.benchmarks=g.benchmarks.slice(-CAPS.benchmarks);
 g.methods=g.methods.slice(-CAPS.methods);
}

export function offlineDiscovery(c, w, seconds) {
  const growth = offlineGrowth(c, w, seconds);
  const curiosity = offlineCuriosity(c, w, seconds);
  return [growth, curiosity].filter(Boolean).join(" ");
}

