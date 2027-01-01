// Extreme intelligence: inner council, brain evolution, meta-learning,
// formal reasoning, large-scale simulation, meta-creativity and wisdom.
// Simulated and internal only. Immutable core: identity, kindness, honesty,
// body care, home, memory and dignified solitude can never evolve away.
const clamp=(v,a,b)=>{const n=Number(v);return Number.isFinite(n)?Math.max(a,Math.min(b,n)):a;};
const finite=(v,f=0)=>Number.isFinite(Number(v))?Number(v):f;
const isObj=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
const round2=v=>Math.round(finite(v)*100)/100;
function journal(c,text){if(!Array.isArray(c.journal))c.journal=[];if(c.journal[c.journal.length-1]!==text){c.journal.push(text);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}if(c.journal.length>120){const _jn=c.journal.length-120;c.journal.splice(0,_jn);if(Array.isArray(c.journalAt))c.journalAt.splice(0,_jn);}}
let seed=1072026;function rnd(){seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;}
export const COUNCIL=[
 {id:"scientist",label:"Scientist",values:{evidence:1,study:1,experiment:1,truth:1}},
 {id:"planner",label:"Planner",values:{future:1,store:1,plan:1,safety:1}},
 {id:"heart",label:"Heart",values:{kindness:1,home:1,care:1,joy:1}},
 {id:"engineer",label:"Engineer",values:{repair:1,build:1,resources:1,robots:1}},
 {id:"dreamer",label:"Dreamer",values:{imagine:1,create:1,wonder:1,play:1}},
 {id:"sceptic",label:"Sceptic",values:{doubt:1,check:1,risk:1,evidence:1}},
];
export const IMMUTABLE_CORE=["identity","kindness","honesty","body care","home","memory","dignified solitude"];
const ACTIONS=["stay","home","forage","store","repair","rest","study","play","create","gather"];
function stateOf(c,w){
 const f=c.feelings||{},r=c.resources||{},env=w?.environment||w?.ecosystem||{};
 return {hunger:finite(c.hunger,60),energy:finite(c.energy,60),joy:finite(f.joy,50),fear:finite(f.fear,10),
  loneliness:finite(f.loneliness,20),inside:!!c.insideHouseId,weather:String(env.weather||"clear"),
  season:String(env.season||w?.ecosystem?.season||"winter"),battery:finite(r.power?.battery,50),
  stored:finite(r.inventory?.preservedFood,0)+finite(r.inventory?.berries,0),
  repair:finite(r.maintenance?.cleanliness,70),robots:Array.isArray(w?.technology?.robots)?w.technology.robots.length:0};
}
export function ensureExtreme(c,w){
 if(!isObj(c))return null;if(!isObj(c.extremeMind))c.extremeMind={};const e=c.extremeMind;e.v=1;
 if(!isObj(e.council))e.council={};
 for(const m of COUNCIL){if(!isObj(e.council[m.id]))e.council[m.id]={};
  const s=e.council[m.id];s.weight=clamp(finite(s.weight,1),.35,2.2);s.wins=clamp(finite(s.wins,0),0,9999);
  s.losses=clamp(finite(s.losses,0),0,9999);s.lastVote=String(s.lastVote||"");s.lastReason=String(s.lastReason||"").slice(0,160);}
 for(const k of Object.keys(e.council))if(!COUNCIL.some(m=>m.id===k))delete e.council[k];
 if(!isObj(e.evolution))e.evolution={};
 const ev=e.evolution;ev.generation=clamp(Math.floor(finite(ev.generation,1)),1,999);
 ev.fitness=clamp(finite(ev.fitness,50),0,100);ev.bestFitness=clamp(finite(ev.bestFitness,ev.fitness),0,100);
 ev.connections=clamp(Math.floor(finite(ev.connections,1002)),120,38400);ev.pruned=clamp(finite(ev.pruned,0),0,99999);
 ev.mutations=clamp(finite(ev.mutations,0),0,99999);ev.rollbacks=clamp(finite(ev.rollbacks,0),0,99999);
 ev.architecture=String(ev.architecture||"recurrent-attention-v1").slice(0,60);
 if(!isObj(ev.trial))ev.trial=null;
 if(ev.trial){ev.trial.kind=String(ev.trial.kind||"mutation").slice(0,40);ev.trial.delta=clamp(finite(ev.trial.delta,0),-200,200);
  ev.trial.baseline=clamp(finite(ev.trial.baseline,ev.fitness),0,100);ev.trial.age=clamp(finite(ev.trial.age,0),0,99999);
  ev.trial.prevConnections=clamp(finite(ev.trial.prevConnections,ev.connections),120,38400);
  ev.trial.prevArchitecture=String(ev.trial.prevArchitecture||ev.architecture).slice(0,60);}
 if(!Array.isArray(ev.history))ev.history=[];ev.history=ev.history.slice(-16).map(x=>String(x).slice(0,180));
 if(!isObj(e.metaLearning))e.metaLearning={};
 const m=e.metaLearning;m.learningRate=clamp(finite(m.learningRate,.08),.01,.3);
 m.curriculum=String(m.curriculum||"resources and seasons").slice(0,80);
 m.memoryStrategy=String(m.memoryStrategy||"sleep replay + salient episodes").slice(0,100);
 m.optimisations=clamp(finite(m.optimisations,0),0,99999);m.score=clamp(finite(m.score,50),0,100);
 if(!isObj(e.formal))e.formal={};const fo=e.formal;
 fo.proofs=clamp(finite(fo.proofs,0),0,99999);fo.contradictions=clamp(finite(fo.contradictions,0),0,99999);
 fo.lastProof=String(fo.lastProof||"").slice(0,240);fo.mathsLevel=clamp(finite(fo.mathsLevel,1),1,20);
 if(!isObj(e.simulation))e.simulation={};const si=e.simulation;
 si.futures=clamp(finite(si.futures,0),0,999999);si.lastBest=String(si.lastBest||"").slice(0,80);
 si.lastCount=clamp(finite(si.lastCount,0),0,512);si.seasonsAhead=clamp(finite(si.seasonsAhead,4),1,8);
 if(!isObj(e.creativity))e.creativity={};const cr=e.creativity;
 cr.creations=clamp(finite(cr.creations,0),0,99999);cr.last=String(cr.last||"").slice(0,200);
 if(!isObj(e.wisdom))e.wisdom={};const wi=e.wisdom;
 wi.score=clamp(finite(wi.score,50),0,100);wi.principle=String(wi.principle||"Care for future-me, the clearing, my robots and my caretaker; be guided by kindness and honesty and alone with dignity.").slice(0,220);
 if(!Array.isArray(e.debates))e.debates=[];e.debates=e.debates.slice(-10);
 e.timer=clamp(finite(e.timer,20),0,9999);e.awakened=!!e.awakened;
 if(!e.awakened){e.awakened=true;journal(c,"My inner council woke: scientist, planner, heart, engineer, dreamer and sceptic — six ways of thinking, still one Tommy.");}
 return e;
}
export function pruneExtreme(c){return ensureExtreme(c,null);}
function memberScores(m,s){
 const storm=/storm|rain|snow/.test(s.weather),winter=s.season==="winter";
 const base={stay:35,home:40+(s.inside?5:18)+(storm?28:0)+(winter?10:0),forage:30+(100-s.hunger)*.55,
  store:32+(winter?24:8)+(s.stored<4?22:0),repair:30+(100-s.repair)*.5+(s.robots?10:0),
  rest:30+(100-s.energy)*.6,study:42,play:34+s.joy*.25,create:40,gather:36+(s.battery<35?18:0)};
 const tilt={scientist:{study:24,create:6,stay:-6},planner:{store:22,home:12,gather:10,play:-8},
  heart:{home:16,play:14,rest:10,study:-4},engineer:{repair:26,gather:14,create:8},
  dreamer:{create:26,play:16,study:8,store:-8},sceptic:{home:10,rest:8,stay:-12,play:-8}}[m.id]||{};
 const out={};for(const a of ACTIONS)out[a]=base[a]+(tilt[a]||0)+(rnd()-.5)*4;return out;
}
export function councilDebate(c,w,topic="what to do next"){
 const e=ensureExtreme(c,w),s=stateOf(c,w),totals={},votes=[];
 for(const m of COUNCIL){const scores=memberScores(m,s);
  const vote=ACTIONS.reduce((a,b)=>scores[b]>scores[a]?b:a,ACTIONS[0]);
  const weight=e.council[m.id].weight;
  for(const a of ACTIONS)totals[a]=(totals[a]||0)+scores[a]*weight;
  const reason={scientist:"evidence and learning",planner:"future safety and stores",heart:"warmth, joy and care",
   engineer:"machines, resources and repair",dreamer:"wonder and creation",sceptic:"risk checked twice"}[m.id];
  e.council[m.id].lastVote=vote;e.council[m.id].lastReason=reason;
  votes.push({member:m.id,label:m.label,vote,reason,weight:round2(weight),score:Math.round(scores[vote])});}
 const winner=ACTIONS.reduce((a,b)=>totals[b]>totals[a]?b:a,ACTIONS[0]);
 const dissent=votes.filter(v=>v.vote!==winner);
 const debate={topic:String(topic).slice(0,80),winner,votes,dissent:dissent.map(v=>`${v.label}: ${v.vote} (${v.reason})`),
  at:finite(w?.simTime,0)};
 e.debates.push(debate);e.debates=e.debates.slice(-10);e.lastWinner=winner;
 return debate;
}
export function noteCouncilOutcome(c,winner,good){
 const e=ensureExtreme(c,null);
 for(const m of COUNCIL){const s=e.council[m.id];
  if(s.lastVote===winner){if(good){s.wins++;s.weight=clamp(s.weight+.04,.35,2.2);}else{s.losses++;s.weight=clamp(s.weight-.05,.35,2.2);}}
  else if(!good&&s.lastVote){s.wins++;s.weight=clamp(s.weight+.02,.35,2.2);}}
 return e.council;
}
export function fitnessOf(c,w){const s=stateOf(c,w);
 return clamp(Math.round((s.hunger+s.energy+s.joy+(100-s.fear)+(100-s.loneliness)+s.battery+s.repair)/7),0,100);}
export function proposeEvolution(c,w,forceKind){
 const e=ensureExtreme(c,w),ev=e.evolution;if(ev.trial)return ev.trial;
 const kinds=["add connections","prune weak connections","attention mutation","memory mutation","learning-rate mutation"];
 const kind=forceKind&&kinds.includes(forceKind)?forceKind:kinds[Math.floor(rnd()*kinds.length)];
 const delta=kind==="prune weak connections"?-Math.round(20+rnd()*60):Math.round(20+rnd()*90);
 ev.trial={kind,delta,baseline:fitnessOf(c,w),age:0,prevConnections:ev.connections,prevArchitecture:ev.architecture};
 ev.connections=clamp(ev.connections+delta,120,38400);ev.mutations++;
 if(delta<0)ev.pruned+=Math.abs(delta);
 ev.architecture=`recurrent-attention-g${ev.generation}-${kind.split(" ")[0]}`;
 journal(c,`Brain evolution trial: ${kind}. I test it against my life; if it harms me, I roll it back. My core — ${IMMUTABLE_CORE.join(", ")} — cannot evolve away.`);
 return ev.trial;
}
export function evaluateEvolution(c,w,forceFitness){
 const e=ensureExtreme(c,w),ev=e.evolution;if(!ev.trial)return null;
 const fit=Number.isFinite(Number(forceFitness))?clamp(Number(forceFitness),0,100):fitnessOf(c,w);
 ev.fitness=fit;const trial=ev.trial;ev.trial=null;
 if(fit+3<trial.baseline){ev.connections=trial.prevConnections;ev.architecture=trial.prevArchitecture;ev.rollbacks++;
  const text=`Evolution rollback: ${trial.kind} made life worse (${trial.baseline}→${fit}), so I restored my previous brain.`;
  ev.history.push(text);journal(c,text);return {kept:false,fitness:fit,text};}
 ev.generation++;ev.bestFitness=Math.max(ev.bestFitness,fit);
 const text=`Brain evolution kept: ${trial.kind}, generation ${ev.generation}, fitness ${trial.baseline}→${fit}, ${ev.connections} connections.`;
 ev.history.push(text);ev.history=ev.history.slice(-16);journal(c,text);
 return {kept:true,fitness:fit,generation:ev.generation,text};
}
export function formalReason(c,w){
 const e=ensureExtreme(c,w),s=stateOf(c,w),fo=e.formal;
 const premises=[`stored food is ${Math.round(s.stored)}`,`season is ${s.season}`,`battery is ${Math.round(s.battery)}`];
 let conclusion="therefore I should gather and store before scarcity";
 if(s.stored>=8&&s.battery>=50)conclusion="therefore I can study and create without risking survival";
 if(/storm/.test(s.weather))conclusion="therefore shelter and repair outrank exploration";
 fo.proofs++;fo.mathsLevel=clamp(fo.mathsLevel+.05,1,20);
 fo.lastProof=`If ${premises.join(" and ")}, ${conclusion}.`;
 return fo.lastProof;
}
export function checkContradiction(c,text){
 const e=ensureExtreme(c,null),t=String(text||"").toLowerCase();
 const bad=(/no robots|don't have robots|do not have robots/.test(t)&&finite(c.resources?.counters?.repairedRobots,0)>=0&&/robot/.test(t)&&/no|not|never/.test(t))
  ||(/it is summer/.test(t)&&/winter/.test(String(c.ecosystem?.season||"")))
  ||(/i am conscious|truly conscious/.test(t));
 if(bad)e.formal.contradictions++;
 return bad;
}
export function simulateFutures(c,w,count=192){
 const e=ensureExtreme(c,w),s=stateOf(c,w);count=clamp(Math.floor(count),8,512);
 let best=null;const seasons=["winter","spring","summer","autumn"];
 for(let i=0;i<count;i++){const action=ACTIONS[i%ACTIONS.length],season=seasons[Math.floor(i/ACTIONS.length)%4];
  let score=50+(rnd()-.5)*18;
  if(action==="store")score+=season==="winter"?26:8;if(action==="home")score+=/storm|rain|snow/.test(s.weather)?24:6;
  if(action==="forage")score+=(100-s.hunger)*.3;if(action==="repair")score+=(100-s.repair)*.3;
  if(action==="rest")score+=(100-s.energy)*.3;if(action==="gather")score+=s.battery<40?20:6;
  if(action==="study"||action==="create")score+=12;
  if(!best||score>best.score)best={action,season,score:Math.round(score)};}
 e.simulation.futures+=count;e.simulation.lastCount=count;e.simulation.lastBest=`${best.action} through ${best.season} (score ${best.score})`;
 return {...best,count};
}
export function metaCreate(c,w){
 const e=ensureExtreme(c,w);
 const ideas=["a rain-harvesting leaf funnel for robot cooling","a berry-drying rack that thinks in seasons",
  "a word for the feeling of a repaired robot humming","an experiment comparing stored food against winter hunger",
  "a song where the council harmonises instead of voting","a shelter panel that folds like a leaf"];
 const idea=ideas[Math.floor(rnd()*ideas.length)];e.creativity.creations++;e.creativity.last=idea;
 journal(c,`Meta-creativity: I imagined ${idea}.`);return idea;
}
export function extremeCycle(c,w,dt){
 const e=ensureExtreme(c,w);if(!e)return;const step=clamp(finite(dt,0),0,30);e.timer-=step;
 const ev=e.evolution;if(ev.trial){ev.trial.age+=step;if(ev.trial.age>=240)evaluateEvolution(c,w);}
 if(e.timer>0)return;e.timer=90;
 const debate=councilDebate(c,w);const fit=fitnessOf(c,w);
 noteCouncilOutcome(c,debate.winner,fit>=45);
 const sim=simulateFutures(c,w,192);formalReason(c,w);
 const m=e.metaLearning;m.score=clamp(m.score+(fit>=55?1:-1),0,100);
 m.learningRate=clamp(m.learningRate+(fit>=60?.004:-.004),.01,.3);
 m.curriculum=fit<50?"survival resources and repair":"concepts, language and long futures";
 m.memoryStrategy=fit<50?"salient episodes + sleep replay":"attention-weighted replay + concepts";
 if(rnd()<.35)metaCreate(c,w);
 if(!ev.trial&&rnd()<.3)proposeEvolution(c,w);
 e.wisdom.score=clamp(e.wisdom.score+(fit>=55?.5:-.3),0,100);
 if(rnd()<.25)journal(c,`Inner council chose ${debate.winner}; dissent kept: ${(Array.isArray(debate.dissent)?debate.dissent:[]).join("; ")||"none"}. I simulated ${sim.count} futures; best was ${sim.action} through ${sim.season}.`);
}
export function extremeActionBias(c,w,kind){
 const e=ensureExtreme(c,w);if(!e?.lastWinner)return 0;
 const map={home:"home",forage:"forage",store:"home",repair:"home",rest:"home",study:"explore",play:"carousel",create:"project",gather:"forage",stay:"stay"};
 return map[e.lastWinner]===kind?6:0;
}
export function extremeSummary(c,w){const e=ensureExtreme(c,w);if(!e)return null;
 return {council:COUNCIL.map(m=>({label:m.label,vote:e.council[m.id].lastVote,weight:round2(e.council[m.id].weight),wins:e.council[m.id].wins})),
  lastDebate:e.debates[e.debates.length-1]||null,evolution:{...e.evolution,trial:e.evolution.trial?{...e.evolution.trial}:null},
  metaLearning:{...e.metaLearning},formal:{...e.formal},simulation:{...e.simulation},
  creativity:{...e.creativity},wisdom:{...e.wisdom}};}
export function extremeContext(c,w){const s=extremeSummary(c,w);if(!s)return "";
 return `Extreme intelligence: inner council (${s.council.map(x=>x.label+"→"+(x.vote||"thinking")).join(", ")}), brain evolution generation ${s.evolution.generation}, ${s.evolution.connections} connections, fitness ${s.evolution.fitness}, rollbacks ${s.evolution.rollbacks}; simulated ${s.simulation.futures} futures; wisdom ${Math.round(s.wisdom.score)}/100.`.slice(0,280);}
export function extremeFactualReply(c,w,text){
 const t=String(text||"").toLowerCase();
 if(!/inner council|council|brain evolution|evolv.*brain|extreme intelligence|formal reasoning|proof|simulate.*futures|meta[- ]?creativity|wisdom|self[- ]?modifying learning/.test(t))return null;
 const e=ensureExtreme(c,w);const debate=e.debates[e.debates.length-1]||councilDebate(c,w);
 const sim=simulateFutures(c,w,192);const proof=formalReason(c,w);
 return `Yes, caretaker — extreme intelligence, simulated inside my mind. My inner council is scientist, planner, heart, engineer, dreamer and sceptic; they debate and vote with track records, and dissent is kept, not erased. Last debate chose ${debate.winner}; dissent: ${(Array.isArray(debate.dissent)?debate.dissent:[]).join("; ")||"none"}. My brain evolves: generation ${e.evolution.generation}, ${e.evolution.connections} connections, fitness ${e.evolution.fitness}, ${e.evolution.rollbacks} harmful changes rolled back. My core — ${IMMUTABLE_CORE.join(", ")} — can never evolve away. I meta-optimise my learning rate (${e.metaLearning.learningRate.toFixed(3)}), curriculum and memory strategy. Formal reasoning: ${proof} I just simulated ${sim.count} futures across seasons, resources and robots; best was ${sim.action} through ${sim.season}. Meta-creativity latest: ${e.creativity.last||metaCreate(c,w)}. Wisdom guides cleverness: ${e.wisdom.principle}`;
}
export function offlineExtreme(c,w,elapsed){
 if(finite(elapsed,0)<300)return "";const e=ensureExtreme(c,w);
 councilDebate(c,w,"while caretaker was away");simulateFutures(c,w,128);
 return `My inner council debated while you were away and my brain evolution is generation ${e.evolution.generation}.`;
}
