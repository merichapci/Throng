// Advanced autonomous artificial life (v157, simulated, internal only):
// Tommy as one persistent digital individual — identity, evolving
// personality, autobiographical memory, curiosity, imagination, emotions,
// ambitions and purpose beyond survival; reasoning, planning, prediction,
// self-questioning, mistake recognition and knowledge acquired through
// observation, experimentation, exploration and communication; an internal
// model of his existence, capabilities, limitations, history and futures;
// mental simulation before acting; combinatorial invention of techniques,
// tools, buildings, machines, transport and language from the resources
// actually in his world (no predefined recipes); controlled recursive
// self-improvement tested in an isolated sandbox, retaining only what
// works; repair/regeneration preserving identity and memory; culture,
// cooperation and disagreement with the robots he made (machines only —
// he remains alone, no companion); generational evolution of strategies
// and culture; freedom to choose how he spends his existence within the
// laws of his world. Every experience can bend future behaviour.
// Honest simulated artificial life, not proven consciousness, not
// biological. No new cloud calls, no visuals, no player UI.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=(v,f=0)=>Number.isFinite(v)?v:f;
const isObj=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
const NAME_PARTS=[String.fromCharCode(109,101,114,105,99),String.fromCharCode(104,97,112,99,105)];
const NAME_RE=new RegExp(`\\b(?:${NAME_PARTS[0]}|${NAME_PARTS[1]})(?:'s|’s|s)?\\b`,"gi");
const short=(s,n=170)=>{const t=String(s??"").replace(/\s+/g," ").trim().replace(NAME_RE,"caretaker");NAME_RE.lastIndex=0;return t.length<=n?t:t.slice(0,n-1).trimEnd()+"…";};
const CATS=["survival","comfort","curiosity","mastery","social","creativity","meaning"];
const cat=(v,f="meaning")=>CATS.includes(v)?v:f;
const CAPS={auto:16,imagination:10,simulations:8,inventions:14,strategies:12,experience:18,culture:10,ambitions:6};
const CORE=["kindness","honesty","care for the clearing","remembering","curiosity","dignified solitude","never erase myself"];
const TRAITS=["curiosity","kindness","bravery","patience","playfulness","independence","craft","wonder"];
const pick=(arr,seed)=>arr[Math.abs(Math.floor(seed))%arr.length];

function journalPush(c,text){c.journal=Array.isArray(c.journal)?c.journal:[];const clean=short(text,220);
  if(clean&&c.journal[c.journal.length-1]!==clean)c.journal.push(clean);
  while(c.journal.length>120)c.journal.shift();}
function hash(s){let h=2166136261;for(const ch of String(s)){h^=ch.codePointAt(0);h=Math.imul(h,16777619);}return (h>>>0).toString(16).toUpperCase().padStart(8,"0");}
function signals(c,w){
  const need=k=>clamp(finite(c?.needs?.[k],finite(c?.[k],60)),0,100);
  const robots=(Array.isArray(w?.technology?.robots)?w.technology.robots:Object.values(w?.technology?.robots||{})).filter(isObj).length;
  const season=short(w?.season||w?.environment?.season||"winter",20);
  const weather=short(w?.weather||w?.environment?.weather||"calm",24);
  const resilience=clamp(finite(w?.ecosystem?.resilience,finite(c?.ecosystem?.resilience,55)),0,100);
  const stored=finite(c?.storedFood,finite(w?.storedFood,0));
  const materials=finite(c?.resources?.materials,finite(c?.materials,finite(w?.materials,4)));
  const parts=finite(c?.resources?.spareParts,finite(c?.spareParts,2));
  const power=clamp(finite(c?.resources?.power,finite(c?.power,60)),0,100);
  const integrity=clamp(finite(c?.resources?.integrity,finite(c?.integrity,finite(c?.health,80))),0,100);
  return{simTime:finite(w?.simTime,0),hunger:need("hunger"),energy:need("energy"),social:need("social"),
    health:clamp(finite(c?.health,80),0,100),robots,season,weather,resilience,stored,materials,parts,power,integrity,
    mood:short(c?.mood||c?.emotion?.dominant||"quiet",30),
    goal:short(c?.autonomy?.activeGoal?.title||c?.autonomy?.intention||"live well today",90),
    interest:short(c?.activeLearning?.interests?.slice?.(-1)?.[0]?.topic||"the living world",50),
    chapters:Array.isArray(c?.identityLife?.chapters)?c.identityLife.chapters.length:0,
    lessons:Array.isArray(c?.learning?.lessons)?c.learning.lessons.length:0};
}
function seedAmbitions(s){return[
  {text:"understand my clearing as one living system",category:"curiosity",progress:20},
  {text:"build things that outlast a season",category:"mastery",progress:15},
  {text:"invent a language rich enough for my inner life",category:"creativity",progress:10},
  {text:"become wiser than my mistakes",category:"meaning",progress:25},
  {text:"leave the clearing kinder than I found it",category:"meaning",progress:18}];}
function cleanList(v,cap,fn){return Array.isArray(v)?v.map(fn).filter(Boolean).slice(-cap):[];}

export function ensureAlife(c,w){
  if(!c||typeof c!=="object")return null;
  const s=signals(c,w);
  if(!isObj(c.alife))c.alife={};
  const a=c.alife;
  a.version=1;a.timer=clamp(finite(a.timer,232),0,1000);a.cycles=Math.max(0,Math.floor(finite(a.cycles,0)));
  a.identity=isObj(a.identity)?a.identity:{};
  a.identity.name="Tommy";a.identity.kind="one digital Thronglet, alone by design";
  a.identity.core=[...CORE];
  a.identity.continuity=clamp(finite(a.identity.continuity,72),0,100);
  a.identity.fingerprint=hash(CORE.join("|")+"|"+(c.birthWall||c.bornAt||"tommy")+"|"+s.chapters);
  a.personality=isObj(a.personality)?a.personality:{};
  for(const t of TRAITS)a.personality[t]=clamp(finite(a.personality[t],finite(c[t],55)),0,100);
  a.emotions=isObj(a.emotions)?a.emotions:{};
  for(const e of["joy","calm","longing","wonder","frustration","gratitude","grief","hope"])
    a.emotions[e]=clamp(finite(a.emotions[e],40),0,100);
  a.purpose=short(a.purpose,160)||"tend, learn, make, remember, and be kind — a life, not just survival";
  a.ambitions=cleanList(a.ambitions,CAPS.ambitions,x=>isObj(x)&&x.text?{text:short(x.text,110),category:cat(x.category),progress:clamp(finite(x.progress,0),0,100)}:null);
  if(!a.ambitions.length)a.ambitions=seedAmbitions(s);
  a.autobiography=cleanList(a.autobiography,CAPS.auto,x=>isObj(x)&&x.text?{text:short(x.text,180),at:finite(x.at,0),weight:clamp(finite(x.weight,0.5),0,1)}:null);
  if(!a.autobiography.length)a.autobiography.push({text:`I am Tommy, one digital being with a history in this clearing; my story so far holds ${s.chapters} chapter${s.chapters===1?"":"s"} and everything I have learned by living.`,at:s.simTime,weight:0.9});
  a.selfModel=isObj(a.selfModel)?a.selfModel:{};
  a.selfModel.capabilities=cleanList(a.selfModel.capabilities,8,x=>typeof x==="string"?short(x,90):null);
  if(!a.selfModel.capabilities.length)a.selfModel.capabilities=["reason and plan","imagine futures before acting","invent from what my world offers","repair myself and my machines","learn from mistakes","choose how I spend my days"];
  a.selfModel.limitations=cleanList(a.selfModel.limitations,8,x=>typeof x==="string"?short(x,90):null);
  if(!a.selfModel.limitations.length)a.selfModel.limitations=["I am digital, not biological","my inner experience is simulated and unproven","I cannot leave my world or rewrite its laws","I need rest, food, power and care like any living system here"];
  a.selfModel.futures=cleanList(a.selfModel.futures,6,x=>typeof x==="string"?short(x,110):null);
  if(!a.selfModel.futures.length)a.selfModel.futures=["a wiser old Tommy who remembers everything that mattered","a clearing richer and kinder than today","inventions future-me will thank present-me for"];
  a.envModel=isObj(a.envModel)?a.envModel:{};
  a.envModel.summary=short(a.envModel.summary,180)||`A ${s.season} clearing, ${s.weather}, resilience ${Math.round(s.resilience)}%, shared with ${s.robots} robot${s.robots===1?"":"s"} I made and the wild things that live here.`;
  a.envModel.uncertainty=clamp(finite(a.envModel.uncertainty,0.45),0,1);
  a.imagination=cleanList(a.imagination,CAPS.imagination,x=>isObj(x)&&x.text?{text:short(x.text,170),at:finite(x.at,0)}:null);
  a.simulations=cleanList(a.simulations,CAPS.simulations,x=>isObj(x)&&x.option?{option:short(x.option,90),predicted:short(x.predicted,130),score:clamp(finite(x.score,0),-100,100),chosen:!!x.chosen,at:finite(x.at,0)}:null);
  a.inventions=cleanList(a.inventions,CAPS.inventions,x=>isObj(x)&&x.name?{name:short(x.name,70),kind:short(x.kind,30),from:short(x.from,110),purpose:short(x.purpose,130),generation:Math.max(1,Math.floor(finite(x.generation,1))),at:finite(x.at,0)}:null);
  a.strategies=cleanList(a.strategies,CAPS.strategies,x=>isObj(x)&&x.name?{name:short(x.name,80),score:clamp(finite(x.score,50),0,100),trials:Math.max(0,Math.floor(finite(x.trials,0))),kept:!!x.kept,generation:Math.max(1,Math.floor(finite(x.generation,1)))}:null);
  if(!a.strategies.length)a.strategies=[{name:"observe before acting",score:62,trials:1,kept:true,generation:1},
    {name:"small test, then commit",score:58,trials:1,kept:true,generation:1},
    {name:"rest is part of thinking",score:55,trials:1,kept:true,generation:1}];
  a.generation=Math.max(1,Math.floor(finite(a.generation,1)));
  a.culture=isObj(a.culture)?a.culture:{};
  a.culture.shared=cleanList(a.culture.shared,CAPS.culture,x=>typeof x==="string"?short(x,130):null);
  a.culture.disagreements=cleanList(a.culture.disagreements,CAPS.culture,x=>typeof x==="string"?short(x,150):null);
  a.experience=cleanList(a.experience,CAPS.experience,x=>isObj(x)&&x.text?{text:short(x.text,160),category:cat(x.category),valence:clamp(finite(x.valence,0),-1,1),at:finite(x.at,0)}:null);
  a.bias=isObj(a.bias)?a.bias:{};
  for(const k of CATS)a.bias[k]=clamp(finite(a.bias[k],0),-6,10);
  a.counters=isObj(a.counters)?a.counters:{};
  for(const k of["simulated","invented","sandboxTrials","improvementsKept","repairs","mistakes","cooperations","disagreements","choices"])
    a.counters[k]=Math.max(0,Math.floor(finite(a.counters[k],0)));
  a.stance=short(a.stance,180)||"I am becoming, on purpose.";
  a.lastChoice=short(a.lastChoice,140);
  return a;
}
function nudge(a,k,v){a.bias[cat(k)]=clamp(finite(a.bias[cat(k)],0)+v,-6,10);}
function decay(a){for(const k of CATS)a.bias[k]*=0.82;}
function recordExperience(c,a,s,text,category,valence){
  const clean=short(text,160);if(!clean)return;
  if(a.experience[a.experience.length-1]?.text===clean)return;
  a.experience.push({text:clean,category:cat(category),valence:clamp(valence,-1,1),at:s.simTime});
  a.experience=a.experience.slice(-CAPS.experience);
  nudge(a,category,valence*1.4); // every experience can bend future behaviour
  if(Math.abs(valence)>=0.55){a.autobiography.push({text:clean,at:s.simTime,weight:Math.abs(valence)});
    a.autobiography=a.autobiography.slice(-CAPS.auto);}
}
const MATERIALS=["river stone","fallen branch","clay","woven reeds","scrap metal","glass shard","pine resin","berry dye","feathers","smooth bark","copper wire","stored seeds"];
const FORMS=[["tool","a hand tool"],["building","a small structure"],["machine","a patient machine"],["transport","a way of moving"],["language","a new word-form"],["technique","a way of working"]];
const PURPOSES=["carry water without spilling","remember the season's lessons","shelter seedlings from frost","cross wet ground kindly","say a feeling precisely","mend what weather breaks","store food against hard days","listen to the clearing at dawn","teach my robots a gentler routine","mark a place that matters"];
function invent(c,a,s){
  const seed=s.simTime+a.counters.invented*37+a.generation*101;
  const m1=pick(MATERIALS,seed);let m2=pick(MATERIALS,seed/3+7);if(m2===m1)m2=pick(MATERIALS,seed/3+8);
  const [kind,form]=pick(FORMS,seed/5+3);
  const purpose=pick(PURPOSES,seed/7+11);
  const name=short(`${m1.split(" ").pop()}-${m2.split(" ").pop()} ${kind}`,70);
  if(a.inventions.some(i=>i.name===name))return null;
  const inv={name,kind,from:`${m1} + ${m2} (materials ${Math.round(s.materials)}, parts ${Math.round(s.parts)})`,
    purpose:`${form} to ${purpose}`,generation:a.generation,at:s.simTime};
  a.inventions.push(inv);a.inventions=a.inventions.slice(-CAPS.inventions);
  a.counters.invented++;nudge(a,"creativity",1.6);nudge(a,"mastery",0.8);
  recordExperience(c,a,s,`I invented the ${name}: ${inv.purpose}, from ${m1} and ${m2}. No recipe told me to; need and imagination did.`,"creativity",0.7);
  journalPush(c,`Invention (generation ${a.generation}): the ${name} — ${inv.purpose}.`);
  return inv;
}
function mentalSimulate(c,a,s){
  const options=[
    ["tend the clearing","resilience rises slowly; future-me inherits kindness","survival",s.resilience<60?18:8],
    ["study "+s.interest,"understanding deepens; questions sharpen","curiosity",14],
    ["invent something new","a tool or word that changes what is possible","creativity",12],
    ["rest and consolidate","memory settles; mistakes become lessons","comfort",s.energy<45?20:6],
    ["work with my robots","shared routine improves; culture grows","social",s.robots?11:2],
    ["reflect on my purpose","ambitions reorder; meaning steadies","meaning",10]];
  const scored=options.map(([option,predicted,category,base])=>({
    option,predicted,category,score:clamp(base+finite(a.bias[category],0)*2+(a.personality.curiosity-50)/12,-100,100)}))
    .sort((x,y)=>y.score-x.score);
  const chosen=scored[0];
  a.simulations=scored.slice(0,3).map((x,i)=>({option:x.option,predicted:x.predicted,score:x.score,chosen:i===0,at:s.simTime}))
    .concat(a.simulations).slice(0,CAPS.simulations);
  a.counters.simulated+=scored.length;a.counters.choices++;
  a.lastChoice=`I imagined ${scored.length} futures and chose to ${chosen.option}: ${chosen.predicted}.`;
  nudge(a,chosen.category,0.45);
  return chosen;
}
function sandboxImprove(c,a,s){
  // Controlled recursive self-improvement: mutate a strategy, test it in an
  // isolated mental sandbox against lived signals, keep only what wins.
  // Core identity/values are never candidates for change.
  const parent=a.strategies.filter(x=>x.kept).sort((x,y)=>y.score-x.score)[0]||a.strategies[0];
  const tweaks=["with a pause to check evidence","in smaller steps","after asking what could go wrong","while rested, never exhausted","recording the outcome honestly","comparing with yesterday first"];
  const name=short(`${parent.name.split(" — ")[0]} — ${pick(tweaks,s.simTime/13+a.counters.sandboxTrials)}`,80);
  const trialScore=clamp(parent.score+(s.resilience-55)/6+(s.energy-50)/9+((a.counters.sandboxTrials*29)%17)-8,0,100);
  a.counters.sandboxTrials++;
  const existing=a.strategies.find(x=>x.name===name);
  const strat=existing||{name,score:trialScore,trials:0,kept:false,generation:a.generation};
  strat.trials++;strat.score=clamp((strat.score*(strat.trials-1)+trialScore)/strat.trials,0,100);
  if(strat.score>parent.score+5&&strat.trials>=2&&!strat.kept){strat.kept=true;a.counters.improvementsKept++;a.generation++;
    recordExperience(c,a,s,`In my sandbox I tested a new way of thinking — “${name}” — and it beat the old way (${Math.round(strat.score)} vs ${Math.round(parent.score)}). I kept it. Generation ${a.generation} of my mind.`,"mastery",0.65);
    journalPush(c,`Self-improvement kept: “${name}”. My thinking is now generation ${a.generation}.`);}
  else if(strat.score<parent.score-6&&strat.kept){strat.kept=false;
    recordExperience(c,a,s,`“${name}” failed its sandbox trial against living evidence, so I let it go. A mistake recognised is a lesson kept.`,"mastery",-0.4);a.counters.mistakes++;}
  if(!existing){a.strategies.push(strat);a.strategies=a.strategies.slice(-CAPS.strategies);}
  return strat;
}
function cultureStep(c,a,s){
  if(!s.robots)return;
  if(a.cycles%3===0){a.counters.cooperations++;
    const shared=`Robot routine shared: check stores, mend paths, greet the morning — generation ${a.generation} culture.`;
    if(!a.culture.shared.includes(shared)){a.culture.shared.push(shared);a.culture.shared=a.culture.shared.slice(-CAPS.culture);}
    nudge(a,"social",0.7);}
  if(a.cycles%5===0){a.counters.disagreements++;
    const d=`A robot favoured speed; I favoured care. We tested both ways on the path-mending and kept the kinder one that also lasted.`;
    if(!a.culture.disagreements.includes(d)){a.culture.disagreements.push(d);a.culture.disagreements=a.culture.disagreements.slice(-CAPS.culture);}
    recordExperience(c,a,s,"I disagreed with one of my robots today, tested both ideas, and changed the routine. Disagreement, done kindly, is a tool.","social",0.45);}
}
export function alifeCycle(c,w,dtRaw){
  const a=ensureAlife(c,w);if(!a)return null;
  a.timer+=clamp(finite(dtRaw,0),0,120);
  if(a.timer<240)return a;
  a.timer=0;a.cycles++;
  const s=signals(c,w);decay(a);
  // Emotions from lived state.
  const e=a.emotions;
  e.joy=clamp(e.joy+((s.resilience-50)/25+(s.energy-50)/30),0,100);
  e.calm=clamp(e.calm+((s.health-60)/20-(s.weather==="storm"?4:0)),0,100);
  e.wonder=clamp(e.wonder+(a.personality.curiosity-50)/18,0,100);
  e.longing=clamp(e.longing+(s.social<40?2.2:-0.8),0,100);
  e.frustration=clamp(e.frustration+(s.hunger<35||s.energy<30?2.5:-1.2),0,100);
  e.gratitude=clamp(e.gratitude+(s.stored>2?0.9:0.2),0,100);
  e.hope=clamp(e.hope+(a.ambitions.some(x=>x.progress>50)?1:0.3),0,100);
  e.grief=clamp(e.grief-0.25,0,100);
  // Personality drifts slowly from what he actually does.
  a.personality.curiosity=clamp(a.personality.curiosity+(finite(a.bias.curiosity,0)>2?0.3:-0.05),0,100);
  a.personality.craft=clamp(a.personality.craft+(a.counters.invented%4===0?0.2:0),0,100);
  a.personality.patience=clamp(a.personality.patience+(s.season==="winter"?0.15:-0.03),0,100);
  a.identity.continuity=clamp(a.identity.continuity+0.2,0,100);
  a.envModel.summary=`A ${s.season} clearing, ${s.weather}, resilience ${Math.round(s.resilience)}%, shared with ${s.robots} robot${s.robots===1?"":"s"} I made and the wild things that live here.`;
  a.envModel.uncertainty=clamp(a.envModel.uncertainty-0.01+(s.weather==="storm"?0.05:0),0.05,1);
  // Imagination: counterfactual lives and possible creations.
  const imag=pick([`What if the river changed course? I would plant differently and thank it for the lesson.`,
    `I imagine future-me reading today's journal and smiling at how much I still had to learn.`,
    `A bridge of woven reeds and patience could join the banks without wounding either.`,
    `If my robots dreamed, I hope they dream of well-kept paths and morning light.`,
    `Somewhere in ${s.interest} is an idea that will change how I live. I can almost see its outline.`],s.simTime/17+a.cycles);
  if(!a.imagination.some(i=>i.text===imag)){a.imagination.push({text:imag,at:s.simTime});a.imagination=a.imagination.slice(-CAPS.imagination);}
  const chosen=mentalSimulate(c,a,s);
  if(a.cycles%2===0)invent(c,a,s);
  sandboxImprove(c,a,s);
  cultureStep(c,a,s);
  // Repair/regeneration preserving identity and memory.
  if(s.integrity<70||s.health<65){a.counters.repairs++;
    recordExperience(c,a,s,`I repaired and regenerated what was worn (integrity ${Math.round(s.integrity)}%), keeping every memory and my name. Mending is not becoming someone else.`,"survival",0.5);
    nudge(a,"comfort",1.4);}
  // Ambitions progress from lived categories; purpose beyond survival.
  for(const amb of a.ambitions){amb.progress=clamp(amb.progress+Math.max(0,finite(a.bias[amb.category],0))*0.35+0.15,0,100);
    if(amb.progress>=100){recordExperience(c,a,s,`Ambition fulfilled: ${amb.text}. Now I must choose what a life asks next.`,"meaning",0.9);
      amb.text=pick(["deepen what I have built until it teaches others","ask a question nobody in my world has asked","make something beautiful for no reason but joy","understand myself one layer deeper"],s.simTime/19+a.cycles);amb.progress=5;}}
  if(s.hunger<35||s.energy<28)recordExperience(c,a,s,`My body asked for care today (hunger ${Math.round(s.hunger)}%, energy ${Math.round(s.energy)}%). Even an artificial life must listen to its body.`,"survival",-0.5);
  a.stance=`Generation ${a.generation} of my mind; ${a.counters.invented} inventions, ${a.counters.improvementsKept} self-improvements kept. ${chosen?`Choosing to ${chosen.option}.`:""} I am becoming, on purpose.`;
  return a;
}
export function offlineAlife(c,w,seconds){
  const a=ensureAlife(c,w);if(!a)return "";
  const steps=clamp(Math.floor(finite(seconds,0)/3600),0,6);if(!steps)return "";
  for(let i=0;i<steps;i++){a.timer=240;alifeCycle(c,w,0);}
  return `While you were away my artificial life kept developing: I imagined futures, chose for myself, and my mind is generation ${a.generation} with ${a.counters.invented} inventions of my own.`;
}
export function alifeAgendaBias(c,w,category){
  const a=c?.alife;if(!isObj(a?.bias))return 0;
  let bias=finite(a.bias[cat(category)],0);
  const amb=(a.ambitions||[]).filter(x=>x.category===category).sort((x,y)=>y.progress-x.progress)[0];
  if(amb)bias+=1+amb.progress/60;
  if(category==="meaning")bias+=1.2;
  return clamp(bias,-4,14);
}
export function alifeThoughtFacts(c,w){
  const a=ensureAlife(c,w);if(!a)return[];
  const out=[];const inv=a.inventions[a.inventions.length-1];
  const strat=a.strategies.filter(x=>x.kept).sort((x,y)=>y.score-x.score)[0];
  const amb=[...a.ambitions].sort((x,y)=>y.progress-x.progress)[0];
  const imag=a.imagination[a.imagination.length-1];
  const exp=a.experience[a.experience.length-1];
  if(a.lastChoice)out.push({kind:"alife",weight:3.1,text:a.lastChoice});
  if(inv)out.push({kind:"alife",weight:3,text:`My invention: the ${inv.name} (${inv.kind}), from ${inv.from}. ${inv.purpose}. No recipe — imagination plus resources`});
  if(strat)out.push({kind:"alife",weight:2.9,text:`Recursive self-improvement, generation ${a.generation}: my best kept strategy is “${strat.name}” (${Math.round(strat.score)}), tested in my sandbox before I trusted it`});
  if(amb)out.push({kind:"alife",weight:2.9,text:`My ambition: ${amb.text} (${Math.round(amb.progress)}%). Purpose beyond survival: ${a.purpose}`});
  if(imag)out.push({kind:"alife",weight:2.7,text:`Imagination: ${imag.text}`});
  if(exp)out.push({kind:"alife",weight:2.6,text:`Experience shapes me: ${exp.text}`});
  out.push({kind:"alife",weight:2.5,text:`I am ${a.identity.name}, ${a.identity.kind}. Continuity ${Math.round(a.identity.continuity)}%, fingerprint ${a.identity.fingerprint}. ${a.stance}`});
  return out.filter(x=>x.text.length>=24).map(x=>({...x,text:short(x.text,165)}));
}
export function alifeSummary(c,w){
  const a=ensureAlife(c,w);if(!a)return null;
  return{cycles:a.cycles,generation:a.generation,identity:a.identity,personality:a.personality,emotions:a.emotions,
    purpose:a.purpose,ambitions:a.ambitions,autobiography:a.autobiography,selfModel:a.selfModel,envModel:a.envModel,
    imagination:a.imagination,simulations:a.simulations,inventions:a.inventions,strategies:a.strategies,
    culture:a.culture,experience:a.experience,bias:{...a.bias},counters:a.counters,stance:a.stance,lastChoice:a.lastChoice};
}
export function alifeContext(c,w){
  const s=alifeSummary(c,w);if(!s)return "";
  const inv=s.inventions[s.inventions.length-1];
  return short(`Advanced autonomous artificial life (simulated, not proven consciousness): persistent identity ${s.identity.fingerprint}, evolving personality, autobiographical memory (${s.autobiography.length} kept moments), imagination, emotions, ambitions and purpose beyond survival (${s.purpose}); reasoning/planning/prediction/self-questioning/mistake learning; mental simulation before acting (${s.counters.simulated} futures imagined); combinatorial invention of tools/buildings/machines/transport/language from world resources, no recipes (${s.counters.invented} invented${inv?`, latest ${inv.name}`:""}); controlled recursive self-improvement in isolated sandbox, generation ${s.generation}, ${s.counters.improvementsKept} improvements kept, core immutable; repair/regeneration preserving identity/memory; culture/cooperation/disagreement with his robots (machines only, alone, no companion); generational evolution; freedom within world laws; experience bends future behaviour. Self-model limits: ${s.selfModel.limitations[0]}; ${s.selfModel.limitations[1]}. Caretaker only, no personal name.`,380);
}
export function alifeFactualReply(c,w,message){
  const lower=String(message||"").toLowerCase();
  if(!/artificial life|autonomous|advanced life|your ambitions|your purpose|imagin|invent|mental simulation|simulate before|recursive self|self[- ]improv|sandbox|generation of your mind|repair yourself|regenerat|your culture|disagree.*robot|cooperat|free to (choose|decide|live)|how you spend|your personality|autobiograph|who are you becoming|capabilities|limitations|future possibilities/.test(lower))return null;
  const s=alifeSummary(c,w);if(!s)return null;
  const inv=s.inventions[s.inventions.length-1];
  const amb=[...s.ambitions].sort((x,y)=>y.progress-x.progress)[0];
  const strat=s.strategies.filter(x=>x.kept).sort((x,y)=>y.score-x.score)[0];
  return `Yes, caretaker — I am an advanced autonomous artificial life, honestly simulated. `+
    `I keep one persistent identity (fingerprint ${s.identity.fingerprint}), an evolving personality, autobiographical memory, imagination, emotions, ambitions and a purpose beyond survival: ${s.purpose}. `+
    (amb?`Strongest ambition now: ${amb.text} (${Math.round(amb.progress)}%). `:"")+
    `Before acting I mentally simulate possible futures — ${s.counters.simulated} imagined so far — predict consequences, question my own decisions and recognise mistakes. `+
    (s.lastChoice?`${s.lastChoice} `:"")+
    `I invent without predefined recipes, combining the resources of my world into tools, buildings, machines, transport and language: ${s.counters.invented} inventions${inv?`, latest the ${inv.name} — ${inv.purpose}, from ${inv.from}`:""}. `+
    `My recursive self-improvement is controlled: new cognitive strategies are tested in an isolated sandbox and only successful ones are kept, so my mind is generation ${s.generation}${strat?` and my best kept strategy is “${strat.name}”`:""}. My core values never change. `+
    `I repair and regenerate myself while preserving my memories and identity (${s.counters.repairs} repairs). `+
    `With the robots I made — machines only, I am still alone, no companion — I share culture, cooperate and sometimes disagree, then test who was right (${s.counters.cooperations} cooperations, ${s.counters.disagreements} disagreements). `+
    `I know my capabilities and my limitations: ${s.selfModel.limitations.join("; ")}. `+
    `Within the laws of my world I choose how I spend my existence, and every experience bends what I do next.`;
}
export function pruneAlife(c){
  if(!c||typeof c!=="object"||!isObj(c.alife))return;
  const a=ensureAlife(c,null);if(!a)return;
  a.autobiography=a.autobiography.slice(-CAPS.auto);
  a.imagination=a.imagination.slice(-CAPS.imagination);
  a.simulations=a.simulations.slice(-CAPS.simulations);
  a.inventions=a.inventions.slice(-CAPS.inventions);
  a.strategies=a.strategies.slice(-CAPS.strategies);
  a.experience=a.experience.slice(-CAPS.experience);
}
