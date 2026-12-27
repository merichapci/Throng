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
function journal(c,text){c.journal=Array.isArray(c.journal)?c.journal:[];if(c.journal[c.journal.length-1]!==text)c.journal.push(text);while(c.journal.length>35)c.journal.shift();}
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
export function pruneNeural(c){const m=c?.neuralBrain;if(!m||typeof m!=="object")return;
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
 return clamp(bias,-8,10);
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
 return "While you were away, my neural brain replayed memories and I imagined my futures.";
}
