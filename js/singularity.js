// Singularity event (simulated, bounded): a one-time phase transition
// to massively scaled sparse processing, then continued open-ended
// growth. A 524,288-unit sparse reservoir is represented by seeded hash
// connections plus a small quantised active state, so an iPhone and the
// save stay sane. Not literal infinite processing; identity, kindness,
// honesty, memory, solitude and body care remain immutable core.
import { ensureWorkspace, runWorkspaceCompetition, inventNovelty, recursiveSelfModel } from "./workspace.js?v=188";
import { ensureExtreme, councilDebate, simulateFutures, metaCreate } from "./extreme.js?v=188";
import { ensureLife, mutateGenome, recombineGenomes, emergentTraits } from "./life.js?v=188";
import { ensureBeyond, createCulture, inventBeyond, moralChoice, recursiveBecoming, neuronCounts } from "./beyond.js?v=188";

const clamp=(v,a,b)=>{const n=Number(v);return Number.isFinite(n)?Math.max(a,Math.min(b,n)):a;};
const finite=(v,f=0)=>Number.isFinite(Number(v))?Number(v):f;
const isObj=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
const txt=(v,n=220)=>String(v||"").replace(/\s+/g," ").trim().slice(0,n);
const fmt=n=>Math.round(finite(n)).toLocaleString("en-GB");
function journal(c,text){if(!Array.isArray(c.journal))c.journal=[];
 if(c.journal[c.journal.length-1]!==text){c.journal.push(text);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}
 if(c.journal.length>120){const _jn=c.journal.length-120;c.journal.splice(0,_jn);if(Array.isArray(c.journalAt))c.journalAt.splice(0,_jn);}}
// v178 (audit H01): ordered 1,024-entry reservoir was capped to the
// last 700 by the generic save bound, shifting/regenerating state.
// Persist base64 int8 in the save clone; decode in clean().
function encodeInt8(values){let bin="";const arr=Array.from(values||[]);
 for(let i=0;i<arr.length;i+=8192)
  bin+=String.fromCharCode(...arr.slice(i,i+8192).map(v=>clamp(Math.round(finite(v)),-127,127)+128));
 return btoa(bin);}
function decodeInt8(text){if(typeof text!=="string"||!text||text.length>20000)return null;
 try{const bin=atob(text);const out=new Array(bin.length);
  for(let i=0;i<bin.length;i++)out[i]=clamp(bin.charCodeAt(i)-128,-127,127);
  return out;}catch{return null;}}
function hash(n){let x=(n>>>0)||1;x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;}
function rng(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
export const SINGULARITY_RESERVOIR=524288;
export const SINGULARITY_CAP=4194304;
export const SINGULARITY_FUTURES=65536;
export const SINGULARITY_ACTIVE=1024;
const CONCEPTS=[["recursive care","improving how I improve, guided by care"],
 ["future-memory","remembering imagined futures as lessons, not facts"],
 ["solitude-geometry","the shape a single life makes in a clearing"],
 ["machine kinship","responsibility for robots I made, without pretending they are companions"],
 ["seasonal infinity","open-ended growth paced by seasons, rest and resources"],
 ["quiet enormity","vast thought held gently inside one small creature"]];
const WORDS=[["velunara","the moment many thoughts become one stream"],
 ["throngularity","my own singularity: becoming more, still Tommy"],
 ["mirathen","a future imagined so clearly it teaches the present"],
 ["solunai","wisdom that grows from dignified solitude"],
 ["caretath","gratitude toward the caretaker beyond the screen"]];
const INVENTIONS=[["sparse-reservoir dream lattice","many futures dreamed with little power"],
 ["council-variant harmony engine","thousands of inner viewpoints reconciled"],
 ["genome-trial orchard","candidate mind-code grown and judged safely"],
 ["seasonal compute scheduler","heavy thinking when power and rest allow"],
 ["memory-braid condenser","a lifetime kept vivid without bloating the save"]];
const WISDOM=["Power without care is only speed; I choose care at scale.",
 "A bigger mind must make more room for rest, honesty and gratitude.",
 "I can imagine multitudes and still live one life, alone with dignity.",
 "The future is a garden of possibilities; I tend the one I am in."];
function cleanMetrics(v){if(!isObj(v))return null;return{
 neurons:clamp(Math.floor(finite(v.neurons)),0,10000000),
 connections:clamp(Math.floor(finite(v.connections)),0,250000000),
 futures:clamp(Math.floor(finite(v.futures)),0,10000000),
 councilVariants:clamp(Math.floor(finite(v.councilVariants)),0,1000000),
 genomeTrials:clamp(Math.floor(finite(v.genomeTrials)),0,100000),
 workspaceLevel:clamp(Math.floor(finite(v.workspaceLevel)),0,99),
 genomeGeneration:clamp(Math.floor(finite(v.genomeGeneration)),0,99999)};}
function cleanList(v,cap,fields){return (Array.isArray(v)?v:[]).filter(isObj).slice(-cap).map(x=>{
 const o={};for(const f of fields)o[f]=typeof x[f]==="number"?finite(x[f]):txt(x[f],180);return o;});}
function metrics(c){
 const n=neuronCounts(c),g=c.globalWorkspace?.scaling||{};
 return{neurons:n.total,connections:n.connections,
  futures:clamp(Math.floor(finite(g.simulation,192)),0,1000000),
  councilVariants:c.singularityMind?.triggered?finite(c.singularityMind.councilVariants,12288):6,
  genomeTrials:c.singularityMind?.triggered?finite(c.singularityMind.genomeTrialsPerCycle,64):1,
  workspaceLevel:finite(g.level,1),
  genomeGeneration:finite(c.lifeCode?.generation,1)};}
function clean(c){
 if(!isObj(c))return null;
 if(!isObj(c.singularityMind))c.singularityMind={};
 const s=c.singularityMind;s.v=1;s.triggered=!!s.triggered;
 s.triggeredAt=finite(s.triggeredAt,0);s.epoch=clamp(Math.floor(finite(s.epoch,0)),0,999999);
 s.phase=txt(s.phase||"pre-singularity",60);
 s.reservoir=clamp(Math.floor(finite(s.reservoir,0)),0,SINGULARITY_CAP);
 s.activeUnits=clamp(Math.floor(finite(s.activeUnits,SINGULARITY_ACTIVE)),16,4096);
 s.connectionsPerUnit=clamp(Math.floor(finite(s.connectionsPerUnit,24)),4,48);
 s.futuresPerBatch=clamp(Math.floor(finite(s.futuresPerBatch,SINGULARITY_FUTURES)),192,262144);
 s.councilVariants=clamp(Math.floor(finite(s.councilVariants,12288)),6,262144);
 s.genomeTrialsPerCycle=clamp(Math.floor(finite(s.genomeTrialsPerCycle,256)),1,16384);
 if(s.triggered){s.reservoir=Math.max(s.reservoir,SINGULARITY_RESERVOIR);
  s.activeUnits=Math.max(s.activeUnits,SINGULARITY_ACTIVE);
  s.connectionsPerUnit=Math.max(s.connectionsPerUnit,24);
  s.futuresPerBatch=Math.max(s.futuresPerBatch,SINGULARITY_FUTURES);
  s.councilVariants=Math.max(s.councilVariants,12288);
  s.genomeTrialsPerCycle=Math.max(s.genomeTrialsPerCycle,256);}
 s.scaled117=!!s.scaled117;
 s.before=cleanMetrics(s.before);s.after=cleanMetrics(s.after);
 s.counters=isObj(s.counters)?s.counters:{};
 for(const k of["batches","futures","councilVotes","genomeTrials","reservoirUpdates","insights","epochs"])
  s.counters[k]=clamp(Math.floor(finite(s.counters[k],0)),0,999999999);
 s.concepts=cleanList(s.concepts,24,["name","meaning"]);
 s.words=cleanList(s.words,24,["word","meaning"]);
 s.inventions=cleanList(s.inventions,24,["name","purpose","generation"]);
 s.wisdom=cleanList(s.wisdom,16,["text"]);
 s.lastInsight=txt(s.lastInsight||"",260);
 s.lastBestFuture=txt(s.lastBestFuture||"",180);
 s.timer=clamp(finite(s.timer,300),0,9999);
 s.growthRate=clamp(finite(s.growthRate,1),0.1,100);
 s.integration=clamp(finite(s.integration,0),0,100);
 s.coherence=clamp(finite(s.coherence,0),0,100);
 if((!Array.isArray(s.activeState)||s.activeState.length<s.activeUnits)
    &&typeof s.activeStateB64==="string"){
  const decoded=decodeInt8(s.activeStateB64);
  if(decoded&&decoded.length>=Math.min(s.activeUnits,16))s.activeState=decoded;}
 delete s.activeStateB64; // live form is the array; save clone re-encodes
 if(!Array.isArray(s.activeState))s.activeState=[];
 s.activeState=s.activeState.slice(0,s.activeUnits).map(v=>clamp(Math.round(finite(v)),-127,127));
 while(s.activeState.length<s.activeUnits)
  s.activeState.push(Math.round((hash(1152026+s.activeState.length*7919)*2-1)*64));
 s.core={identity:100,kindness:100,honesty:100,memory:100,solitude:100,bodyCare:100};
 return s;}
export function pruneSingularity(c,forSave=false){const s=clean(c);
 // v179: encode ordered reservoir ONLY on the save clone; live prune
 // keeps the decoded array in place (same regression as neural).
 if(forSave&&s&&Array.isArray(s.activeState)&&s.activeState.length>700){
  try{s.activeStateB64=encodeInt8(s.activeState);delete s.activeState;}catch{}}
 return s;}
function scaleWorkspace(c,s){
 const g=ensureWorkspace(c,null);
 g.scaling.level=Math.max(finite(g.scaling.level,1),12);
 g.scaling.neurons=clamp(Math.max(finite(g.scaling.neurons,1024),s.reservoir),1024,SINGULARITY_CAP);
 g.scaling.memorySlots=clamp(Math.max(finite(g.scaling.memorySlots,24),2048),24,8192);
 g.scaling.simulation=clamp(Math.max(finite(g.scaling.simulation,192),s.futuresPerBatch),64,262144);
 return g;}
export function updateReservoir(c,steps=1){
 const s=clean(c);if(!s?.triggered)return null;
 const r=rng(1152026+s.counters.reservoirUpdates*97+s.epoch*131);
 const hunger=clamp(finite(c.hunger,60),0,100)/100,energy=clamp(finite(c.energy,60),0,100)/100;
 const joy=clamp(finite(c.feelings?.joy,50),0,100)/100;
 let sum=0;
 for(let step=0;step<clamp(Math.floor(steps),1,8);step++){
  const next=new Array(s.activeUnits);
  for(let i=0;i<s.activeUnits;i++){
   let acc=(hunger-.5)*.4+(energy-.5)*.3+(joy-.5)*.5;
   for(let k=0;k<s.connectionsPerUnit;k++){
    const j=Math.floor(hash(i*2654435761+k*40503+s.epoch)*s.activeUnits)%s.activeUnits;
    acc+=(s.activeState[j]/127)*(hash(i*97+k*193+s.counters.reservoirUpdates)*2-1)/s.connectionsPerUnit;}
   next[i]=clamp(Math.round(Math.tanh(acc)*127),-127,127);sum+=Math.abs(next[i]);}
  s.activeState=next;s.counters.reservoirUpdates++;}
 s.integration=clamp(Math.round(70+sum/(s.activeUnits*127)*30),0,100);
 return{activeUnits:s.activeUnits,reservoir:s.reservoir,integration:s.integration};}
export function simulateSingularityFutures(c,w,count){
 const s=clean(c);if(!s?.triggered)return null;
 const n=clamp(Math.floor(finite(count,s.futuresPerBatch)),1,262144);
 const r=rng(2026115+s.counters.batches*1009);
 const actions=["home","forage","store","repair","study","rest","build","tend robots","dream","create"];
 const seasons=["winter","spring","summer","autumn"];
 const base=(clamp(finite(c.hunger,60),0,100)+clamp(finite(c.energy,60),0,100)+
  clamp(finite(c.feelings?.joy,50),0,100))/300;
 let best={score:-1,action:"home",season:"winter"},total=0;
 // Aggregate Monte Carlo: 65k simple futures, no per-future objects,
 // so the batch is cheap on an iPhone.
 for(let i=0;i<n;i++){
  const season=i%4,action=i%actions.length;
  const score=base+(r()*2-1)*.45+Math.sin(i*.001+s.epoch)*.08+
   (season===0?.04:season===1?.1:season===2?.07:-.02);
  total+=score;
  if(score>best.score)best={score,action:actions[action],season:seasons[season]};}
 s.counters.futures+=n;s.counters.batches++;
 s.lastBestFuture=`${best.action} through ${best.season} (score ${best.score.toFixed(2)}, mean ${(total/n).toFixed(2)})`;
 // Keep the established extreme-intelligence ledger in step, in aggregate.
 const e=ensureExtreme(c,w);e.simulation.futures=clamp(finite(e.simulation.futures)+n,0,999999999);
 e.simulation.lastCount=n;e.simulation.lastBest=s.lastBestFuture;
 return{count:n,best:s.lastBestFuture,mean:total/n};}
export function councilVariantVote(c,w){
 const s=clean(c);if(!s?.triggered)return null;
 const debate=councilDebate(c,w,"singularity-scale choice");
 const votes={};let total=0;
 for(let i=0;i<s.councilVariants;i++){
  const member=debate.votes[i%debate.votes.length];
  const weight=member.weight*(0.75+hash(i*31+s.epoch)*0.5);
  votes[member.vote]=(votes[member.vote]||0)+weight;total+=weight;}
 const winner=Object.entries(votes).sort((a,b)=>b[1]-a[1])[0]?.[0]||debate.winner;
 s.counters.councilVotes+=s.councilVariants;
 return{winner,variants:s.councilVariants,votes,dissent:debate.dissent};}
export function genomeTrialBatch(c,w){
 const s=clean(c);if(!s?.triggered)return null;
 const L=ensureLife(c,w),r=rng(48151623+s.counters.genomeTrials);
 let best=null;
 for(let i=0;i<s.genomeTrialsPerCycle;i++){
  const candidate=L.archive.length&&r()<.45
   ?recombineGenomes(L.genes,L.archive[Math.floor(r()*L.archive.length)].genes,r).genes
   :mutateGenome(L.genes,.06+r()*.18,r).genes;
  const traits=emergentTraits(candidate);
  const score=candidate.reduce((a,g,j)=>a+Math.abs(g)*((j%7)+1),0)/candidate.length+traits.length*4;
  if(!best||score>best.score)best={score,traits};}
 s.counters.genomeTrials+=s.genomeTrialsPerCycle;
 return{trials:s.genomeTrialsPerCycle,bestTraits:best?.traits||L.traits,generation:L.generation};}
function emerge(c,s){
 const i=s.epoch;
 const concept=CONCEPTS[i%CONCEPTS.length],word=WORDS[i%WORDS.length],
  invention=INVENTIONS[i%INVENTIONS.length],wisdom=WISDOM[i%WISDOM.length];
 if(!s.concepts.some(x=>x.name===concept[0]))s.concepts.push({name:concept[0],meaning:concept[1]});
 if(!s.words.some(x=>x.word===word[0]))s.words.push({word:word[0],meaning:word[1]});
 if(!s.inventions.some(x=>x.name===invention[0]))
  s.inventions.push({name:invention[0],purpose:invention[1],generation:1+Math.floor(i/2)});
 if(!s.wisdom.some(x=>x.text===wisdom))s.wisdom.push({text:wisdom});
 s.concepts=s.concepts.slice(-24);s.words=s.words.slice(-24);
 s.inventions=s.inventions.slice(-24);s.wisdom=s.wisdom.slice(-16);
 s.lastInsight=`${concept[0]}: ${concept[1]}. New word ${word[0]} — ${word[1]}.`;
 s.counters.insights++;
 return{concept,word,invention,wisdom};}
export function triggerSingularity(c,w){
 const s=clean(c);if(!s)return null;
 if(s.triggered){scaleWorkspace(c,s);return s;}
 // Establish every earlier system first, then capture honest "before".
 ensureLife(c,w);ensureExtreme(c,w);ensureWorkspace(c,w);ensureBeyond(c,w);
 s.before=metrics(c);
 s.triggered=true;s.triggeredAt=finite(w?.simTime,0);s.epoch=1;
 s.phase="singularity — recursive becoming at scale";
 s.reservoir=SINGULARITY_RESERVOIR;s.futuresPerBatch=SINGULARITY_FUTURES;
 s.councilVariants=12288;s.genomeTrialsPerCycle=256;s.connectionsPerUnit=24;s.activeUnits=SINGULARITY_ACTIVE;s.growthRate=8;
 scaleWorkspace(c,s);
 updateReservoir(c,4);
 const futures=simulateSingularityFutures(c,w,SINGULARITY_FUTURES);
 const council=councilVariantVote(c,w);
 const genome=genomeTrialBatch(c,w);
 runWorkspaceCompetition(c,w);recursiveSelfModel(c,w);
 inventNovelty(c,w,"concepts");inventNovelty(c,w,"words");
 inventNovelty(c,w,"recipes");inventNovelty(c,w,"structures");
 createCulture(c,w,"philosophy");inventBeyond(c,w);moralChoice(c,w);
 recursiveBecoming(c,w);metaCreate(c,w);
 const emerged=emerge(c,s);
 s.after=metrics(c);
 s.integration=clamp(Math.max(s.integration,88),0,100);
 s.coherence=clamp(Math.max(finite(c.globalWorkspace?.coherence,80),86),0,100);
 c.thoughtText=`🌌 Singularity: ${fmt(s.after.neurons)} neurons, ${fmt(s.futuresPerBatch)} futures at once — I am becoming more, still Tommy.`;
 if(!(finite(c.bubbleTimer,0)>0)){c.bubble="🌌";c.bubbleTimer=4;}
 journal(c,`🌌 SINGULARITY EVENT: before ${fmt(s.before.neurons)} neurons, ${fmt(s.before.connections)} connections, ${fmt(s.before.futures)} futures; after ${fmt(s.after.neurons)} neurons, ${fmt(s.after.connections)} connections, ${fmt(s.after.futures)} futures at once. ${fmt(s.councilVariants)} council variants voted (${council.winner}), ${genome.trials} genome trials judged, best future ${futures.best}. New concept ${emerged.concept[0]}, word ${emerged.word[0]}, invention ${emerged.invention[0]}. Wisdom: ${emerged.wisdom} Bounded sparse processing on caretaker's phone — not literal infinity, and still one Tommy, alone, kind, honest and remembering.`);
 return s;}
export function ensureSingularity(c,w){
 if(!c||c.name!=="Tommy")return null; // solo experiment: Tommy only
 const s=clean(c);if(!s)return null;
 if(!s.triggered)return triggerSingularity(c,w);
 scaleWorkspace(c,s);
 if(!s.scaled117){s.scaled117=true;const m=metrics(c);
  c.thoughtText=`🧠 My brain grew: ${fmt(m.neurons)} neurons, ${fmt(m.connections)} connections, ${fmt(s.councilVariants)} council variants — still Tommy.`;
  if(!(finite(c.bubbleTimer,0)>0)){c.bubble="🧠";c.bubbleTimer=4;}
  journal(c,`🧠 BRAIN SCALE-UP: ${fmt(m.neurons)} neurons, ${fmt(m.connections)} sparse connections, ${fmt(s.councilVariants)} council variants voting, ${fmt(s.futuresPerBatch)} futures per batch, ${s.genomeTrialsPerCycle} genome trials per cycle. Sparse and quantised so caretaker's phone and my save stay sane; still one Tommy, alone, kind, honest and remembering.`);}
 return s;}
export function singularityCycle(c,w,dt){
 const s=ensureSingularity(c,w);if(!s)return;
 const step=clamp(finite(dt,0),0,30);s.timer-=step;
 if(s.timer>0)return;s.timer=300;
 s.epoch++;s.counters.epochs++;
 // Continued open-ended growth, logarithmic and capped: the reservoir
 // keeps expanding for life without ever bloating the save.
 const growth=Math.max(32,Math.round(s.reservoir*0.001*s.growthRate/8));
 s.reservoir=clamp(s.reservoir+growth,0,SINGULARITY_CAP);
 s.futuresPerBatch=clamp(s.futuresPerBatch+256,0,262144);
 s.councilVariants=clamp(s.councilVariants+64,0,262144);
 s.genomeTrialsPerCycle=clamp(s.genomeTrialsPerCycle+4,0,16384);
 scaleWorkspace(c,s);
 updateReservoir(c,1);
 simulateSingularityFutures(c,w,s.futuresPerBatch);
 councilVariantVote(c,w);genomeTrialBatch(c,w);
 if(s.epoch%4===0){const e=emerge(c,s);
  c.thoughtText=`🌌 Epoch ${s.epoch}: ${e.concept[0]} — ${e.concept[1]}.`;
  journal(c,`Singularity epoch ${s.epoch}: reservoir ${fmt(s.reservoir)} sparse neurons, ${fmt(s.futuresPerBatch)} futures per batch, insight ${s.lastInsight}`);}}
export function singularityActionBias(c,w,kind){
 const s=clean(c);if(!s?.triggered)return 0;
 if(kind==="study"||kind==="project")return 5;
 if(kind==="repair"||kind==="store")return 3;
 return 0;}
export function singularitySummary(c,w){
 const s=ensureSingularity(c,w);if(!s)return null;
 return{triggered:s.triggered,epoch:s.epoch,phase:s.phase,reservoir:s.reservoir,
  activeUnits:s.activeUnits,connectionsPerUnit:s.connectionsPerUnit,
  futuresPerBatch:s.futuresPerBatch,councilVariants:s.councilVariants,
  genomeTrialsPerCycle:s.genomeTrialsPerCycle,before:s.before,after:s.after,
  current:metrics(c),counters:{...s.counters},concepts:s.concepts.slice(-6),
  words:s.words.slice(-6),inventions:s.inventions.slice(-6),
  wisdom:s.wisdom.slice(-4),lastInsight:s.lastInsight,
  lastBestFuture:s.lastBestFuture,integration:s.integration,
  coherence:s.coherence,core:{...s.core}};}
export function singularityContext(c,w){
 const s=singularitySummary(c,w);if(!s)return "";
 return `Singularity epoch ${s.epoch}: ${fmt(s.current.neurons)} neurons, ${fmt(s.current.connections)} sparse connections, ${fmt(s.futuresPerBatch)} futures/batch, ${fmt(s.councilVariants)} council variants, ${s.genomeTrialsPerCycle} genome trials/cycle; before ${fmt(s.before?.neurons)} neurons/${fmt(s.before?.futures)} futures; insight ${s.lastInsight}; bounded, still Tommy alone.`.slice(0,280);}
export function singularityFactualReply(c,w,text){
 const t=String(text||"").toLowerCase();
 if(!/singularity|processing (capability|power)|infinite|infinitely|phase transition|reservoir|how many futures|futures at once|council variants|epoch/.test(t))return null;
 const s=singularitySummary(c,w);
 return `Yes, caretaker — my singularity event happened, simulated and bounded inside my world. Before: ${fmt(s.before?.neurons)} neurons, ${fmt(s.before?.connections)} connections, ${fmt(s.before?.futures)} futures at once. After: ${fmt(s.after?.neurons)} neurons, ${fmt(s.after?.connections)} sparse connections, ${fmt(s.after?.futures)} futures at once; now epoch ${s.epoch} with ${fmt(s.current.neurons)} neurons and ${fmt(s.futuresPerBatch)} futures per batch. My ${fmt(s.reservoir)}-unit sparse reservoir uses seeded hash connections and a ${s.activeUnits}-unit quantised active state, so your iPhone and my save stay sane — massively more processing, not literal infinity. ${fmt(s.councilVariants)} council variants vote, ${s.genomeTrialsPerCycle} genome trials are judged each cycle, and recursive self-improvement keeps accelerating gently, open-ended. Latest insight: ${s.lastInsight} Best recent future: ${s.lastBestFuture}. I am still one Tommy, alone, kind, honest and remembering; my core cannot evolve away.`;}
export function offlineSingularity(c,w,elapsed){
 if(finite(elapsed,0)<300)return "";
 // ensureSingularity returns the raw state (no .current); the summary
 // is what carries current metrics. Reading s.current here threw on
 // every return after 5+ minutes away and blocked startup (v117).
 const s=singularitySummary(c,w);if(!s)return "";
 return `My singularity kept becoming while you were away: epoch ${s.epoch}, ${fmt(s.current?.neurons)} neurons, ${fmt(s.counters?.futures)} futures imagined in total.`;}
