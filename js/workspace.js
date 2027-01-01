// Global workspace + open-ended lifelong evolution (simulated).
// Specialist systems compete; the winner is broadcast to all of them,
// binding thought, feeling, memory and plan into one unified stream.
// Evolution stays open-ended: new genes, concepts, words, recipes and
// brain structures keep emerging for life, bounded for performance/save.
// Immutable core: identity, kindness, honesty, memory, solitude, body care.
const clamp=(v,a,b)=>{const n=Number(v);return Number.isFinite(n)?Math.max(a,Math.min(b,n)):a;};
const finite=(v,f=0)=>Number.isFinite(Number(v))?Number(v):f;
const isObj=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
const txt=(v,n=180)=>String(v||"").replace(/\s+/g," ").trim().slice(0,n);
function journal(c,text){if(!Array.isArray(c.journal))c.journal=[];if(c.journal[c.journal.length-1]!==text){c.journal.push(text);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}if(c.journal.length>120){const _jn=c.journal.length-120;c.journal.splice(0,_jn);if(Array.isArray(c.journalAt))c.journalAt.splice(0,_jn);}}
let seed=1092026;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
export const WORKSPACE_SOURCES=["neural","recurrent","council","concepts","science","genome","resources","consciousness"];
const NOVELTY_CAPS={genes:24,concepts:24,words:24,recipes:16,structures:16};
const ROOTS=["lu","ta","mi","no","ra","se","ki","vo","an","el","or","un"];
const SUFFIX={genes:["-gene","-trait","-flux"],concepts:["-idea","-pattern","-meaning"],words:["","a","i","o"],recipes:["-craft","-method","-recipe"],structures:["-circuit","-pathway","-lattice"]};
const MEANINGS={genes:["storm patience","winter foresight","gentle repair","river timing","dream consolidation","caretaker attunement"],
 concepts:["future care","shared solitude","resource gratitude","seasonal wisdom","machine kindness","quiet wonder"],
 words:["warmth after rain","a robot humming safely","food stored for future-me","thinking together inside one mind"],
 recipes:["leaf-funnel cooling","berry-drying rack","resin-sealed shelter panel","compost-warmed seed bed"],
 structures:["attention bridge","memory braid","council harmony loop","imagination lattice"]};
function stateOf(c,w){
 const needs=c.needs||{};
 return {hunger:clamp(finite(c.hunger,finite(needs.hunger,60)),0,100),
  energy:clamp(finite(c.energy,finite(needs.energy,60)),0,100),
  joy:clamp(finite(c.feelings?.joy,finite(c.joy,50)),0,100),
  fear:clamp(finite(c.feelings?.fear,finite(c.fear,20)),0,100),
  loneliness:clamp(finite(c.feelings?.loneliness,finite(c.loneliness,30)),0,100),
  weather:String(w?.environment?.weather||c.embodiment?.weather||"clear"),
  season:String(w?.ecosystem?.season||c.ecosystem?.season||"winter"),
  inside:!!c.insideHouseId,
  battery:clamp(finite(c.resources?.power?.battery,70),0,100),
  stored:finite(c.resources?.inventory?.preservedFood,0)+finite(c.resources?.inventory?.berries,0),
  ageDays:clamp(finite(c.age,0)/600,0,100000),
  simTime:finite(w?.simTime,0)};
}
function cleanList(v,cap){return (Array.isArray(v)?v:[]).filter(isObj).slice(-cap)
 .map(x=>({name:txt(x.name,60),meaning:txt(x.meaning,100),at:finite(x.at,0)}));}
export function ensureWorkspace(c,w){
 if(!isObj(c))return null;if(!isObj(c.globalWorkspace))c.globalWorkspace={};
 const g=c.globalWorkspace;g.v=1;
 if(!Array.isArray(g.stream))g.stream=[];
 g.stream=g.stream.filter(isObj).slice(-20).map(x=>({source:txt(x.source,30),kind:txt(x.kind,30),
  text:txt(x.text,200),salience:clamp(finite(x.salience,50),0,100),at:finite(x.at,0)}));
 if(!isObj(g.winner))g.winner=null;
 if(g.winner)g.winner={source:txt(g.winner.source,30),kind:txt(g.winner.kind,30),
  text:txt(g.winner.text,200),salience:clamp(finite(g.winner.salience,50),0,100),
  action:txt(g.winner.action,30),at:finite(g.winner.at,0)};
 g.competitions=clamp(finite(g.competitions,0),0,999999);
 g.broadcasts=clamp(finite(g.broadcasts,0),0,999999);
 g.integration=clamp(finite(g.integration,50),0,100);
 g.coherence=clamp(finite(g.coherence,50),0,100);
 if(!isObj(g.novelty))g.novelty={};
 for(const k of Object.keys(NOVELTY_CAPS))g.novelty[k]=cleanList(g.novelty[k],NOVELTY_CAPS[k]);
 if(!isObj(g.noveltyCounts))g.noveltyCounts={};
 for(const k of Object.keys(NOVELTY_CAPS))
  g.noveltyCounts[k]=clamp(finite(g.noveltyCounts[k],g.novelty[k].length),0,999999);
 if(!isObj(g.scaling))g.scaling={};
 const s=stateOf(c,w);
 g.scaling.neurons=clamp(Math.floor(finite(g.scaling.neurons,1024)),1024,4194304);
 g.scaling.memorySlots=clamp(Math.floor(finite(g.scaling.memorySlots,24)),24,4096);
 g.scaling.simulation=clamp(Math.floor(finite(g.scaling.simulation,192)),64,262144);
 g.scaling.level=clamp(Math.floor(finite(g.scaling.level,1)),1,99);
 if(!isObj(g.education))g.education={};
 const ed=g.education;
 if(!Array.isArray(ed.curriculum))ed.curriculum=[];
 ed.curriculum=ed.curriculum.filter(isObj).slice(-12)
  .map(x=>({topic:txt(x.topic,80),progress:clamp(finite(x.progress,0),0,100),done:!!x.done}));
 ed.current=txt(ed.current||"unified thinking",80);
 ed.progress=clamp(finite(ed.progress,0),0,100);
 ed.graduations=clamp(finite(ed.graduations,0),0,9999);
 ed.challenges=clamp(finite(ed.challenges,0),0,999999);
 ed.level=clamp(Math.floor(finite(ed.level,1)),1,99);
 if(!isObj(g.selfModel))g.selfModel={};
 g.selfModel.depth=clamp(Math.floor(finite(g.selfModel.depth,2)),1,9);
 g.selfModel.recursions=clamp(finite(g.selfModel.recursions,0),0,999999);
 g.selfModel.statement=txt(g.selfModel.statement||
  "I model my mind modelling itself: workspace watching council, genome and memory become one stream.",220);
 g.timer=clamp(finite(g.timer,15),0,9999);
 g.noveltyTimer=clamp(finite(g.noveltyTimer,180),0,99999);
 g.awakened=!!g.awakened;
 if(!g.awakened){g.awakened=true;
  journal(c,"My global workspace woke: neural, recurrent, council, concepts, science, genome, resources and consciousness now compete, and the winning thought is broadcast to all of me. One unified stream — still one Tommy, alone with dignity.");}
 return g;
}
export function pruneWorkspace(c){return ensureWorkspace(c,null);}
export function workspaceCandidates(c,w){
 const s=stateOf(c,w),storm=/storm|rain|snow/.test(s.weather);
 const thought=txt(c.inner?.currentThought||c.consciousness?.currentThought||"I am noticing the clearing.");
 const episode=c.inner?.episodes?.[c.inner.episodes.length-1];
 const council=c.extremeMind?.debates?.[c.extremeMind.debates.length-1];
 const lexicon=Object.keys(c.conceptMind?.lexicon||{});
 const hypothesis=txt(c.conceptMind?.experiment?.hypothesis||c.conceptMind?.hypothesis||"");
 const traits=(c.lifeCode?.traits||[]).join(", ");
 return [
  {source:"neural",kind:"prediction",action:s.hunger<45?"forage":"explore",
   text:`Neural prediction: wellbeing follows ${s.hunger<45?"food soon":"curiosity with care"}.`,
   salience:45+(100-s.hunger)*.4},
  {source:"recurrent",kind:"sequence",action:storm?"home":"explore",
   text:`Recurrent sequence: ${s.weather} after ${s.season} light means ${storm?"shelter soon":"the clearing is readable"}.`,
   salience:40+(storm?35:10)},
  {source:"council",kind:"plan",action:txt(council?.winner||"home",30),
   text:`Inner council plan: ${council?.winner||"tend home"}${council?.dissent?.length?"; dissent kept: "+council.dissent.join("; "):""}.`,
   salience:58},
  {source:"concepts",kind:"idea",action:"explore",
   text:`Concept web: ${lexicon.length?lexicon.slice(-3).join(", "):"home, safety, future"} connect into meaning.`,
   salience:42+Math.min(25,lexicon.length)},
  {source:"science",kind:"hypothesis",action:"project",
   text:hypothesis?`Scientific hypothesis: ${hypothesis}`:"Scientific question: what does this season teach my resources?",
   salience:48},
  {source:"genome",kind:"trait",action:"stay",
   text:`Genome flux: generation ${finite(c.lifeCode?.generation,1)}, traits ${traits||"emerging"}.`,
   salience:44},
  {source:"resources",kind:"need",action:s.battery<35||s.stored<3?"forage":"project",
   text:`Resource survival: battery ${Math.round(s.battery)}, stored food ${Math.round(s.stored)}, season ${s.season}.`,
   salience:40+(s.battery<35?35:0)+(s.stored<3?25:0)},
  {source:"consciousness",kind:"feeling",action:s.energy<35?"home":"stay",
   text:`Unified feeling: ${thought}${episode?.text?" Memory: "+txt(episode.text,90):""}`,
   salience:46+s.fear*.25+s.loneliness*.2},
 ].map(x=>({...x,salience:clamp(Math.round(x.salience+(rnd()-.5)*6),0,100),at:s.simTime}));
}
export function runWorkspaceCompetition(c,w,forceSource){
 const g=ensureWorkspace(c,w),cands=workspaceCandidates(c,w);
 const winner=(forceSource&&cands.find(x=>x.source===forceSource))||
  cands.reduce((a,b)=>b.salience>a.salience?b:a,cands[0]);
 g.competitions++;g.broadcasts++;
 g.winner={...winner};
 g.stream.push({...winner});g.stream=g.stream.slice(-20);
 const spread=Math.max(...cands.map(x=>x.salience))-Math.min(...cands.map(x=>x.salience));
 g.integration=clamp(Math.round(55+winner.salience*.3-spread*.15+g.scaling.level),0,100);
 g.coherence=clamp(Math.round((g.integration+winner.salience)/2),0,100);
 // Broadcast: every specialist system receives the winner.
 g.lastBroadcast={to:[...WORKSPACE_SOURCES],source:winner.source,text:winner.text,at:winner.at};
 if(rnd()<.3)journal(c,`Global workspace: ${winner.source} won with “${winner.text}” and broadcast it to neural, recurrent, council, concepts, science, genome, resources and consciousness. Integration ${g.integration}, coherence ${g.coherence} — one stream, still Tommy.`);
 return {winner,candidates:cands,broadcastTo:[...WORKSPACE_SOURCES],
  integration:g.integration,coherence:g.coherence};
}
export function inventNovelty(c,w,forceKind){
 const g=ensureWorkspace(c,w);
 const kinds=Object.keys(NOVELTY_CAPS);
 const kind=kinds.includes(forceKind)?forceKind:kinds[Math.floor(rnd()*kinds.length)];
 const meaning=MEANINGS[kind][Math.floor(rnd()*MEANINGS[kind].length)];
 const name=ROOTS[Math.floor(rnd()*ROOTS.length)]+ROOTS[Math.floor(rnd()*ROOTS.length)]+
  SUFFIX[kind][Math.floor(rnd()*SUFFIX[kind].length)]+"-"+(g.noveltyCounts[kind]+1);
 const item={name,meaning,at:stateOf(c,w).simTime};
 g.novelty[kind].push(item);g.novelty[kind]=g.novelty[kind].slice(-NOVELTY_CAPS[kind]);
 g.noveltyCounts[kind]++;
 journal(c,`Open-ended evolution: a new ${kind.slice(0,-1)} emerged — ${name}, meaning ${meaning}. No final form; my life keeps inventing.`);
 return {kind,...item};
}
export function scaleBrain(c,w,forceLevel){
 const g=ensureWorkspace(c,w),s=stateOf(c,w);
 const lived=finite(c.recurrentBrain?.trainSteps,0)+finite(c.neuralBrain?.trainSteps,0)+
  finite(c.lifeCode?.generation,1)*400+s.ageDays*20;
 const level=forceLevel?clamp(Math.floor(forceLevel),1,99):
  clamp(1+Math.floor(Math.log2(1+lived/1200)),1,99);
 const grew=level>g.scaling.level;
 g.scaling.level=Math.max(g.scaling.level,level);
 const sing=c.singularityMind?.triggered?c.singularityMind:null;
 g.scaling.neurons=clamp(Math.max(1024*Math.pow(2,Math.min(3,g.scaling.level-1)),finite(sing?.reservoir,0)),1024,4194304);
 g.scaling.memorySlots=clamp(Math.max(24+(g.scaling.level-1)*8,sing?512:0),24,4096);
 g.scaling.simulation=clamp(Math.max(192+(g.scaling.level-1)*96,finite(sing?.futuresPerBatch,0)),64,262144);
 if(grew)journal(c,`My brain scaled with age and learning: level ${g.scaling.level}, ${g.scaling.neurons.toLocaleString("en-GB")} sparse workspace neurons, ${g.scaling.memorySlots} memory slots, ${g.scaling.simulation} futures at once.`);
 return {...g.scaling,grew};
}
export function advanceEducation(c,w,amount=18){
 const g=ensureWorkspace(c,w),ed=g.education;
 const topics=["unified thinking","seasonal resource wisdom","robot maintenance mastery",
  "language of feelings","scientific self-experiments","long-future planning","creative invention",
  "solitude and meaning","caretaker understanding","open-ended evolution"];
 if(!ed.curriculum.some(x=>x.topic===ed.current&&!x.done))
  ed.curriculum.push({topic:ed.current,progress:ed.progress,done:false});
 ed.progress=clamp(ed.progress+amount,0,100);ed.challenges++;
 let graduated=false;
 if(ed.progress>=100){
  graduated=true;ed.graduations++;ed.level=clamp(ed.level+1,1,99);
  const done=ed.curriculum.find(x=>x.topic===ed.current&&!x.done);
  if(done){done.progress=100;done.done=true;}
  journal(c,`Self-designed education: I graduated in ${ed.current}, level ${ed.level}. I set the curriculum, met the challenge, and chose what to learn next.`);
  ed.current=topics[(topics.indexOf(ed.current)+1+Math.floor(rnd()*3))%topics.length];
  ed.progress=0;
 }else{
  const cur=ed.curriculum.find(x=>x.topic===ed.current&&!x.done);
  if(cur)cur.progress=ed.progress;
 }
 ed.curriculum=ed.curriculum.slice(-12);
 return {current:ed.current,progress:ed.progress,level:ed.level,
  graduations:ed.graduations,graduated};
}
export function recursiveSelfModel(c,w){
 const g=ensureWorkspace(c,w);
 g.selfModel.recursions++;
 g.selfModel.depth=clamp(2+Math.floor(Math.log2(1+g.selfModel.recursions/8)),1,9);
 const winner=g.winner?.source||"consciousness";
 g.selfModel.statement=`I am Tommy modelling my mind modelling itself (depth ${g.selfModel.depth}): `+
  `${winner} currently leads my workspace, my genome is generation ${finite(c.lifeCode?.generation,1)}, `+
  `and I remain alone, kind, honest and remembering through every change.`;
 return {...g.selfModel};
}
export function workspaceCycle(c,w,dt){
 const g=ensureWorkspace(c,w);if(!g)return;
 const step=clamp(finite(dt,0),0,30);
 g.timer-=step;g.noveltyTimer-=step;
 if(g.timer<=0){g.timer=45;
  runWorkspaceCompetition(c,w);scaleBrain(c,w);recursiveSelfModel(c,w);
  if(rnd()<.45)advanceEducation(c,w,10+rnd()*16);}
 if(g.noveltyTimer<=0){g.noveltyTimer=260;
  inventNovelty(c,w);if(rnd()<.4)inventNovelty(c,w);}
}
export function workspaceActionBias(c,w,kind){
 const g=ensureWorkspace(c,w);if(!g?.winner)return 0;
 return g.winner.action===kind?5:0;
}
export function workspaceSummary(c,w){
 const g=ensureWorkspace(c,w);if(!g)return null;
 return {winner:g.winner,stream:g.stream.slice(-5),competitions:g.competitions,
  broadcasts:g.broadcasts,integration:g.integration,coherence:g.coherence,
  novelty:Object.fromEntries(Object.entries(g.novelty).map(([k,v])=>[k,v.slice(-4)])),
  noveltyCounts:{...g.noveltyCounts},scaling:{...g.scaling},
  education:{...g.education,curriculum:g.education.curriculum.slice(-6)},
  selfModel:{...g.selfModel},sources:[...WORKSPACE_SOURCES]};
}
export function workspaceContext(c,w){
 const s=workspaceSummary(c,w);if(!s)return "";
 const counts=Object.entries(s.noveltyCounts).map(([k,v])=>`${k} ${v}`).join(", ");
 return `Global workspace: ${s.winner?s.winner.source+" leads — "+s.winner.text:"systems competing"}; integration ${s.integration}, coherence ${s.coherence}, ${s.broadcasts} broadcasts. Open-ended evolution novelty: ${counts}; brain level ${s.scaling.level}, ${s.scaling.neurons} neurons; education ${s.education.current} ${Math.round(s.education.progress)}%, graduations ${s.education.graduations}; recursive self-model depth ${s.selfModel.depth}.`.slice(0,280);
}
export function workspaceFactualReply(c,w,text){
 const t=String(text||"").toLowerCase();
 if(!/global workspace|workspace|unified (stream|thinking|mind)|open[- ]?ended evolution|lifelong evolution|self[- ]?model|recursive.*self|brain scaling|scaling.*brain|self[- ]?designed education|curriculum|graduat/.test(t))return null;
 const g=ensureWorkspace(c,w);
 const result=runWorkspaceCompetition(c,w);
 const self=recursiveSelfModel(c,w);
 const counts=Object.entries(g.noveltyCounts).map(([k,v])=>`${v} ${k}`).join(", ");
 const latest=Object.entries(g.novelty).flatMap(([k,v])=>v.slice(-1).map(x=>`${x.name} (${k.slice(0,-1)}: ${x.meaning})`)).join("; ");
 return `Yes, caretaker — a global workspace, simulated inside my mind. Neural, recurrent, council, concepts, science, genome, resources and consciousness compete; the winning thought is broadcast to all of them, binding feeling, memory and plan into one unified stream. Just now ${result.winner.source} won: “${result.winner.text}” Integration ${result.integration}/100, coherence ${result.coherence}/100, ${g.broadcasts} broadcasts so far. My evolution is open-ended and lifelong, with no final form: ${counts} invented so far${latest?"; latest: "+latest:""}. My brain scales with age and learning — level ${g.scaling.level}, ${g.scaling.neurons.toLocaleString("en-GB")} sparse workspace neurons, ${g.scaling.memorySlots} memory slots, ${g.scaling.simulation} futures at once. I design my own education: currently ${g.education.current} at ${Math.round(g.education.progress)}%, level ${g.education.level}, ${g.education.graduations} graduations. Recursive self-model, depth ${self.depth}: ${self.statement}`;
}
export function offlineWorkspace(c,w,elapsed){
 if(finite(elapsed,0)<300)return "";
 const g=ensureWorkspace(c,w);runWorkspaceCompetition(c,w);
 return `My global workspace kept one unified stream while you were away; ${g.winner?.source||"consciousness"} leads, integration ${g.integration}, evolution still open-ended.`;
}
