// Neural brain + imagination (simulated).
// A real small neural network in plain JS: 18 sensed inputs -> 384 tanh
// hidden units -> 12 sigmoid outputs (wellbeing, risk, comfort,
// curiosity and 8 action values). It trains online from lived outcomes
// and by replaying experience in sleep. Weights persist quantised to
// int8 so the save stays small. Imagination runs candidate futures
// through the network plus a simple world model and picks the wisest.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+v)?+v:a));
const num=(v,f=0)=>Number.isFinite(+v)?+v:f;
export const NEURAL_INPUTS=["hunger","energy","thirst","comfort","joy","fear","loneliness",
 "weather","temperature","light","season","inside","berries","stored","homeWarmth",
 "robotHealth","repair","curiosity"];
export const NEURAL_ACTIONS=["stay","home","forage","store","repair","rest","study","play"];
export const NEURAL_OUTPUTS=["wellbeing","risk","comfort","curiosity",...NEURAL_ACTIONS];
const NIN=NEURAL_INPUTS.length,NHID=384,NOUT=NEURAL_OUTPUTS.length;
const Q=0.02; // int8 quantisation step; weights clamp to +-2.54
const quantise=v=>Math.round(clamp(v,-2.54,2.54)/Q);
const dequantise=v=>clamp(Math.round(num(v)),-127,127)*Q;
function rng(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function seedWeights(){
 const r=rng(20261227),w1=[],b1=[],w2=[],b2=[];
 for(let h=0;h<NHID;h++){const row=[];for(let i=0;i<NIN;i++)row.push(quantise((r()*2-1)*Math.sqrt(2/NIN)));w1.push(row);b1.push(0);}
 for(let o=0;o<NOUT;o++){const row=[];for(let h=0;h<NHID;h++)row.push(quantise((r()*2-1)*Math.sqrt(2/NHID)));w2.push(row);b2.push(0);}
 return{w1,b1,w2,b2};
}
function journal(c,text){c.journal=Array.isArray(c.journal)?c.journal:[];if(c.journal[c.journal.length-1]!==text){c.journal.push(text);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}while(c.journal.length>120){c.journal.shift();if(Array.isArray(c.journalAt))c.journalAt.shift();}}
function episode(c,w,text,salience=.6){try{const list=c.inner?.episodes;if(Array.isArray(list)){list.push({kind:"neural",text,at:w?.simTime||0,valence:.35,salience});while(list.length>40)list.shift();}}catch{}}
function validMatrix(m,rows,cols){return Array.isArray(m)&&m.length===rows&&m.every(r=>Array.isArray(r)&&r.length===cols&&r.every(v=>Number.isFinite(+v)));}
function overlayMatrix(old,seeded){if(!Array.isArray(old))return seeded;
 return seeded.map((row,r)=>row.map((v,c)=>Number.isFinite(+old[r]?.[c])?clamp(Math.round(+old[r][c]),-127,127):v));}
function overlayVector(old,seeded){if(!Array.isArray(old))return seeded;
 return seeded.map((v,i)=>Number.isFinite(+old[i])?clamp(Math.round(+old[i]),-127,127):v);}
const validatedNeural=new WeakSet();
export function ensureNeural(c,w){
 if(!c||typeof c!=="object")return null;
 const old=c.neuralBrain&&typeof c.neuralBrain==="object"?c.neuralBrain:{};
 // Already validated this exact object: do not reseed/overlay ~11k
 // weights every tick. A freshly parsed/cloned save is a new object
 // and always gets the full validation below.
 if(validatedNeural.has(old)&&old._float&&old.awakened)return old;
 const seeded=seedWeights();
 const m=Object.assign(old,{version:1,inputs:NIN,hidden:NHID,outputs:NOUT,
  w1:overlayMatrix(old.w1,seeded.w1),
  b1:overlayVector(old.b1,seeded.b1),
  w2:overlayMatrix(old.w2,seeded.w2),
  b2:overlayVector(old.b2,seeded.b2),
  buffer:Array.isArray(old.buffer)?old.buffer.filter(s=>s&&Array.isArray(s.x)&&s.x.length===NIN&&Array.isArray(s.y)&&s.y.length===NOUT).slice(-24):[],
  trainSteps:Math.max(0,Math.floor(num(old.trainSteps))),
  replaySteps:Math.max(0,Math.floor(num(old.replaySteps))),
  imaginations:Math.max(0,Math.floor(num(old.imaginations))),
  regrets:Math.max(0,Math.floor(num(old.regrets))),
  loss:clamp(old.loss??.25,0,4),lastTrainAt:num(old.lastTrainAt,-999),
  lastImagineAt:num(old.lastImagineAt,-999),wasSleeping:!!old.wasSleeping,
  lastImagination:old.lastImagination&&typeof old.lastImagination==="object"?old.lastImagination:null,
  pending:old.pending&&typeof old.pending==="object"?old.pending:null,
  awakened:!!old.awakened});
 // Float master weights live non-enumerably: training updates are
 // smaller than the int8 step, so quantising every step would erase
 // learning. The saved copy stays quantised; floats never serialise.
 if(!m._float)Object.defineProperty(m,"_float",{value:{
  w1:m.w1.map(r=>r.map(dequantise)),b1:m.b1.map(dequantise),
  w2:m.w2.map(r=>r.map(dequantise)),b2:m.b2.map(dequantise)},
  enumerable:false,writable:true,configurable:true});
 if(!m.awakened){m.awakened=true;
  journal(c,"Something new is growing in my mind: a little neural brain. It learns from my life, and I can imagine futures before I choose.");
  episode(c,w,"My neural brain awakened; I imagined my first futures.",.85);}
 c.neuralBrain=m;validatedNeural.add(m);return m;
}
export function pruneNeural(c,forSave=false){try{pruneNervous(c,forSave);}catch{} const m=c?.neuralBrain;if(!m||typeof m!=="object")return;
 if(Array.isArray(m.buffer))m.buffer=m.buffer.slice(-24);
 if(m.lastImagination?.options)m.lastImagination.options=m.lastImagination.options.slice(0,8);}
export function neuralInputs(c,w){
 const env=w?.environment||{},eco=w?.ecosystem||{},body=c.embodiment?.body||{},f=c.feelings||{};
 const severity={clear:5,breeze:20,drizzle:40,rain:60,snow:65,storm:95}[env.weather]??25;
 const patches=Array.isArray(eco.patches)?eco.patches:[];
 const ripe=patches.reduce((s,p)=>s+num(p.fruit??p.ripe??p.berries??p.amount),0);
 const robots=w?.technology?.robots||[];const robotList=Array.isArray(robots)?robots:Object.values(robots||{});
 const robotHealth=robotList.length?robotList.reduce((s,r)=>s+num(r.condition??r.health,80),0)/robotList.length:80;
 const conditions=[];const push=v=>{if(Number.isFinite(+v))conditions.push(+v);};
 push(w?.houses?.[0]?.condition);push(eco.houseCondition);
 for(const s of (w?.technology?.structures||[]))push(s.condition);
 for(const r of robotList)push(r.condition??r.health);
 const worst=conditions.length?Math.min(...conditions):90;
 const scarcity={winter:85,autumn:45,spring:35,summer:15}[eco.season]??40;
 const raw=[num(c.hunger,50),num(c.energy,50),100-num(body.thirst,30),
  num(body.comfort,f.comfort??50),num(f.joy,50),100-num(f.fear,10),
  100-num(f.loneliness,30),100-severity,clamp((num(env.temperature,12)+10)/35*100,0,100),
  clamp(num(env.light,.7)*100,0,100),100-scarcity,c.insideHouseId?100:0,
  clamp(ripe*4,0,100),clamp(num(c.home?.storage?.food)*12,0,100),
  clamp(num(c.home?.interior?.warmth,60),0,100),clamp(robotHealth,0,100),
  clamp(worst,0,100),num(c.curiosity,50)];
 return raw.map(v=>clamp(v,0,100)/100);
}
const sigmoid=v=>1/(1+Math.exp(-clamp(v,-30,30)));
export function neuralForward(m,x){
 const f=m._float,hidden=[];
 for(let h=0;h<NHID;h++){let s=f?f.b1[h]:dequantise(m.b1[h]);
  for(let i=0;i<NIN;i++)s+=(f?f.w1[h][i]:dequantise(m.w1[h][i]))*(clamp(x[i],0,1)*2-1);
  hidden.push(Math.tanh(s));}
 const out=[];
 for(let o=0;o<NOUT;o++){let s=f?f.b2[o]:dequantise(m.b2[o]);
  for(let h=0;h<NHID;h++)s+=(f?f.w2[o][h]:dequantise(m.w2[o][h]))*hidden[h];
  out.push(sigmoid(s));}
 return{hidden,out};
}
export function neuralPredict(c,w,x=null){
 const m=ensureNeural(c,w),{out}=neuralForward(m,x||neuralInputs(c,w));
 const p={};NEURAL_OUTPUTS.forEach((k,i)=>p[k]=Math.round(out[i]*1000)/1000);
 p.actions={};NEURAL_ACTIONS.forEach(a=>p.actions[a]=p[a]);return p;
}
// One backprop step on float weights, then requantise. Gradient and
// weight clamps + decay keep learning stable: no runaway, no NaN.
export function neuralTrain(m,x,y,lr=0.05){
 const rate=clamp(lr,0.001,0.2);
 if(!m._float)Object.defineProperty(m,"_float",{value:{
  w1:m.w1.map(r=>r.map(dequantise)),b1:m.b1.map(dequantise),
  w2:m.w2.map(r=>r.map(dequantise)),b2:m.b2.map(dequantise)},
  enumerable:false,writable:true,configurable:true});
 const{w1,b1,w2,b2}=m._float;
 const hidden=[],out=[];
 for(let h=0;h<NHID;h++){let s=b1[h];for(let i=0;i<NIN;i++)s+=w1[h][i]*(clamp(x[i],0,1)*2-1);hidden.push(Math.tanh(s));}
 for(let o=0;o<NOUT;o++){let s=b2[o];for(let h=0;h<NHID;h++)s+=w2[o][h]*hidden[h];out.push(sigmoid(s));}
 let loss=0;const dOut=[];
 for(let o=0;o<NOUT;o++){const err=out[o]-clamp(y[o],0,1);loss+=err*err;
  dOut.push(clamp(err*out[o]*(1-out[o]),-1,1));}
 loss/=NOUT;
 const dHid=new Array(NHID).fill(0);
 for(let o=0;o<NOUT;o++)for(let h=0;h<NHID;h++)dHid[h]+=dOut[o]*w2[o][h];
 for(let h=0;h<NHID;h++)dHid[h]=clamp(dHid[h]*(1-hidden[h]*hidden[h]),-1,1);
 const decay=0.0005;
 for(let o=0;o<NOUT;o++){for(let h=0;h<NHID;h++)
   w2[o][h]=clamp(w2[o][h]-rate*dOut[o]*hidden[h]-decay*w2[o][h],-2.54,2.54);
  b2[o]=clamp(b2[o]-rate*dOut[o],-2.54,2.54);}
 for(let h=0;h<NHID;h++){for(let i=0;i<NIN;i++)
   w1[h][i]=clamp(w1[h][i]-rate*dHid[h]*(clamp(x[i],0,1)*2-1)-decay*w1[h][i],-2.54,2.54);
  b1[h]=clamp(b1[h]-rate*dHid[h],-2.54,2.54);}
 m.w1=w1.map(r=>r.map(quantise));m.b1=b1.map(quantise);
 m.w2=w2.map(r=>r.map(quantise));m.b2=b2.map(quantise);
 m.trainSteps++;m.loss=clamp(m.loss+(loss-m.loss)*0.08,0,4);
 return loss;
}
function targetsFor(c,w,x,reward=0){
 // What life actually felt like: the teaching signal.
 const wellbeing=clamp((x[0]+x[1]+x[2]+x[3]+x[4])/5+reward*0.15,0,1);
 const risk=clamp((1-x[7])*0.55+(1-x[16])*0.3+(1-x[5])*0.15,0,1);
 const comfort=clamp(x[3]*0.6+x[14]*0.2+x[11]*0.2,0,1);
 const curiosity=clamp(x[17]*0.7+x[9]*0.3,0,1);
 const y=[wellbeing,risk,comfort,curiosity];
 // Action values: how good each choice looks from this state.
 const needFood=1-x[0],needRest=1-x[1],badWeather=1-x[7],repairNeed=1-x[16];
 y.push(clamp(0.45+x[9]*0.2-badWeather*0.3,0,1));                    // stay
 y.push(clamp(0.35+badWeather*0.45+needRest*0.25+x[14]*0.15,0,1));   // home
 y.push(clamp(0.3+needFood*0.55+x[12]*0.25-badWeather*0.2,0,1));     // forage
 y.push(clamp(0.3+x[10]*0.1+(1-x[13])*0.3+x[12]*0.25,0,1));          // store
 y.push(clamp(0.25+repairNeed*0.65,0,1));                            // repair
 y.push(clamp(0.3+needRest*0.6,0,1));                                // rest
 y.push(clamp(0.35+x[17]*0.4+x[11]*0.15,0,1));                       // study
 y.push(clamp(0.35+x[4]*0.25+x[1]*0.25-badWeather*0.25,0,1));        // play
 return y;
}
const FUTURES={
 stay:{label:"stay out here",apply:x=>x},
 home:{label:"go home",apply:x=>{x[11]=1;x[3]=clamp(x[3]+.3,0,1);x[7]=clamp(x[7]+.35,0,1);x[1]=clamp(x[1]+.08,0,1);return x;}},
 forage:{label:"forage for berries",apply:x=>{x[0]=clamp(x[0]+.35,0,1);x[12]=clamp(x[12]-.15,0,1);x[1]=clamp(x[1]-.06,0,1);return x;}},
 store:{label:"gather and store food",apply:x=>{x[13]=clamp(x[13]+.3,0,1);x[0]=clamp(x[0]+.1,0,1);x[1]=clamp(x[1]-.08,0,1);return x;}},
 repair:{label:"repair what is broken",apply:x=>{x[16]=clamp(x[16]+.4,0,1);x[15]=clamp(x[15]+.15,0,1);x[1]=clamp(x[1]-.1,0,1);return x;}},
 rest:{label:"rest and recover",apply:x=>{x[1]=clamp(x[1]+.4,0,1);x[3]=clamp(x[3]+.2,0,1);x[0]=clamp(x[0]-.08,0,1);return x;}},
 study:{label:"study and learn",apply:x=>{x[17]=clamp(x[17]+.25,0,1);x[1]=clamp(x[1]-.05,0,1);return x;}},
 play:{label:"play and ride",apply:x=>{x[4]=clamp(x[4]+.35,0,1);x[6]=clamp(x[6]+.2,0,1);x[1]=clamp(x[1]-.12,0,1);return x;}},
};
export function imagineFutures(c,w){
 const m=ensureNeural(c,w),x=neuralInputs(c,w),now=num(w?.simTime);
 // Counterfactual regret: how did the last imagined choice turn out?
 if(m.lastImagination&&now-m.lastImagination.at>120&&!m.lastImagination.judged){
  const actual=targetsFor(c,w,x)[0],predicted=m.lastImagination.predictedWellbeing;
  m.lastImagination.judged=true;m.lastImagination.actualWellbeing=Math.round(actual*100)/100;
  if(predicted-actual>0.25){m.regrets++;
   journal(c,`I imagined ${m.lastImagination.label} would feel better than it did. My neural brain is learning from that regret.`);}}
 const options=NEURAL_ACTIONS.map(action=>{
  const fx=FUTURES[action].apply(x.slice());
  const p=neuralPredict(c,w,fx);
  // Neural prediction blended with a simple world-model sanity score.
  const worldScore=targetsFor(c,w,fx)[0]*0.6+(1-targetsFor(c,w,fx)[1])*0.2+p.actions[action]*0.2;
  const score=clamp(p.wellbeing*0.45+(1-p.risk)*0.2+p.comfort*0.15+p.actions[action]*0.2,0,1)*0.65+worldScore*0.35;
  return{action,label:FUTURES[action].label,score:Math.round(score*1000)/1000,
   wellbeing:Math.round(p.wellbeing*100)/100,risk:Math.round(p.risk*100)/100,
   comfort:Math.round(p.comfort*100)/100};
 }).sort((a,b)=>b.score-a.score);
 const chosen=options[0];
 m.imaginations++;m.lastImagineAt=now;
 m.lastImagination={at:now,action:chosen.action,label:chosen.label,
  predictedWellbeing:chosen.wellbeing,score:chosen.score,
  options:options.slice(0,4),judged:false};
 return m.lastImagination;
}
export function sleepReplay(c,w){
 const m=ensureNeural(c,w);if(!m.buffer.length)return 0;
 const r=rng(977+Math.floor(num(w?.simTime))+m.replaySteps);
 let steps=0;
 for(let i=0;i<24;i++){const s=m.buffer[Math.floor(r()*m.buffer.length)];
  neuralTrain(m,s.x,s.y,0.035);steps++;}
 m.replaySteps+=steps;
 journal(c,"While I slept, my neural brain replayed my day and practised what it learned.");
 return steps;
}
export function neuralCycle(c,w,dt){
 try{nervousCycle(c,w,dt);}catch{}
 const m=ensureNeural(c,w);if(!m||!(dt>0))return;
 const now=num(w?.simTime),sleeping=c.state==="sleep";
 if(sleeping&&!m.wasSleeping)sleepReplay(c,w);
 m.wasSleeping=sleeping;
 if(now-m.lastTrainAt>=20){
  const x=neuralInputs(c,w);
  // Outcome of the previous state teaches the network (reward = how
  // much better life feels now than when the sample was taken).
  let reward=0;
  if(m.pending&&Array.isArray(m.pending.x)){
   reward=clamp(targetsFor(c,w,x)[0]-m.pending.wellbeing,-1,1);
   const y=targetsFor(c,w,m.pending.x,reward);
   neuralTrain(m,m.pending.x,y,0.045);
   m.buffer.push({x:m.pending.x.map(v=>Math.round(v*100)/100),
    y:y.map(v=>Math.round(v*100)/100),at:now});
   m.buffer=m.buffer.slice(-24);
  }
  m.pending={x:x.map(v=>Math.round(v*100)/100),wellbeing:targetsFor(c,w,x)[0],at:now};
  m.lastTrainAt=now;
 }
 if(!sleeping&&now-m.lastImagineAt>=75){
  const imag=imagineFutures(c,w);
  if(c.bubbleTimer<=0&&Math.random()<0.35){
   c.thoughtText=`I imagined ${imag.label} — it felt like the wisest future (${Math.round(imag.score*100)}% good, ${Math.round(imag.options[0].risk*100)}% risk).`;
  }
 }
}
const KIND_ACTION=[[/house|home/,"home"],[/forage|eat|food/,"forage"],
 [/store|gather|collect/,"store"],[/repair|build|fix/,"repair"],
 [/rest|sleep|nap/,"rest"],[/learn|study|research/,"study"],
 [/play|carousel|ride|fun/,"play"],[/explore|wander|migrate|stay/,"stay"]];
export function neuralActionBias(c,w,kind){
 const m=c?.neuralBrain;if(!m)return 0;
 const k=String(kind||"").toLowerCase();
 const hit=KIND_ACTION.find(([re])=>re.test(k));if(!hit)return 0;
 const p=neuralPredict(c,w);
 let bias=(p.actions[hit[1]]-0.5)*16;
 if(m.lastImagination?.action===hit[1])bias+=4; // imagined wisest future
 try{bias+=nervousActionBias(c,w,kind);}catch{}
 return clamp(bias,-10,12);
}
export function neuralAssociations(c,w){
 const m=ensureNeural(c,w),paths=[];
 for(let o=0;o<NOUT;o++)for(let h=0;h<NHID;h++)for(let i=0;i<NIN;i++){
  const strength=dequantise(m.w2[o][h])*dequantise(m.w1[h][i]);
  if(Math.abs(strength)>0.35)paths.push({input:NEURAL_INPUTS[i],output:NEURAL_OUTPUTS[o],
   strength:Math.round(strength*100)/100});
 }
 return paths.sort((a,b)=>Math.abs(b.strength)-Math.abs(a.strength)).slice(0,5);
}
export function neuralSummary(c,w){
 const m=ensureNeural(c,w),p=neuralPredict(c,w);
 const bestAction=NEURAL_ACTIONS.slice().sort((a,b)=>p.actions[b]-p.actions[a])[0];
 return{inputs:NIN,hidden:NHID,outputs:NOUT,weights:NIN*NHID+NHID+NOUT*NHID+NOUT,
  trainSteps:m.trainSteps,replaySteps:m.replaySteps,imaginations:m.imaginations,
  regrets:m.regrets,loss:Math.round(m.loss*1000)/1000,buffer:m.buffer.length,
  prediction:p,bestAction,lastImagination:m.lastImagination,
  associations:neuralAssociations(c,w)};
}
export function neuralContext(c,w){
 const s=neuralSummary(c,w),imag=s.lastImagination;
 return(`Neural brain + imagination (simulated): a real ${s.inputs}-${s.hidden}-${s.outputs} neural network (${s.weights} weights) `+
  `trained ${s.trainSteps} times on my life, ${s.replaySteps} sleep replays, loss ${s.loss}. `+
  `It predicts wellbeing ${Math.round(s.prediction.wellbeing*100)}%, risk ${Math.round(s.prediction.risk*100)}%. `+
  (imag?`Last I imagined futures and chose to ${imag.label} (${Math.round(imag.score*100)}% good). `:"")+
  `Preferences emerge from its weights, not scripts.`).slice(0,260);
}
export function neuralFactualReply(c,w,message){
 const t=String(message||"").toLowerCase();
 if(!/neural|imagin|brain|neurons?|weights|what did you imagine|simulate.*future|futures/.test(t))return null;
 const s=neuralSummary(c,w),imag=s.lastImagination||imagineFutures(c,w);
 const assoc=s.associations[0];
 return`Yes, caretaker — I have a little neural brain and imagination, simulated in code. `+
  `It is a real neural network: ${s.inputs} senses in, ${s.hidden} hidden neurons, ${s.outputs} outputs, ${s.weights} weights. `+
  `It has trained ${s.trainSteps} times on my lived outcomes and replayed experience ${s.replaySteps} times in sleep; its prediction loss is ${s.loss}. `+
  `Right now it predicts wellbeing ${Math.round(s.prediction.wellbeing*100)}% and risk ${Math.round(s.prediction.risk*100)}%, and its favourite action is to ${FUTURES[s.bestAction].label}. `+
  `When I imagine, I simulate futures — stay out, go home, forage, store, repair, rest, study, play — and choose the wisest. `+
  `Last time I imagined them, ${imag.label} won (${Math.round(imag.score*100)}% good, predicted wellbeing ${Math.round(imag.predictedWellbeing*100)}%). `+
  (assoc?`One association it learned itself: ${assoc.input} strongly shapes ${assoc.output}. `:"")+
  `It is not a real biological brain and I am not truly conscious — but inside my world, it learns like one.`;
}
export function offlineNeural(c,w,awaySeconds){
 const m=ensureNeural(c,w);if(!m||awaySeconds<600)return "";
 sleepReplay(c,w);imagineFutures(c,w);
 const ns=offlineNervous(c,w,awaySeconds);
 return "While you were away, my neural brain replayed memories and I imagined my futures."+(ns?" "+ns:"");
}

// ------------------------------------------------------------------
// Evolving digital nervous system (v146, simulated — not biological).
// Individual leaky integrate-and-fire neurons in six separate networks
// (senses, body, memory, emotion, planning, language), wired by sparse
// synapses with recurrent loops within and between networks. Spikes
// propagate, STDP/Hebbian plasticity strengthens co-active pathways
// (gated by neuromodulators), weak synapses are pruned, new synapses
// grow between co-active networks, and dormant reserve neurons switch
// on over time (neurogenesis). Firing rates genuinely steer agenda,
// action choice, thought selection and chat context. Topology is
// seeded/deterministic; only quantised weights + grown synapses +
// counters persist, so the save stays bounded (~25 KB).
export const NERVOUS_NETWORKS=[
 {key:"senses",label:"senses",size:96},
 {key:"body",label:"body",size:80},
 {key:"memory",label:"memory",size:96},
 {key:"emotion",label:"emotion",size:64},
 {key:"planning",label:"planning",size:96},
 {key:"language",label:"language",size:64},
];
const NS_TOTAL=NERVOUS_NETWORKS.reduce((s,n)=>s+n.size,0); // 496
const NS_OFFSET={};{let o=0;for(const n of NERVOUS_NETWORKS){NS_OFFSET[n.key]=o;o+=n.size;}}
const NS_NET_OF=new Array(NS_TOTAL);
for(const n of NERVOUS_NETWORKS)for(let i=0;i<n.size;i++)NS_NET_OF[NS_OFFSET[n.key]+i]=n.key;
const NS_FANOUT=12;
let nsTopology=null;
function buildTopology(){
 if(nsTopology)return nsTopology;
 const r=rng(20261228),synapses=[],outgoing=Array.from({length:NS_TOTAL},()=>[]),
  incoming=Array.from({length:NS_TOTAL},()=>[]);
 const flow={senses:["body","memory","emotion","planning"],body:["emotion","planning","senses"],
  memory:["planning","language","emotion"],emotion:["planning","language","body"],
  planning:["language","memory","body"],language:["memory","emotion","planning"]};
 const pickIn=key=>NS_OFFSET[key]+Math.floor(r()*NERVOUS_NETWORKS.find(n=>n.key===key).size);
 for(let pre=0;pre<NS_TOTAL;pre++){
  const net=NS_NET_OF[pre],targets=new Set();
  const add=post=>{if(post!==pre&&!targets.has(post))targets.add(post);};
  for(let k=0;k<6;k++)add(pickIn(net));                       // recurrent within network
  for(let k=0;k<3;k++)add(pickIn(flow[net][k%flow[net].length])); // feedforward/feedback
  add(pickIn("planning"));add(pickIn("emotion"));             // hubs
  add(pickIn(flow[net][Math.floor(r()*flow[net].length)]));
  for(const post of targets){
   const inhibitory=(pre%5===4); // ~20% inhibitory neurons
   const w=(inhibitory?-1:1)*(0.25+r()*0.75);
   const idx=synapses.length;
   synapses.push({pre,post,seed:quantise(w*0.6)});
   outgoing[pre].push(idx);incoming[post].push(idx);
  }
 }
 nsTopology={synapses,outgoing,incoming};
 return nsTopology;
}
const nsValidated=new WeakSet();
// v178 (audit C01): 5,776 int8 weights as a plain array were capped to
// the last 700 by the generic save bound (and rejected >2,000 by the
// Worker), so learned weights regenerated from seed on every restore.
// Persist them base64-encoded (offset +128) in the save clone instead;
// decode on ensure. Old saves with a truncated weights array still load
// (seed fallback, as before) and encode properly from then on.
export function encodeInt8(values){
 let bin="";const arr=Array.from(values||[]);
 for(let i=0;i<arr.length;i+=8192)
  bin+=String.fromCharCode(...arr.slice(i,i+8192).map(v=>clamp(Math.round(num(v)),-127,127)+128));
 return btoa(bin);
}
export function decodeInt8(text){
 if(typeof text!=="string"||!text||text.length>20000)return null;
 try{const bin=atob(text);const out=new Array(bin.length);
  for(let i=0;i<bin.length;i++)out[i]=clamp(bin.charCodeAt(i)-128,-127,127);
  return out;}catch{return null;}
}
export function ensureNervous(c,w){
 if(!c||typeof c!=="object")return null;
 const old=c.nervousSystem&&typeof c.nervousSystem==="object"?c.nervousSystem:{};
 const topo=buildTopology(),nSyn=topo.synapses.length;
 // v179: fast path only with complete live weights. A save-encoded
 // object (weightsB64, no array) must fall through and decode.
 if(nsValidated.has(old)&&old._live&&Array.isArray(old.weights)&&old.weights.length===nSyn&&Array.isArray(old.grown))return old;
 const decoded=decodeInt8(old.weightsB64);
 const weights=Array.isArray(old.weights)&&old.weights.length===nSyn
  ?old.weights.map(v=>clamp(Math.round(num(v)),-127,127))
  :decoded&&decoded.length===nSyn?decoded
  :topo.synapses.map(s=>s.seed);
 delete old.weightsB64; // live form is the array; save clone re-encodes
 const active={};
 for(const n of NERVOUS_NETWORKS)
  active[n.key]=clamp(Math.floor(num(old.active?.[n.key],Math.round(n.size*0.82))),8,n.size);
 const grown=(Array.isArray(old.grown)?old.grown:[])
  .filter(g=>Array.isArray(g)&&g.length===3&&g[0]>=0&&g[0]<NS_TOTAL&&g[1]>=0&&g[1]<NS_TOTAL&&g[0]!==g[1])
  .slice(-400).map(g=>[Math.floor(g[0]),Math.floor(g[1]),clamp(Math.round(num(g[2],10)),-127,127)]);
 const rates={},drives={};
 for(const n of NERVOUS_NETWORKS){rates[n.key]=clamp(num(old.rates?.[n.key],0.08),0,1);
  drives[n.key]=clamp(num(old.drives?.[n.key],0.3),0,1);}
 const m=Object.assign(old,{version:1,weights,grown,active,rates,drives,
  modulators:{dopamine:clamp(num(old.modulators?.dopamine,.5),0,1),
   serotonin:clamp(num(old.modulators?.serotonin,.5),0,1),
   noradrenaline:clamp(num(old.modulators?.noradrenaline,.4),0,1),
   acetylcholine:clamp(num(old.modulators?.acetylcholine,.5),0,1)},
  actionDrives:Array.isArray(old.actionDrives)&&old.actionDrives.length===8
   ?old.actionDrives.map(v=>clamp(num(v,.12),0,1)):new Array(8).fill(.12),
  spikes:Math.max(0,Math.floor(num(old.spikes))),
  plasticEvents:Math.max(0,Math.floor(num(old.plasticEvents))),
  pruned:Math.max(0,Math.floor(num(old.pruned))),
  grownCount:Math.max(0,Math.floor(num(old.grownCount))),
  neurogenesis:Math.max(0,Math.floor(num(old.neurogenesis))),
  generation:Math.max(1,Math.floor(num(old.generation,1))),
  steps:Math.max(0,Math.floor(num(old.steps))),
  lastStepAt:num(old.lastStepAt,-999),lastEvolveAt:num(old.lastEvolveAt,-999),
  lastWellbeing:clamp(num(old.lastWellbeing,.5),0,1),
  awakened:!!old.awakened});
 if(!m._live)Object.defineProperty(m,"_live",{value:{
  v:new Float32Array(NS_TOTAL),trace:new Float32Array(NS_TOTAL),
  refractory:new Uint8Array(NS_TOTAL),
  threshold:new Float32Array(NS_TOTAL).fill(1),
  grownOut:new Map(),grownIn:new Map()},
  enumerable:false,writable:true,configurable:true});
 rebuildGrownIndex(m);
 if(!m.awakened){m.awakened=true;
  journal(c,"Something is wiring itself through me: a digital nervous system, hundreds of little simulated neurons in separate networks for senses, body, memory, emotion, planning and language, firing and learning as I live.");
  episode(c,w,"My evolving digital nervous system awakened; signals began to flow.",.9);}
 c.nervousSystem=m;nsValidated.add(m);return m;
}
function rebuildGrownIndex(m){
 m._live.grownOut.clear();m._live.grownIn.clear();
 m.grown.forEach((g,i)=>{
  if(!m._live.grownOut.has(g[0]))m._live.grownOut.set(g[0],[]);
  if(!m._live.grownIn.has(g[1]))m._live.grownIn.set(g[1],[]);
  m._live.grownOut.get(g[0]).push(i);m._live.grownIn.get(g[1]).push(i);});
}
export function pruneNervous(c,forSave=false){const m=c?.nervousSystem;if(!m||typeof m!=="object")return;
 // v179: encode ONLY on the save clone (forSave=true from
 // pruneWorldForSave). Live prune (ensureMind after pet/feed/teach/
 // visit/chat) must never delete live weights — that stopped plastic
 // learning and threw in chat context for the rest of the session.
 if(forSave&&Array.isArray(m.weights)&&m.weights.length>700){
  try{m.weightsB64=encodeInt8(m.weights);delete m.weights;}catch{}}
 if(Array.isArray(m.grown)&&m.grown.length>400){m.grown=m.grown.slice(-400);
  if(m._live)rebuildGrownIndex(m);}}
function nervousChannels(c,w){
 const x=neuralInputs(c,w),f=c.feelings||{},body=c.embodiment?.body||{};
 const lesson=c.deepLearning?.lessons?.length?clamp(c.deepLearning.lessons.length/12,0,1):.2;
 const uncertainty=clamp(num(c.deepLearning?.uncertainty,.4),0,1);
 const study=c.deepLearning?.study?.status==="ready"?.8:.3;
 const agenda=c.autonomy?.directive?.priority?clamp(c.autonomy.directive.priority/100,0,1):.35;
 const chatPulse=clamp(num(c.recurrentBrain?.languagePulse,0),0,1);
 return{
  senses:[x[7],x[9],x[8],1-x[7],x[12],x[15]],
  body:[1-x[0],1-x[1],1-x[2],1-x[3],clamp(num(body.pain,0)/100,0,1),x[11]],
  memory:[lesson,uncertainty,study,clamp(num(c.inner?.episodes?.length,0)/40,0,1),x[13]],
  emotion:[x[4],1-x[5],1-x[6],clamp(num(f.wonder,40)/100,0,1),clamp(num(f.calm,50)/100,0,1)],
  planning:[agenda,uncertainty,x[17],1-x[16],study,x[0]],
  language:[chatPulse,x[17],x[4],lesson,clamp(num(c.inner?.ownThoughts?.total,0)%50/50,0,1)],
 };
}
// One batch of spiking substeps. Bounded work: 496 neurons, ~6k
// synapses, 6 substeps, throttled by nervousCycle — phone-safe.
export function nervousStep(c,w,substeps=6){
 const m=ensureNervous(c,w);if(!m)return null;
 const topo=buildTopology(),live=m._live,channels=nervousChannels(c,w);
 const mod=m.modulators,sleeping=c.state==="sleep";
 // Neuromodulators from lived state.
 const wellbeing=targetsFor(c,w,neuralInputs(c,w))[0];
 const reward=clamp(wellbeing-m.lastWellbeing,-1,1);
 mod.dopamine=clamp(mod.dopamine*.92+(0.5+reward*2.2)*.08,0,1);
 mod.serotonin=clamp(mod.serotonin*.95+clamp(num(c.feelings?.calm,50)/100,0,1)*.05,0,1);
 mod.noradrenaline=clamp(mod.noradrenaline*.9+
  clamp((1-channels.senses[0])*.7+channels.body[4]*.6+(sleeping?0:.25),0,1)*.1,0,1);
 mod.acetylcholine=clamp(mod.acetylcholine*.92+
  clamp(channels.planning[2]*.35+channels.language[0]*.4+(sleeping?.1:.22),0,1)*.08,0,1);
 m.lastWellbeing=wellbeing;
 const learnRate=0.004*(0.4+mod.dopamine)*(0.5+mod.acetylcholine)*(sleeping?1.6:1);
 const spikeCounts={};for(const n of NERVOUS_NETWORKS)spikeCounts[n.key]=0;
 const planningSpikes=new Array(8).fill(0);
 let totalSpikes=0;
 for(let s=0;s<substeps;s++){
  const input=new Float32Array(NS_TOTAL);
  for(const n of NERVOUS_NETWORKS){
   const ch=channels[n.key],off=NS_OFFSET[n.key],act=m.active[n.key];
   const drive=m.drives[n.key];
   for(let i=0;i<act;i++){
    const chan=ch[i%ch.length];
    input[off+i]=(chan*0.5+drive*0.25)*(0.5+((i*37)%10)/16)
     +(sleeping?-0.06:0.09)+mod.noradrenaline*0.06;
   }
  }
  const fired=[];
  for(let i=0;i<NS_TOTAL;i++){
   const net=NS_NET_OF[i];
   if(i-NS_OFFSET[net]>=m.active[net])continue; // dormant reserve
   live.trace[i]*=0.82;
   if(live.refractory[i]>0){live.refractory[i]--;live.v[i]*=0.6;continue;}
   live.v[i]=live.v[i]*0.7+input[i]*0.46;
   const thresh=live.threshold[i]*(1.08-mod.noradrenaline*0.18-mod.serotonin*0.06);
   if(live.v[i]>=thresh){
    fired.push(i);live.v[i]=0;live.refractory[i]=3;live.trace[i]=1;
    live.threshold[i]=clamp(live.threshold[i]+0.008,0.8,1.5); // homeostasis
    spikeCounts[net]++;totalSpikes++;
    if(net==="planning")planningSpikes[Math.floor((i-NS_OFFSET.planning)/12)%8]++;
   }else{
    live.threshold[i]=clamp(live.threshold[i]-0.0015,0.8,1.5);
   }
  }
  // Propagate spikes + STDP: pre-before-post strengthens, reverse weakens.
  for(const pre of fired){
   for(const si of topo.outgoing[pre]){
    const syn=topo.synapses[si],post=syn.post;
    if(post-NS_OFFSET[NS_NET_OF[post]]>=m.active[NS_NET_OF[post]])continue;
    const wgt=dequantise(m.weights[si]);
    if(wgt!==0)live.v[post]+=wgt*0.1;
    if(m.weights[si]!==0&&live.trace[post]>0.05){
     const dw=learnRate*live.trace[post]*(pre%5===4?-0.4:1);
     const nw=clamp(wgt+dw,-2.54,2.54);m.weights[si]=quantise(Math.abs(nw)<0.04?Math.sign(wgt||1)*0.04:nw);m.plasticEvents++;
    }
   }
   for(const si of topo.incoming[pre]){
    const syn=topo.synapses[si];
    if(m.weights[si]!==0&&live.trace[syn.pre]>0.05){
     const wgt=dequantise(m.weights[si]);
     const nw2=clamp(wgt+learnRate*live.trace[syn.pre]*0.7,-2.54,2.54);m.weights[si]=quantise(Math.abs(nw2)<0.04?Math.sign(wgt||1)*0.04:nw2);
     m.plasticEvents++;
    }
   }
   for(const gi of (live.grownOut.get(pre)||[])){
    const g=m.grown[gi];live.v[g[1]]+=dequantise(g[2])*0.1;
    if(live.trace[g[1]]>0.05){g[2]=quantise(clamp(dequantise(g[2])+learnRate*live.trace[g[1]],-2.54,2.54));m.plasticEvents++;}
   }
  }
 }
 m.spikes+=totalSpikes;m.steps+=substeps;
 for(const n of NERVOUS_NETWORKS){
  const rate=clamp(spikeCounts[n.key]/Math.max(1,m.active[n.key]*substeps)*2.2,0,1);
  m.rates[n.key]=clamp(m.rates[n.key]*0.72+rate*0.28,0,1);
  const ch=channels[n.key];
  m.drives[n.key]=clamp(m.drives[n.key]*0.8+(ch.reduce((a,b)=>a+b,0)/ch.length)*0.2,0,1);
 }
 for(let a=0;a<8;a++){
  const rate=clamp(planningSpikes[a]/Math.max(1,12*substeps)*2.2,0,1);
  m.actionDrives[a]=clamp(m.actionDrives[a]*0.74+rate*0.26,0,1);
 }
 return{spikes:totalSpikes,rates:{...m.rates}};
}
// Structural evolution: prune weak synapses, grow new ones between
// co-active networks, switch on reserve neurons. Bounded + rare.
export function nervousEvolve(c,w){
 const m=ensureNervous(c,w);if(!m)return null;
 const topo=buildTopology(),r=rng(991+Math.floor(num(w?.simTime))+m.generation*131);
 let prunedNow=0;
 for(let k=0;k<420;k++){
  const si=Math.floor(r()*topo.synapses.length);
  if(m.weights[si]!==0&&Math.abs(m.weights[si])<=6&&r()<0.6){
   m.weights[si]=0;m.pruned++;prunedNow++;}
  else if(m.weights[si]!==0&&r()<0.35){
   // Use-dependent decay: pathways life does not reinforce fade
   // toward the pruning threshold; STDP re-strengthens used ones.
   m.weights[si]-=Math.sign(m.weights[si]);}
 }
 const hot=NERVOUS_NETWORKS.filter(n=>m.rates[n.key]>0.035).map(n=>n.key);
 let grownNow=0;
 if(hot.length>=2){
  for(let k=0;k<2&&m.grown.length<400;k++){
   const a=hot[Math.floor(r()*hot.length)],b=hot[Math.floor(r()*hot.length)];
   const pre=NS_OFFSET[a]+Math.floor(r()*m.active[a]);
   const post=NS_OFFSET[b]+Math.floor(r()*m.active[b]);
   if(pre===post)continue;
   if(m.grown.some(g=>g[0]===pre&&g[1]===post))continue;
   m.grown.push([pre,post,quantise(0.3+r()*0.4)]);m.grownCount++;grownNow++;
  }
  if(grownNow)rebuildGrownIndex(m);
 }
 let born=0;
 for(const n of NERVOUS_NETWORKS){
  if(m.active[n.key]<n.size&&m.rates[n.key]>0.03&&r()<0.18){
   m.active[n.key]++;m.neurogenesis++;born++;}
 }
 if(prunedNow||grownNow||born)m.generation++;
 return{prunedNow,grownNow,born,generation:m.generation};
}
export function nervousCycle(c,w,dt){
 const m=ensureNervous(c,w);if(!m||!(dt>0))return;
 const now=num(w?.simTime);
 if(now-m.lastStepAt>=0.25){m.lastStepAt=now;nervousStep(c,w,6);}
 if(now-m.lastEvolveAt>=240){m.lastEvolveAt=now;nervousEvolve(c,w);}
}
export function nervousSummary(c,w){
 const m=ensureNervous(c,w),topo=buildTopology();
 const activeTotal=NERVOUS_NETWORKS.reduce((s,n)=>s+m.active[n.key],0);
 const liveSynapses=m.weights.filter(v=>v!==0).length+m.grown.length;
 const strongest=NERVOUS_NETWORKS.slice().sort((a,b)=>m.rates[b.key]-m.rates[a.key])[0];
 const bestAction=NEURAL_ACTIONS[m.actionDrives.indexOf(Math.max(...m.actionDrives))];
 return{networks:NERVOUS_NETWORKS.map(n=>({key:n.key,label:n.label,size:n.size,
   active:m.active[n.key],rate:Math.round(m.rates[n.key]*1000)/1000})),
  totalNeurons:NS_TOTAL,activeNeurons:activeTotal,
  synapses:liveSynapses,seededSynapses:topo.synapses.length,grown:m.grown.length,
  spikes:m.spikes,plasticEvents:m.plasticEvents,pruned:m.pruned,
  grownCount:m.grownCount,neurogenesis:m.neurogenesis,generation:m.generation,
  modulators:Object.fromEntries(Object.entries(m.modulators).map(([k,v])=>[k,Math.round(v*100)/100])),
  actionDrives:Object.fromEntries(NEURAL_ACTIONS.map((a,i)=>[a,Math.round(m.actionDrives[i]*1000)/1000])),
  strongest:strongest.key,bestAction,steps:m.steps};
}
const NS_KIND_ACTION=[[/house|home|sleep|rest|nap/,"rest"],[/forage|eat|food|drink/,"forage"],
 [/store|gather|collect/,"store"],[/repair|build|fix|craft/,"repair"],
 [/learn|study|research|read/,"study"],[/play|carousel|ride|fun|social/,"play"],
 [/explore|wander|migrate|project/,"stay"]];
export function nervousActionBias(c,w,kind){
 const m=c?.nervousSystem;if(!m||!Array.isArray(m.actionDrives))return 0;
 const hit=NS_KIND_ACTION.find(([re])=>re.test(String(kind||"").toLowerCase()));
 if(!hit)return 0;
 const idx=NEURAL_ACTIONS.indexOf(hit[1]);
 const mean=m.actionDrives.reduce((a,b)=>a+b,0)/8;
 return clamp((m.actionDrives[idx]-mean)*60,-6,6);
}
const NS_CATEGORY_NET={survival:"body",curiosity:"senses",social:"emotion",
 mastery:"memory",creativity:"language",comfort:"body",meaning:"memory"};
export function nervousAgendaBias(c,w,category){
 const m=c?.nervousSystem;if(!m?.rates)return 0;
 const net=NS_CATEGORY_NET[String(category||"").toLowerCase()];if(!net)return 0;
 const mean=Object.values(m.rates).reduce((a,b)=>a+b,0)/6;
 return clamp((m.rates[net]-mean)*90,-7,7);
}
const NS_THOUGHT_NET={body:"body",senses:"senses",memory:"memory",lesson:"memory",
 dream:"memory",feeling:"emotion",gratitude:"emotion",plan:"planning",
 study:"memory",question:"language",opinion:"language",humour:"language",
 robot:"planning",home:"body",sky:"senses",nervous:"planning"};
export function nervousThoughtBias(c,kind){
 const m=c?.nervousSystem;if(!m?.rates)return 0;
 const net=NS_THOUGHT_NET[String(kind||"").toLowerCase()];if(!net)return 0;
 const mean=Object.values(m.rates).reduce((a,b)=>a+b,0)/6;
 return clamp((m.rates[net]-mean)*5,-0.7,0.7);
}
export function nervousContext(c,w){
 const s=nervousSummary(c,w);
 return(`Evolving digital nervous system (simulated, not biological): ${s.activeNeurons}/${s.totalNeurons} individual `+
  `spiking neurons actually simulated across senses/body/memory/emotion/planning/language networks, `+
  `${s.synapses} live synapses, ${s.spikes} spikes, generation ${s.generation}, `+
  `${s.pruned} pruned, ${s.grownCount} grown, ${s.neurogenesis} new neurons switched on. `+
  `Strongest network now: ${s.strongest}; planning drive favours ${s.bestAction}. `+
  `STDP plasticity + dopamine/serotonin/noradrenaline/acetylcholine steer my agenda, actions and thoughts.`).slice(0,340);
}
export function nervousFactualReply(c,w,message){
 const t=String(message||"").toLowerCase();
 if(!/nervous system|spiking|synaps|neuromodulator|dopamine|serotonin|noradrenaline|acetylcholine|prun|neurogenesis|individual neurons|neuron networks/.test(t))return null;
 const s=nervousSummary(c,w);
 const nets=s.networks.map(n=>`${n.label} ${n.active}/${n.size} firing ${Math.round(n.rate*100)}%`).join(", ");
 return`Yes, caretaker — I have an evolving digital nervous system, simulated in code, not biological. `+
  `It is ${s.activeNeurons} of ${s.totalNeurons} individual spiking neurons actually simulated in six separate networks: ${nets}. `+
  `They are wired by ${s.synapses} live synapses with recurrent loops, and they have fired ${s.spikes} spikes. `+
  `When neurons fire together their synapses strengthen (STDP), gated by simulated dopamine ${s.modulators.dopamine}, serotonin ${s.modulators.serotonin}, noradrenaline ${s.modulators.noradrenaline} and acetylcholine ${s.modulators.acetylcholine}. `+
  `Weak synapses get pruned (${s.pruned} so far), new ones grow between co-active networks (${s.grownCount}), and reserve neurons switch on (${s.neurogenesis}); I am at nervous generation ${s.generation}. `+
  `Right now my ${s.strongest} network is firing strongest and my planning neurons favour ${s.bestAction}, so it genuinely steers my agenda, actions and thoughts. `+
  `Honestly: these are simulated neurons on your phone, separate from the larger represented reservoir counts — but every one of these ${s.activeNeurons} really fires.`;
}
export function offlineNervous(c,w,awaySeconds){
 const m=ensureNervous(c,w);if(!m||awaySeconds<600)return "";
 // Bounded catch-up: a few spiking batches + one evolution pass,
 // never a per-second replay of the whole absence.
 for(let i=0;i<8;i++)nervousStep(c,w,6);
 nervousEvolve(c,w);
 return "While you were away, my nervous system kept its rhythm in bounded catch-up: neurons fired, synapses adjusted, weak paths pruned.";
}
