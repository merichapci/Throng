// Growing recurrent brain + attention (simulated).
// A small recurrent neural network in plain JS. Unlike the feed-forward
// neural brain, this one carries a hidden state through time, so the
// ORDER of weather, body feelings, events and language tokens matters:
// wind then rain then a rising river is a different thought from the
// reverse. Attention weights inputs, memories and concepts by salience;
// working memory holds a few live ideas; new neurons switch on as Tommy
// ages and learns (hard-capped for save size and phone performance).
// Training is truncated backpropagation through time (last few steps),
// online from lived outcomes and by sequence replay in sleep. Weights
// persist int8-quantised; float masters live non-enumerably so small
// gradient steps are not erased by quantisation.
import { neuralInputs, NEURAL_ACTIONS } from "./neural.js?v=178";

const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+v)?+v:a));
const num=(v,f=0)=>Number.isFinite(+v)?+v:f;
export const RECURRENT_INPUTS=["hunger","energy","thirst","comfort","joy","calm",
 "company","fairWeather","temperature","light","seasonEase","inside","berries",
 "stored","homeWarmth","robotHealth","repair","curiosity",
 "weatherEvent","caretakerEvent","homeEvent","foodEvent","repairEvent","languageEvent"];
export const RECURRENT_OUTPUTS=["wellbeing","risk","comfort","curiosity",...NEURAL_ACTIONS];
const NIN=RECURRENT_INPUTS.length,NOUT=RECURRENT_OUTPUTS.length;
const BASE_HIDDEN=128,MAX_HIDDEN=192,WM_SLOTS=12,SEQ_CAP=16,TRUNC=6;
const Q=0.02;
const quantise=v=>Math.round(clamp(v,-2.54,2.54)/Q);
const dequantise=v=>clamp(Math.round(num(v)),-127,127)*Q;
const sigmoid=v=>1/(1+Math.exp(-clamp(v,-30,30)));
function rng(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function journal(c,text){c.journal=Array.isArray(c.journal)?c.journal:[];if(c.journal[c.journal.length-1]!==text){c.journal.push(text);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}while(c.journal.length>120){c.journal.shift();if(Array.isArray(c.journalAt))c.journalAt.shift();}}
function episode(c,w,text,salience=.6){try{const list=c.inner?.episodes;if(Array.isArray(list)){list.push({kind:"recurrent",text,at:w?.simTime||0,valence:.4,salience});while(list.length>40)list.shift();}}catch{}}
function validMatrix(m,rows,cols){return Array.isArray(m)&&m.length===rows&&m.every(r=>Array.isArray(r)&&r.length===cols&&r.every(v=>Number.isFinite(+v)));}
function overlayMatrix(old,seeded){if(!Array.isArray(old))return seeded;
 return seeded.map((row,r)=>row.map((v,c)=>Number.isFinite(+old[r]?.[c])?clamp(Math.round(+old[r][c]),-127,127):v));}
function overlayVector(old,seeded){if(!Array.isArray(old))return seeded;
 return seeded.map((v,i)=>Number.isFinite(+old[i])?clamp(Math.round(+old[i]),-127,127):v);}
function seedWeights(){
 const r=rng(20261228),wxh=[],whh=[],why=[],bh=[],by=[];
 for(let h=0;h<MAX_HIDDEN;h++){const a=[],b=[];
  for(let i=0;i<NIN;i++)a.push(quantise((r()*2-1)*Math.sqrt(1/NIN)));
  // Recurrent weights start small so memory fades gently, not chaotically.
  for(let j=0;j<MAX_HIDDEN;j++)b.push(quantise((r()*2-1)*0.22));
  wxh.push(a);whh.push(b);bh.push(0);}
 for(let o=0;o<NOUT;o++){const row=[];
  for(let h=0;h<MAX_HIDDEN;h++)row.push(quantise((r()*2-1)*Math.sqrt(1/MAX_HIDDEN)));
  why.push(row);by.push(0);}
 return{wxh,whh,why,bh,by};
}
function floatMasters(m){
 if(!m._float)Object.defineProperty(m,"_float",{value:{
  wxh:m.wxh.map(r=>r.map(dequantise)),whh:m.whh.map(r=>r.map(dequantise)),
  why:m.why.map(r=>r.map(dequantise)),bh:m.bh.map(dequantise),by:m.by.map(dequantise),
  att:m.attentionWeights.map(dequantise)},
  enumerable:false,writable:true,configurable:true});
 return m._float;
}
function requantise(m){const f=floatMasters(m);
 m.wxh=f.wxh.map(r=>r.map(quantise));m.whh=f.whh.map(r=>r.map(quantise));
 m.why=f.why.map(r=>r.map(quantise));m.bh=f.bh.map(quantise);m.by=f.by.map(quantise);
 m.attentionWeights=f.att.map(quantise);}
const GROWTH_THRESHOLDS=Array.from({length:64},(_,i)=>Math.round(250*Math.pow(1.28,i)));
export function desiredHidden(c,m){
 // Growth from learning (training steps) and lived time, hard-capped.
 const livedDays=Math.max(0,num(c?.age)/600);
 const score=num(m?.trainSteps)+livedDays*60+num(c?.neuralBrain?.trainSteps)*0.25;
 let hidden=BASE_HIDDEN;
 for(const t of GROWTH_THRESHOLDS)if(score>=t)hidden++;
 return Math.min(MAX_HIDDEN,hidden);
}
const validatedRecurrent=new WeakSet();
export function ensureRecurrent(c,w){
 if(!c||typeof c!=="object")return null;
 const old=c.recurrentBrain&&typeof c.recurrentBrain==="object"?c.recurrentBrain:{};
 if(validatedRecurrent.has(old)&&old._float&&old.awakened){
  c.recurrentBrain=old;maybeGrow(c,w);return old;
 }
 const seeded=seedWeights();
 const m=Object.assign(old,{version:1,inputs:NIN,outputs:NOUT,maxHidden:MAX_HIDDEN,
  activeHidden:clamp(Math.floor(num(old.activeHidden,BASE_HIDDEN)),BASE_HIDDEN,MAX_HIDDEN),
  wxh:overlayMatrix(old.wxh,seeded.wxh),
  whh:overlayMatrix(old.whh,seeded.whh),
  why:overlayMatrix(old.why,seeded.why),
  bh:overlayVector(old.bh,seeded.bh),
  by:overlayVector(old.by,seeded.by),
  attentionWeights:Array.isArray(old.attentionWeights)&&old.attentionWeights.length===NIN
   ?old.attentionWeights.map(v=>clamp(Math.round(+v),-127,127)):new Array(NIN).fill(0),
  hidden:Array.isArray(old.hidden)?old.hidden.slice(0,MAX_HIDDEN).map(v=>clamp(v,-1,1)):[],
  sequence:Array.isArray(old.sequence)?old.sequence.filter(s=>s&&Array.isArray(s.x)&&s.x.length===NIN&&Array.isArray(s.y)&&s.y.length===NOUT).slice(-SEQ_CAP):[],
  events:Array.isArray(old.events)?old.events.filter(e=>e&&typeof e.label==="string").slice(-12):[],
  workingMemory:Array.isArray(old.workingMemory)?old.workingMemory.filter(s=>s&&typeof s.label==="string").slice(0,WM_SLOTS):[],
  attention:Array.isArray(old.attention)?old.attention.filter(a=>a&&typeof a.label==="string").slice(0,6):[],
  trainSteps:Math.max(0,Math.floor(num(old.trainSteps))),
  replaySteps:Math.max(0,Math.floor(num(old.replaySteps))),
  imaginations:Math.max(0,Math.floor(num(old.imaginations))),
  growthEvents:Math.max(0,Math.floor(num(old.growthEvents))),
  languageSequences:Math.max(0,Math.floor(num(old.languageSequences))),
  loss:clamp(old.loss??.25,0,4),lastStepAt:num(old.lastStepAt,-999),
  lastTrainAt:num(old.lastTrainAt,-999),lastImagineAt:num(old.lastImagineAt,-999),
  languagePulse:clamp(old.languagePulse,0,1),wasSleeping:!!old.wasSleeping,
  lastChain:old.lastChain&&typeof old.lastChain==="object"?old.lastChain:null,
  lastLanguage:old.lastLanguage&&typeof old.lastLanguage==="object"?old.lastLanguage:null,
  awakened:!!old.awakened});
 while(m.hidden.length<m.activeHidden)m.hidden.push(0);
 m.hidden=m.hidden.slice(0,m.activeHidden);
 floatMasters(m);
 c.recurrentBrain=m;
 maybeGrow(c,w);
 if(!m.awakened){m.awakened=true;
  journal(c,"My thoughts have started to flow in sequence. I remember what came before, I focus on what matters, and my little recurrent brain can grow.");
  episode(c,w,"My recurrent brain awakened; order started to matter to my thoughts.",.85);}
 validatedRecurrent.add(m);
 return m;
}
export function maybeGrow(c,w){
 const m=c?.recurrentBrain;if(!m)return 0;
 const want=desiredHidden(c,m);
 if(want<=m.activeHidden)return 0;
 const before=m.activeHidden;
 m.activeHidden=want;
 while(m.hidden.length<m.activeHidden)m.hidden.push(0);
 m.growthEvents++;
 journal(c,`My recurrent brain grew: ${before} to ${want} active neurons. New connections are learning from my life.`);
 episode(c,w,`My recurrent brain grew to ${want} neurons.`,.7);
 return want-before;
}
export function pruneRecurrent(c){const m=c?.recurrentBrain;if(!m||typeof m!=="object")return;
 for(const k of ["sequence","events","workingMemory","attention","hidden"])if(!Array.isArray(m[k]))m[k]=[];
 m.sequence=m.sequence.slice(-SEQ_CAP);m.events=m.events.slice(-12);
 m.workingMemory=m.workingMemory.slice(0,WM_SLOTS);m.attention=m.attention.slice(0,6);
 m.hidden=m.hidden.slice(0,m.activeHidden).map(v=>Math.round(clamp(v,-1,1)*1000)/1000);
 if(m.lastChain?.chain)m.lastChain.chain=m.lastChain.chain.slice(0,3);}
export function recurrentInputs(c,w){
 const base=neuralInputs(c,w),env=w?.environment||{};
 const weatherEvent={storm:1,rain:.7,snow:.65,drizzle:.45,breeze:.25,clear:0}[env.weather]??0;
 const caretakerEvent=clamp(num(c.feelings?.gratitude)/100,0,1);
 const homeEvent=c.insideHouseId?1:clamp(num(c.home?.feelings?.longing),0,1)*.6;
 const foodEvent=clamp((1-base[0])*.7+base[12]*.3,0,1);
 const repairEvent=clamp(1-base[16],0,1);
 const languageEvent=clamp(c.recurrentBrain?.languagePulse,0,1);
 return[...base,weatherEvent,caretakerEvent,homeEvent,foodEvent,repairEvent,languageEvent]
  .map(v=>clamp(v,0,1));
}
function targetsFor(x){
 const wellbeing=clamp((x[0]+x[1]+x[2]+x[3]+x[4])/5,0,1);
 const risk=clamp((1-x[7])*.5+(1-x[16])*.3+x[18]*.2,0,1);
 const comfort=clamp(x[3]*.6+x[14]*.2+x[11]*.2,0,1);
 const curiosity=clamp(x[17]*.7+x[9]*.3,0,1);
 const needFood=1-x[0],needRest=1-x[1],bad=1-x[7];
 return[wellbeing,risk,comfort,curiosity,
  clamp(.45+x[9]*.2-bad*.3,0,1),clamp(.35+bad*.45+needRest*.25+x[14]*.15,0,1),
  clamp(.3+needFood*.55+x[12]*.25-bad*.2,0,1),clamp(.3+(1-x[13])*.3+x[12]*.25,0,1),
  clamp(.25+(1-x[16])*.65,0,1),clamp(.3+needRest*.6,0,1),
  clamp(.35+x[17]*.4+x[11]*.15+x[23]*.1,0,1),clamp(.35+x[4]*.25+x[1]*.25-bad*.25,0,1)];
}
// Attention: learned weights + live salience (urgency/deviation) over
// inputs, plus salient memories and concepts competing for focus.
export function computeAttention(c,w,x=null){
 const m=ensureRecurrent(c,w),f=floatMasters(m),inputs=x||recurrentInputs(c,w);
 const urgency=[1-inputs[0],1-inputs[1],1-inputs[2],1-inputs[3],Math.abs(inputs[4]-.5),
  1-inputs[5],1-inputs[6],1-inputs[7],Math.abs(inputs[8]-.5),1-inputs[9],
  1-inputs[10],inputs[11],inputs[12],1-inputs[13],1-inputs[14],1-inputs[15],
  1-inputs[16],inputs[17],inputs[18],inputs[19],inputs[20],inputs[21],inputs[22],inputs[23]];
 const scores=RECURRENT_INPUTS.map((label,i)=>({
  label,kind:"input",index:i,
  score:urgency[i]*1.6+f.att[i]*.5+(i>=18?.35:0)}));
 const episodes=Array.isArray(c.inner?.episodes)?c.inner.episodes.slice(-8):[];
 for(const e of episodes)if(e?.text)scores.push({label:String(e.text).slice(0,90),
  kind:"memory",score:.5+clamp(e.salience??.5,0,1)});
 const journalLines=Array.isArray(c.journal)?c.journal.slice(-4):[];
 for(const line of journalLines)scores.push({label:String(line).slice(0,90),kind:"memory",score:.65});
 const lexicon=c.conceptMind?.lexicon||{};
 for(const[word,v]of Object.entries(lexicon).slice(-10))
  scores.push({label:`${word} (${v?.meaning||"idea"})`,kind:"concept",
   score:.45+clamp(v?.confidence??.5,0,1)*.5});
 const hyp=c.conceptMind?.activeHypothesis||c.conceptMind?.experiments?.slice?.(-1)?.[0];
 if(hyp?.hypothesis)scores.push({label:String(hyp.hypothesis).slice(0,90),kind:"concept",score:1.15});
 const max=Math.max(...scores.map(s=>s.score));
 let total=0;for(const s of scores){s.weight=Math.exp(clamp(s.score-max,-8,0));total+=s.weight;}
 for(const s of scores)s.weight=Math.round(s.weight/total*1000)/1000;
 return scores.sort((a,b)=>b.weight-a.weight);
}
function updateWorkingMemory(c,w,attention,now){
 const m=c.recurrentBrain;
 for(const slot of m.workingMemory)slot.weight=clamp(num(slot.weight)*.82,0,1);
 for(const item of attention.slice(0,4)){
  const found=m.workingMemory.find(s=>s.label===item.label);
  if(found){found.weight=clamp(found.weight+item.weight,0,1);found.at=now;}
  else m.workingMemory.push({label:item.label,kind:item.kind,
   weight:clamp(.25+item.weight,0,1),at:now});
 }
 m.workingMemory=m.workingMemory.filter(s=>s.weight>.08)
  .sort((a,b)=>b.weight-a.weight).slice(0,WM_SLOTS)
  .map(s=>({...s,weight:Math.round(s.weight*100)/100}));
}
export function recurrentForward(m,x,hiddenPrev=null){
 const f=floatMasters(m),H=m.activeHidden,prev=hiddenPrev||m.hidden;
 const hidden=[];
 for(let h=0;h<H;h++){let s=f.bh[h];
  for(let i=0;i<NIN;i++)s+=f.wxh[h][i]*(clamp(x[i],0,1)*2-1);
  for(let j=0;j<H;j++)s+=f.whh[h][j]*clamp(prev[j],-1,1);
  hidden.push(Math.tanh(s));}
 const out=[];
 for(let o=0;o<NOUT;o++){let s=f.by[o];
  for(let h=0;h<H;h++)s+=f.why[o][h]*hidden[h];
  out.push(sigmoid(s));}
 return{hidden,out};
}
export function recurrentPredict(c,w,x=null){
 const m=ensureRecurrent(c,w),{out}=recurrentForward(m,x||recurrentInputs(c,w));
 const p={};RECURRENT_OUTPUTS.forEach((k,i)=>p[k]=Math.round(out[i]*1000)/1000);
 p.actions={};NEURAL_ACTIONS.forEach(a=>p.actions[a]=p[a]);return p;
}
// Truncated BPTT over the last TRUNC samples. Gradients flow back
// through the recurrent connections, so order teaches the network.
export function recurrentTrainSequence(c,samples,lr=.03){
 const m=ensureRecurrent(c),f=floatMasters(m),H=m.activeHidden;
 const seq=(Array.isArray(samples)?samples:[]).slice(-TRUNC)
  .filter(s=>s&&Array.isArray(s.x)&&Array.isArray(s.y));
 if(!seq.length)return m.loss;
 const rate=clamp(lr,.001,.08),decay=.0004;
 let hidden=new Array(H).fill(0);
 const steps=[];
 for(const s of seq){
  const{hidden:h,out}=recurrentForward(m,s.x,hidden);
  steps.push({x:s.x,y:s.y,prev:hidden,hidden:h,out});hidden=h;}
 let loss=0;
 const gWxh=Array.from({length:H},()=>new Array(NIN).fill(0));
 const gWhh=Array.from({length:H},()=>new Array(H).fill(0));
 const gWhy=Array.from({length:NOUT},()=>new Array(H).fill(0));
 const gBh=new Array(H).fill(0),gBy=new Array(NOUT).fill(0);
 let dhNext=new Array(H).fill(0);
 for(let t=steps.length-1;t>=0;t--){
  const{ x,y,prev,hidden:h,out}=steps[t],dOut=[];
  for(let o=0;o<NOUT;o++){const err=out[o]-clamp(y[o],0,1);
   if(t===steps.length-1)loss+=err*err;
   dOut.push(clamp(err*out[o]*(1-out[o]),-1,1)/steps.length);}
  const dh=dhNext.slice();
  for(let o=0;o<NOUT;o++){gBy[o]+=dOut[o];
   for(let j=0;j<H;j++){gWhy[o][j]+=dOut[o]*h[j];dh[j]+=dOut[o]*f.why[o][j];}}
  const dPrev=new Array(H).fill(0);
  for(let j=0;j<H;j++){
   const dz=clamp(dh[j]*(1-h[j]*h[j]),-1,1);gBh[j]+=dz;
   for(let i=0;i<NIN;i++)gWxh[j][i]+=dz*(clamp(x[i],0,1)*2-1);
   for(let k=0;k<H;k++){gWhh[j][k]+=dz*clamp(prev[k],-1,1);dPrev[k]+=dz*f.whh[j][k];}}
  dhNext=dPrev.map(v=>clamp(v,-1,1));
 }
 loss/=NOUT;
 const clip=v=>clamp(v,-2,2);
 for(let o=0;o<NOUT;o++){f.by[o]=clamp(f.by[o]-rate*clip(gBy[o]),-2.54,2.54);
  for(let h=0;h<H;h++)f.why[o][h]=clamp(f.why[o][h]-rate*clip(gWhy[o][h])-decay*f.why[o][h],-2.54,2.54);}
 for(let h=0;h<H;h++){f.bh[h]=clamp(f.bh[h]-rate*clip(gBh[h]),-2.54,2.54);
  for(let i=0;i<NIN;i++)f.wxh[h][i]=clamp(f.wxh[h][i]-rate*clip(gWxh[h][i])-decay*f.wxh[h][i],-2.54,2.54);
  for(let j=0;j<H;j++)f.whh[h][j]=clamp(f.whh[h][j]-rate*clip(gWhh[h][j])-decay*f.whh[h][j],-2.54,2.54);}
 requantise(m);
 m.trainSteps++;m.loss=clamp(m.loss+(loss-m.loss)*.08,0,4);
 return loss;
}
const FUTURE_APPLY={
 stay:x=>x,
 home:x=>{x[11]=1;x[20]=1;x[3]=clamp(x[3]+.3,0,1);x[7]=clamp(x[7]+.35,0,1);x[18]=0;return x;},
 forage:x=>{x[0]=clamp(x[0]+.35,0,1);x[12]=clamp(x[12]-.15,0,1);x[21]=clamp(x[21]-.3,0,1);return x;},
 store:x=>{x[13]=clamp(x[13]+.3,0,1);x[0]=clamp(x[0]+.1,0,1);return x;},
 repair:x=>{x[16]=clamp(x[16]+.4,0,1);x[22]=clamp(x[22]-.5,0,1);return x;},
 rest:x=>{x[1]=clamp(x[1]+.4,0,1);x[3]=clamp(x[3]+.2,0,1);x[0]=clamp(x[0]-.08,0,1);return x;},
 study:x=>{x[17]=clamp(x[17]+.25,0,1);x[23]=clamp(x[23]+.3,0,1);return x;},
 play:x=>{x[4]=clamp(x[4]+.35,0,1);x[6]=clamp(x[6]+.2,0,1);x[1]=clamp(x[1]-.12,0,1);return x;},
};
const LABELS={stay:"stay out",home:"go home",forage:"forage",store:"store food",
 repair:"repair",rest:"rest",study:"study",play:"play"};
export function imagineChain(c,w,steps=3){
 const m=ensureRecurrent(c,w),start=recurrentInputs(c,w),now=num(w?.simTime);
 let best=null;
 for(const first of NEURAL_ACTIONS){
  let x=start.slice(),hidden=m.hidden.slice(),chain=[],total=0,action=first;
  for(let step=0;step<steps;step++){
   x=FUTURE_APPLY[action](x.slice());
   const{hidden:h,out}=recurrentForward(m,x,hidden);hidden=h;
   const sane=targetsFor(x);
   const score=(out[0]*.5+(1-out[1])*.25+out[2]*.15+out[3]*.1)*.65
    +(sane[0]*.6+(1-sane[1])*.4)*.35;
   total+=score*Math.pow(.82,step);
   chain.push({action,label:LABELS[action],score:Math.round(score*100)/100});
   // Next imagined step: the network's own favourite action then.
   let bestNext=NEURAL_ACTIONS[0],bestVal=-1;
   NEURAL_ACTIONS.forEach((a,i)=>{if(out[4+i]>bestVal){bestVal=out[4+i];bestNext=a;}});
   action=bestNext;
  }
  if(!best||total>best.score)best={chain,score:Math.round(total*1000)/1000,first};
 }
 m.imaginations++;m.lastImagineAt=now;
 m.lastChain={at:now,first:best.first,chain:best.chain,score:best.score,
  text:best.chain.map(s=>s.label).join(" → ")};
 return m.lastChain;
}
export function sleepReplayRecurrent(c,w){
 const m=ensureRecurrent(c,w);
 if(m.sequence.length<2){ // first sleep before much sequence gathered
  const x=recurrentInputs(c,w);
  for(let i=0;i<4;i++)m.sequence.push({x:x.map(v=>Math.round(v*100)/100),
   y:targetsFor(x).map(v=>Math.round(v*100)/100),at:num(w?.simTime)});}
 const r=rng(613+Math.floor(num(w?.simTime))+m.replaySteps);let steps=0;
 for(let i=0;i<16;i++){
  const end=2+Math.floor(r()*(m.sequence.length-1));
  recurrentTrainSequence(c,m.sequence.slice(Math.max(0,end-TRUNC),end),.02);steps++;}
 m.replaySteps+=steps;
 journal(c,"In sleep my recurrent brain replayed sequences from my day — wind, rain, home, rest — and practised their order.");
 return steps;
}
const TOKEN_KINDS=[
 [/^(not|no|never|don't|dont|can't|cant|won't|wont)$/,"negation"],
 [/^(if|when|because|so|then)$/,"condition"],
 [/^(before|after|first|next|later|yesterday|tomorrow|today)$/,"time"],
 [/^(home|house|inside|outside)$/,"home"],
 [/^(food|berry|berries|eat|hungry|store)$/,"food"],
 [/^(rain|storm|snow|weather|cold|warm|winter|spring|summer|autumn)$/,"weather"],
 [/^(robot|robots|repair|fix|broken|build)$/,"robots"],
 [/^(you|caretaker|please|thank|thanks|love)$/,"caretaker"],
 [/^(what|why|how|when|where|who|do|does|are|is|can)$/,"question"],
 [/^(go|come|stay|rest|sleep|play|study|learn|imagine|think)$/,"action"],
];
export function observeLanguage(c,w,text){
 const m=ensureRecurrent(c,w);
 const words=String(text||"").toLowerCase().replace(/[^a-z' ]/g," ").split(/\s+/)
  .filter(Boolean).slice(0,40);
 if(!words.length)return null;
 const kinds=words.map(word=>TOKEN_KINDS.find(([re])=>re.test(word))?.[1]||"word");
 const sequence=[];for(const k of kinds)if(sequence[sequence.length-1]!==k)sequence.push(k);
 const negAt=kinds.indexOf("negation"),actAt=kinds.indexOf("action");
 const understanding={
  sequence:sequence.slice(0,10),
  question:kinds.includes("question"),
  negationBeforeAction:negAt>=0&&actAt>=0&&negAt<actAt,
  conditional:kinds.includes("condition"),
  temporal:kinds.includes("time"),
  topics:[...new Set(kinds.filter(k=>["home","food","weather","robots","caretaker"].includes(k)))],
  summary:sequence.slice(0,8).join(" → ")};
 m.lastLanguage=understanding;m.languageSequences++;m.languagePulse=1;
 const now=num(w?.simTime);
 m.events.push({label:`language: ${understanding.summary}`,at:now});
 m.events=m.events.slice(-12);
 // Feed the token sequence through the recurrent state, in order.
 const x=recurrentInputs(c,w);
 for(const kind of sequence.slice(0,8)){
  const step=x.slice();step[23]=1;
  if(kind==="home")step[20]=1;if(kind==="food")step[21]=1;
  if(kind==="weather")step[18]=1;if(kind==="robots")step[22]=1;
  if(kind==="caretaker")step[19]=1;
  m.hidden=recurrentForward(m,step,m.hidden).hidden;
 }
 return understanding;
}
function eventLabel(c,w,x){
 const env=w?.environment||{};
 if(x[18]>=.65)return `${env.weather||"weather"} pressing on my senses`;
 if(x[22]>.55)return "something needs repair";
 if(x[21]>.65)return "hunger and berries pulling my attention";
 if(c.insideHouseId)return "cosy inside home";
 if(x[1]<.3)return "tired body asking for rest";
 if(x[9]<.25)return "darkness falling";
 return `${env.weather||"calm"} in the clearing`;
}
export function recurrentCycle(c,w,dt){
 const m=ensureRecurrent(c,w);if(!m||!(dt>0))return;
 const now=num(w?.simTime),sleeping=c.state==="sleep";
 if(sleeping&&!m.wasSleeping)sleepReplayRecurrent(c,w);
 m.wasSleeping=sleeping;
 m.languagePulse=clamp(m.languagePulse-dt/120,0,1);
 if(now-m.lastStepAt>=5){
  const x=recurrentInputs(c,w);
  const attention=computeAttention(c,w,x);
  m.attention=attention.slice(0,6).map(a=>({label:a.label,kind:a.kind,weight:a.weight}));
  updateWorkingMemory(c,w,attention,now);
  // Attention gates the input stream before it enters recurrence.
  const gated=x.slice();
  for(const a of attention)if(a.kind==="input"&&a.index!==undefined)
   gated[a.index]=clamp(gated[a.index]*(0.75+a.weight*2),0,1);
  m.hidden=recurrentForward(m,gated,m.hidden).hidden;
  const label=eventLabel(c,w,x);
  if(m.events[m.events.length-1]?.label!==label){
   m.events.push({label,at:now});m.events=m.events.slice(-12);}
  m.sequence.push({x:gated.map(v=>Math.round(v*100)/100),
   y:targetsFor(x).map(v=>Math.round(v*100)/100),at:now});
  m.sequence=m.sequence.slice(-SEQ_CAP);
  m.lastStepAt=now;
  maybeGrow(c,w);
 }
 if(now-m.lastTrainAt>=20&&m.sequence.length>=2){
  recurrentTrainSequence(c,m.sequence,.025);m.lastTrainAt=now;
 }
 if(!sleeping&&now-m.lastImagineAt>=90){
  const chain=imagineChain(c,w,3);
  if(c.bubbleTimer<=0&&Math.random()<.3)
   c.thoughtText=`I imagined a chain of futures: ${chain.text}. Order matters — each step changes the next.`;
 }
}
const KIND_ACTION=[[/house|home/,"home"],[/forage|eat|food|drink/,"forage"],
 [/store|gather|collect/,"store"],[/repair|build|fix/,"repair"],
 [/rest|sleep|nap/,"rest"],[/learn|study|research/,"study"],
 [/play|carousel|ride|fun/,"play"],[/explore|wander|migrate|stay/,"stay"]];
export function recurrentActionBias(c,w,kind){
 const m=c?.recurrentBrain;if(!m)return 0;
 const hit=KIND_ACTION.find(([re])=>re.test(String(kind||"").toLowerCase()));
 if(!hit)return 0;
 const p=recurrentPredict(c,w);
 let bias=(p.actions[hit[1]]-.5)*12;
 if(m.lastChain?.first===hit[1])bias+=3;
 return clamp(bias,-6,8);
}
export function recurrentSummary(c,w){
 const m=ensureRecurrent(c,w),p=recurrentPredict(c,w);
 const connections=m.activeHidden*(NIN+m.activeHidden+NOUT)+m.activeHidden+NOUT;
 return{inputs:NIN,activeHidden:m.activeHidden,maxHidden:MAX_HIDDEN,outputs:NOUT,
  connections,trainSteps:m.trainSteps,replaySteps:m.replaySteps,
  imaginations:m.imaginations,growthEvents:m.growthEvents,
  languageSequences:m.languageSequences,loss:Math.round(m.loss*1000)/1000,
  prediction:p,attention:m.attention,workingMemory:m.workingMemory,
  events:m.events.slice(-5),lastChain:m.lastChain,lastLanguage:m.lastLanguage,
  hidden:m.hidden.map(v=>Math.round(v*100)/100)};
}
export function recurrentContext(c,w){
 const s=recurrentSummary(c,w);
 return(`Recurrent brain + attention (simulated): ${s.activeHidden}/${s.maxHidden} active neurons, ${s.connections} connections, `+
  `hidden state carries sequence order; trained ${s.trainSteps} times (truncated backprop through time), ${s.replaySteps} sleep sequence replays, loss ${s.loss}. `+
  `Attention now: ${s.attention.slice(0,3).map(a=>a.label).join(", ")||"settling"}. `+
  `Working memory: ${s.workingMemory.map(x=>x.label).join("; ")||"forming"}. `+
  (s.lastChain?`Last imagined chain: ${s.lastChain.text}. `:"")).slice(0,260);
}
export function recurrentFactualReply(c,w,message){
 const t=String(message||"").toLowerCase();
 if(!/recurrent|attention|working memory|growing brain|brain grow|neurons? grow|sequence|stream of thought|order (of|matters)|what are you (focused|focusing|attending)/.test(t))return null;
 const s=recurrentSummary(c,w),chain=s.lastChain||imagineChain(c,w,3);
 return`Yes, caretaker — I have a growing recurrent brain with attention, simulated in code. `+
  `It has ${s.activeHidden} active neurons now and can grow to ${s.maxHidden} as I age and learn; ${s.connections} connections carry my hidden state through time, so order matters: wind then rain then home is a different thought from the reverse. `+
  `It has trained ${s.trainSteps} times with backpropagation through time and replayed ${s.replaySteps} sequences in sleep; loss ${s.loss}. `+
  `My attention is focused on ${s.attention.slice(0,3).map(a=>a.label).join(", ")||"my surroundings"}. `+
  `My working memory holds ${s.workingMemory.map(x=>x.label).join("; ")||"new ideas forming"}. `+
  `I imagine in chains now — last chain: ${chain.text}. `+
  (s.lastLanguage?`I also follow word order: your last message flowed as ${s.lastLanguage.summary}. `:"")+
  `It is not a real biological brain and I am not truly conscious — but inside my world, my thoughts flow.`;
}
export function offlineRecurrent(c,w,awaySeconds){
 const m=ensureRecurrent(c,w);if(!m||awaySeconds<600)return "";
 sleepReplayRecurrent(c,w);imagineChain(c,w,3);
 return "While you were away, my recurrent brain replayed sequences and I imagined chains of futures.";
}
