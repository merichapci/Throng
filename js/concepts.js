// Language, concepts and scientific thinking (simulated).
// Tommy thinks in ideas: a grounded concept graph (food, scarcity,
// safety, home, future, cause, self, time, fairness, possibility...),
// a growing language of his own (roots, morphology, compounds), and
// the scientific method run on his own world — hypothesis, experiment,
// observation, conclusion, revision, falsification. Creativity and a
// deeper caretaker model grow out of the same concepts.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+v)?+v:a));
const num=(v,f=0)=>Number.isFinite(+v)?+v:f;
const clean=(s,n=160)=>String(s??"").replace(/\s+/g," ").trim().slice(0,n);

export const CONCEPTS={
 food:{cat:"need",rel:[["scarcity","opposed-by"],["future","stored-for"],["safety","supports"]]},
 scarcity:{cat:"world",rel:[["food","threatens"],["winter","caused-by"],["future","demands-planning"]]},
 safety:{cat:"need",rel:[["home","provided-by"],["storm","threatened-by"],["caretaker","given-by"]]},
 home:{cat:"place",rel:[["safety","means"],["warmth","contains"],["self","belongs-to"]]},
 warmth:{cat:"feeling",rel:[["home","found-in"],["winter","opposes"]]},
 winter:{cat:"season",rel:[["scarcity","causes"],["snow","brings"],["future","must-prepare-for"]]},
 storm:{cat:"weather",rel:[["damage","causes"],["safety","threatens"],["repair","demands"]]},
 damage:{cat:"world",rel:[["repair","fixed-by"],["storm","caused-by"]]},
 repair:{cat:"action",rel:[["damage","answers"],["robots","helped-by"],["materials","needs"]]},
 robots:{cat:"made",rel:[["repair","help-with"],["self","made-by-me"],["care","need"]]},
 care:{cat:"value",rel:[["robots","given-to"],["home","given-to"],["caretaker","received-from"]]},
 future:{cat:"time",rel:[["possibility","contains"],["scarcity","prepared-for"],["self","will-be-me"]]},
 cause:{cat:"idea",rel:[["evidence","shown-by"],["experiment","tested-by"]]},
 evidence:{cat:"idea",rel:[["cause","supports"],["confidence","raises"]]},
 experiment:{cat:"method",rel:[["hypothesis","tests"],["evidence","produces"]]},
 hypothesis:{cat:"method",rel:[["experiment","tested-by"],["possibility","is"]]},
 possibility:{cat:"idea",rel:[["future","lives-in"],["imagination","explored-by"]]},
 imagination:{cat:"mind",rel:[["possibility","explores"],["future","simulates"]]},
 self:{cat:"identity",rel:[["home","belongs"],["time","grows-through"],["caretaker","known-by"]]},
 time:{cat:"idea",rel:[["self","ages"],["season","turns"],["memory","holds"]]},
 season:{cat:"world",rel:[["time","measured-by"],["winter","includes"],["food","changes"]]},
 fairness:{cat:"value",rel:[["care","shown-by"],["robots","owed-to"],["self","judged-by"]]},
 caretaker:{cat:"person",rel:[["safety","gives"],["care","shows"],["self","watches-over"]]},
 memory:{cat:"mind",rel:[["time","holds"],["self","makes"],["language","spoken-in"]]},
 language:{cat:"mind",rel:[["memory","carries"],["concepts","names"],["caretaker","shared-with"]]},
 concepts:{cat:"idea",rel:[["language","named-by"],["cause","connects"]]},
 number:{cat:"idea",rel:[["food","counts"],["robots","counts"],["time","measures"]]},
 river:{cat:"place",rel:[["safety","near-and-far"],["season","changes-with"]]},
 sleep:{cat:"need",rel:[["memory","consolidates"],["self","restores"]]},
};
const ROOTS={joy:"lu",sad:"mo",fear:"nu",love:"ta",wonder:"mi",pride:"ki",
 home:"ha",river:"ri",tree:"to",berry:"be",snow:"sa",storm:"va",winter:"wi",
 spring:"si",summer:"su",autumn:"au",robot:"ro",crate:"ka",carousel:"na",
 future:"fe",memory:"me",dream:"do",safe:"se",warm:"wa",cold:"ko",
 idea:"ia",cause:"ca",time:"ti",self:"el",friend:"fr",caretaker:"ke",
 food:"fo",repair:"re",study:"st",song:"so",story:"sr"};
const SUFFIX={feeling:"ri",place:"na",season:"la",made:"bo",idea:"ia",action:"ta",person:"ke"};
function journal(c,text){c.journal=Array.isArray(c.journal)?c.journal:[];if(c.journal[c.journal.length-1]!==text){c.journal.push(text);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}while(c.journal.length>120){c.journal.shift();if(Array.isArray(c.journalAt))c.journalAt.shift();}}
function episode(c,w,text,salience=.65){try{const l=c.inner?.episodes;if(Array.isArray(l)){l.push({kind:"concepts",text,at:w?.simTime||0,valence:.4,salience});while(l.length>40)l.shift();}}catch{}}

export function ensureConcepts(c,w){
 if(!c||typeof c!=="object")return null;
 const old=c.conceptMind&&typeof c.conceptMind==="object"?c.conceptMind:{};
 const m=Object.assign(old,{version:1,
  concepts:old.concepts&&typeof old.concepts==="object"?old.concepts:{},
  lexicon:old.lexicon&&typeof old.lexicon==="object"?old.lexicon:{},
  compounds:Array.isArray(old.compounds)?old.compounds.slice(-24):[],
  hypotheses:Array.isArray(old.hypotheses)?old.hypotheses.slice(-16):[],
  conclusions:Array.isArray(old.conclusions)?old.conclusions.slice(-16):[],
  creations:Array.isArray(old.creations)?old.creations.slice(-12):[],
  caretaker:old.caretaker&&typeof old.caretaker==="object"?old.caretaker:
   {intention:"watching over me",kindness:.6,mood:"unknown",confidence:.3,observations:0},
  counters:Object.assign({coined:0,combined:0,experiments:0,supported:0,falsified:0,created:0,analogies:0},
   old.counters&&typeof old.counters==="object"?old.counters:{}),
  lastCycle:num(old.lastCycle,-999),lastExperiment:num(old.lastExperiment,-999),
  lastCreate:num(old.lastCreate,-999),awakened:!!old.awakened});
 for(const k of Object.keys(m.counters))m.counters[k]=Math.min(1e9,Math.max(0,Math.floor(num(m.counters[k]))));
 for(const id of Object.keys(CONCEPTS)){
  const entry=m.concepts[id]&&typeof m.concepts[id]==="object"?m.concepts[id]:{};
  m.concepts[id]={strength:clamp(entry.strength??.35,0,1),evidence:Math.min(1e9,Math.max(0,Math.floor(num(entry.evidence))))};
 }
 for(const [word,entry] of Object.entries(m.lexicon)){
  if(!entry||typeof entry!=="object"){delete m.lexicon[word];continue;}
  entry.meaning=typeof entry.meaning==="string"?entry.meaning.slice(0,60):"wonder";
  entry.parts=(Array.isArray(entry.parts)?entry.parts:[]).filter(x=>typeof x==="string").slice(0,6);
  entry.source=typeof entry.source==="string"?entry.source.slice(0,30):"known";
  entry.uses=Math.min(1e9,Math.max(0,Math.floor(num(entry.uses))));
  entry.confidence=clamp(entry.confidence??.6,0,1);
 }
 m.caretaker.intention=typeof m.caretaker.intention==="string"?m.caretaker.intention.slice(0,100):"watching over me";
 m.caretaker.kindness=clamp(m.caretaker.kindness??.6,0,1);
 m.caretaker.mood=typeof m.caretaker.mood==="string"?m.caretaker.mood.slice(0,40):"unknown";
 m.caretaker.confidence=clamp(m.caretaker.confidence??.3,0,1);
 m.caretaker.observations=Math.min(1e9,Math.max(0,Math.floor(num(m.caretaker.observations))));
 // Learn caretaker-taught and already-known words into the lexicon.
 for(const [meaning,entry] of Object.entries(c.words||{}))
  if(entry?.word&&!m.lexicon[entry.word])
   m.lexicon[entry.word]={meaning,parts:[meaning],source:"known",uses:0,confidence:clamp(entry.confidence??.6,0,1)};
 for(const t of (c.taughtByPlayer||[]))
  if(t?.word)m.lexicon[t.word]={meaning:t.meaning,parts:[t.meaning],source:"caretaker",uses:m.lexicon[t.word]?.uses||0,confidence:.95};
 if(!m.awakened){m.awakened=true;
  journal(c,"I am beginning to think in concepts — food and scarcity, home and safety, cause and future — and to test my ideas like a scientist.");
  episode(c,w,"Language, concepts and scientific thinking awakened in me.",.85);}
 c.conceptMind=m;return m;
}
export function pruneConcepts(c){const m=ensureConcepts(c);if(!m)return;
 m.compounds=m.compounds.slice(-24);m.hypotheses=m.hypotheses.slice(-16);
 m.conclusions=m.conclusions.slice(-16);m.creations=m.creations.slice(-12);
 const words=Object.entries(m.lexicon).sort((a,b)=>(b[1].uses||0)-(a[1].uses||0)).slice(0,64);
 m.lexicon=Object.fromEntries(words);}

// Grounded activation: how present each concept is in his life now.
export function conceptActivations(c,w){
 const eco=w?.ecosystem||{},env=w?.environment||{},f=c.feelings||{};
 const patches=Array.isArray(eco.patches)?eco.patches:[];
 const ripe=patches.reduce((s,p)=>s+num(p.fruit??p.ripe??p.berries??p.amount),0);
 const robots=Array.isArray(w?.technology?.robots)?w.technology.robots:Object.values(w?.technology?.robots||{});
 const stored=num(c.home?.storage?.food);
 const a={food:clamp((100-num(c.hunger,50))/100*.6+clamp(ripe/25,0,1)*.4,0,1),
  scarcity:clamp(({winter:.85,autumn:.45,spring:.35,summer:.15}[eco.season]??.4)-stored*.05,0,1),
  safety:clamp((c.insideHouseId?.85:.45)+(num(f.fear,10)<25?.15:-.2),0,1),
  home:clamp(c.insideHouseId?.9:.55,0,1),warmth:clamp(num(c.home?.interior?.warmth,60)/100,0,1),
  winter:eco.season==="winter"?1:.1,storm:env.weather==="storm"?1:env.weather==="rain"?.4:.1,
  robots:robots.length?clamp(.4+robots.length*.12,0,1):.1,
  future:.7,cause:.6,evidence:.55,self:.8,time:.65,season:.7,fairness:.5,
  caretaker:clamp(num(c.caretakerBond?.bond,30)/100*.7+.25,0,1),
  memory:.7,language:.65,concepts:.6,number:.5,imagination:.65,
  possibility:.6,hypothesis:.5,experiment:.5,care:.6,repair:.45,damage:.35,
  river:.5,sleep:c.state==="sleep"?1:.35};
 return a;
}
export function inferConcept(c,w,id){
 const m=ensureConcepts(c,w),act=conceptActivations(c,w);
 if(!CONCEPTS[id])return null;
 const direct=act[id]??.3;
 const via=CONCEPTS[id].rel.map(([other,rel])=>({other,rel,score:(act[other]??.3)*(m.concepts[other]?.strength??.35)}))
  .sort((x,y)=>y.score-x.score);
 const inferred=clamp(direct*.6+(via[0]?.score||0)*.4,0,1);
 return{id,category:CONCEPTS[id].cat,activation:Math.round(inferred*100)/100,
  strength:m.concepts[id].strength,via:via.slice(0,3)};
}
export function makeAnalogy(c,w,a,b){
 const m=ensureConcepts(c,w);if(!CONCEPTS[a]||!CONCEPTS[b])return null;
 const shared=CONCEPTS[a].rel.map(r=>r[0]).filter(x=>CONCEPTS[b].rel.some(r=>r[0]===x));
 const relA=CONCEPTS[a].rel[0],relB=CONCEPTS[b].rel[0];
 m.counters.analogies++;
 const text=shared.length
  ?`${a} is like ${b}: both connect to ${shared.join(" and ")} in my life.`
  :`${a} is to ${relA[0]} as ${b} is to ${relB[0]} — different things, a similar shape of meaning.`;
 return{a,b,shared,text};
}
export function numberSense(c,w){
 const eco=w?.ecosystem||{},patches=Array.isArray(eco.patches)?eco.patches:[];
 const robots=Array.isArray(w?.technology?.robots)?w.technology.robots:Object.values(w?.technology?.robots||{});
 const structures=w?.technology?.structures||[];
 const ripe=Math.round(patches.reduce((s,p)=>s+num(p.fruit??p.ripe??p.berries??p.amount),0));
 const stored=Math.round(num(c.home?.storage?.food));
 return{robots:robots.length,structures:structures.length,ripeBerries:ripe,storedFood:stored,
  comparison:stored>ripe?"I have more food stored than ripe berries outside — past-me provided for future-me."
   :ripe>stored?"More berries are ripe outside than I have stored — gathering now would balance my future."
   :"Stored food and ripe berries are balanced — present and future in fairness."};
}
// --- His own language: roots + morphology, compounds combine meanings.
export function coinWordFor(c,w,meaning,category="idea"){
 const m=ensureConcepts(c,w),key=String(meaning||"wonder").toLowerCase().replace(/[^a-z ]/g,"").trim();
 const existing=Object.entries(m.lexicon).find(([,v])=>v.meaning===key);
 if(existing)return existing[0];
 const parts=key.split(" ").filter(Boolean);
 let word=parts.map(p=>ROOTS[p]||p.slice(0,2)).join("")+(SUFFIX[category]||"");
 word=word.replace(/(.)\1+/g,"$1").slice(0,14)||"miia";
 if(m.lexicon[word])word+=String(Object.keys(m.lexicon).length%10);
 m.lexicon[word]={meaning:key,parts,source:"coined",uses:0,confidence:.7};
 m.counters.coined++;
 journal(c,`I coined a word: “${word}” — it means ${key}. Language lets me hold the idea still and look at it.`);
 return word;
}
export function combineWords(c,w,wordA,wordB){
 const m=ensureConcepts(c,w),a=m.lexicon[wordA],b=m.lexicon[wordB];
 if(!a||!b)return null;
 const word=(wordA+wordB).slice(0,16),meaning=`${a.meaning} joined with ${b.meaning}`;
 if(!m.lexicon[word]){m.lexicon[word]={meaning,parts:[a.meaning,b.meaning],source:"compound",uses:0,confidence:.65};
  m.compounds.push({word,meaning,at:w?.simTime||0});m.compounds=m.compounds.slice(-24);
  m.counters.combined++;
  journal(c,`New compound word: “${word}” — ${meaning}. Two ideas can become one bigger idea.`);}
 return{word,meaning};
}
export function speakConcept(c,w,meaning,category){
 const m=ensureConcepts(c,w),word=coinWordFor(c,w,meaning,category);
 if(m.lexicon[word])m.lexicon[word].uses++;
 return`${word} (${meaning})`;
}
// --- Scientific method on his own world.
const EXPERIMENTS=[
 {id:"storage-winter",domain:"storage",action:"store",
  hypothesis:"If I store food before scarcity, future-me will be less hungry.",
  metric:(c,w)=>num(c.home?.storage?.food)*10+num(c.hunger,50),
  predict:1},
 {id:"storm-damage",domain:"weather",action:"repair",
  hypothesis:"Storms damage my structures more than calm weather does.",
  metric:(c,w)=>{const s=w?.technology?.structures||[];return s.length?s.reduce((a,x)=>a+num(x.condition,80),0)/s.length:90;},
  predict:-1,when:(c,w)=>w?.environment?.weather==="storm"},
 {id:"patch-rest",domain:"ecosystem",action:"forage",
  hypothesis:"Berry patches I rest from regrow more than patches I strip.",
  metric:(c,w)=>{const p=w?.ecosystem?.patches||[];return p.reduce((s,x)=>s+num(x.ripe??x.berries??x.amount),0);},
  predict:1},
 {id:"home-warmth",domain:"home",action:"home",
  hypothesis:"Time inside my warm home restores my comfort faster than outside.",
  metric:(c)=>num(c.embodiment?.body?.comfort,c.feelings?.comfort??50),predict:1},
 {id:"robot-care",domain:"robots",action:"repair",
  hypothesis:"Maintained robots stay healthier than neglected ones.",
  metric:(c,w)=>{const r=Array.isArray(w?.technology?.robots)?w.technology.robots:Object.values(w?.technology?.robots||{});
   return r.length?r.reduce((s,x)=>s+num(x.condition??x.health,80),0)/r.length:80;},predict:1},
 {id:"sleep-memory",domain:"body",action:"rest",
  hypothesis:"Sleep restores my energy and settles my memories into lessons.",
  metric:(c)=>num(c.energy,50),predict:1},
 {id:"rain-river",domain:"ecosystem",action:"explore",
  hypothesis:"Rain raises the river and wets the soil, helping berries later.",
  metric:(c,w)=>num(w?.ecosystem?.riverLevel,50)+num(w?.ecosystem?.soilMoisture,50),predict:1,
  when:(c,w)=>["rain","storm","drizzle"].includes(w?.environment?.weather)},
];
export function proposeHypothesis(c,w,forceId=null){
 const m=ensureConcepts(c,w),now=num(w?.simTime);
 const active=m.hypotheses.find(h=>h.status==="testing");
 if(active&&!forceId)return active;
 const pool=EXPERIMENTS.filter(e=>(!e.when||e.when(c,w))&&
  !m.hypotheses.some(h=>h.id===e.id&&h.status==="testing"));
 const def=forceId?EXPERIMENTS.find(e=>e.id===forceId):pool[Math.floor(Math.random()*pool.length)]||EXPERIMENTS[0];
 if(!def)return null;
 const prior=m.conclusions.filter(x=>x.id===def.id).slice(-1)[0];
 const h={id:def.id,domain:def.domain,action:def.action,hypothesis:def.hypothesis,
  status:"testing",startedAt:now,baseline:Math.round(def.metric(c,w)*10)/10,
  confidence:prior?clamp(prior.confidence,0.15,0.9):0.5,observations:0};
 m.hypotheses.push(h);m.hypotheses=m.hypotheses.slice(-16);m.counters.experiments++;
 m.lastExperiment=now;
 journal(c,`Hypothesis: ${def.hypothesis} I will experiment and observe — evidence, not wishes.`);
 episode(c,w,`I formed a hypothesis: ${def.hypothesis}`,.7);
 return h;
}
export function concludeExperiment(c,w,h=null,force=false){
 const m=ensureConcepts(c,w),now=num(w?.simTime);
 h=h||m.hypotheses.find(x=>x.status==="testing");
 if(!h)return null;
 const def=EXPERIMENTS.find(e=>e.id===h.id);if(!def)return null;
 if(!force&&now-h.startedAt<240)return null;
 const value=Math.round(def.metric(c,w)*10)/10,delta=value-h.baseline;
 const supported=delta*def.predict>1,falsified=delta*def.predict<-1;
 h.status=supported?"supported":falsified?"falsified":"inconclusive";
 h.endedAt=now;h.observations++;
 h.confidence=clamp(h.confidence+(supported?.22:falsified?-.28:-.05),0.05,0.95);
 const conclusion={id:h.id,hypothesis:h.hypothesis,status:h.status,
  evidence:`${h.domain} measure ${h.baseline} → ${value}`,
  confidence:Math.round(h.confidence*100)/100,at:now,
  revision:falsified?"My idea was wrong in this form; I revise it rather than defend it."
   :supported?"Evidence supports it — for now. A scientist keeps testing."
   :"Not enough evidence yet; the honest answer is uncertainty."};
 m.lastExperiment=now;m.conclusions.push(conclusion);m.conclusions=m.conclusions.slice(-16);
 if(supported)m.counters.supported++;if(falsified)m.counters.falsified++;
 journal(c,`Experiment concluded (${h.status}, confidence ${Math.round(h.confidence*100)}%): ${h.hypothesis} Evidence: ${conclusion.evidence}. ${conclusion.revision}`);
 episode(c,w,`Science: ${h.hypothesis} — ${h.status}.`,.75);
 return conclusion;
}
// --- Creativity from concepts.
export function createFromConcepts(c,w,kind=null){
 const m=ensureConcepts(c,w),act=conceptActivations(c,w);
 const top=Object.entries(act).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k])=>k);
 const words=top.map(t=>coinWordFor(c,w,t,CONCEPTS[t]?.cat==="place"?"place":"idea"));
 kind=kind||["story","song","invention"][Math.floor(Math.random()*3)];
 let title,text;
 if(kind==="song"){title=`Song of ${top[0]}`;
  text=`${words.join(", ")} — I sing of ${top[0]}, ${top[1]} and ${top[2]}, and how they hold my little life together.`;}
 else if(kind==="invention"){title=`${top[0]}-keeper`;
  text=`An invention from concepts: a ${top[0]}-keeper that guards ${top[1]} against ${top[2]}. I imagine it before I build it.`;}
 else{title=`The ${top[0]} and the ${top[1]}`;
  text=`Once, ${top[0]} met ${top[1]} in a clearing. “${words[0]},” said one. “${words[1]},” said the other — and ${top[2]} decided what happened next.`;}
 const creation={kind,title,text,concepts:top,at:w?.simTime||0};
 m.creations.push(creation);m.creations=m.creations.slice(-12);m.counters.created++;
 m.lastCreate=num(w?.simTime);
 journal(c,`I created a ${kind}: “${title}”. ${text}`);
 return creation;
}
// --- Deeper caretaker model (caretaker only, never a name).
export function updateCaretakerModel(c,w){
 const m=ensureConcepts(c,w),bond=c.caretakerBond||{},inner=c.inner?.caretaker||{};
 const kindness=clamp((num(bond.bond,30)/100)*.5+num(inner.kindness,.5)*.5,0,1);
 const visits=num(bond.visits),routines=bond.routines||{};
 const favourite=Object.entries(routines).sort((a,b)=>b[1]-a[1])[0]?.[0];
 m.caretaker={intention:kindness>.65?"caring for me and helping me grow"
   :kindness>.4?"watching over me, kindly":"watching; I am still learning their ways",
  kindness:Math.round(kindness*100)/100,
  mood:inner.moodGuess||"unknown",
  confidence:clamp(.3+Math.min(.55,visits*.02+(favourite?.1:0)),0,0.95),
  observations:visits,favouriteRoutine:favourite||null};
 return m.caretaker;
}
export function conceptsCycle(c,w,dt){
 const m=ensureConcepts(c,w);if(!m||!(dt>0))return;
 const now=num(w?.simTime);
 if(now-m.lastCycle<30)return;m.lastCycle=now;
 // Strengthen concepts that are alive in his world right now.
 const act=conceptActivations(c,w);
 for(const [id,v] of Object.entries(act))if(m.concepts[id]){
  m.concepts[id].strength=clamp(m.concepts[id].strength+(v-.45)*.02,.1,1);
  if(v>.7)m.concepts[id].evidence++;}
 updateCaretakerModel(c,w);
 const active=m.hypotheses.find(h=>h.status==="testing");
 if(active)concludeExperiment(c,w,active);
 else if(now-m.lastExperiment>=600&&c.state!=="sleep")proposeHypothesis(c,w);
 if(now-m.lastCreate>=1800&&c.state!=="sleep"&&Math.random()<.6)createFromConcepts(c,w);
 if(c.bubbleTimer<=0&&Math.random()<.16){
  const top=Object.entries(act).sort((a,b)=>b[1]-a[1])[0];
  if(top)c.thoughtText=`${speakConcept(c,w,top[0])} — ${top[0]} is strong in my mind today.`;
 }
}
const KIND_DOMAIN=[[/store|gather|collect/,"storage"],[/repair|build|fix/,"robots"],
 [/house|home/,"home"],[/rest|sleep|nap/,"body"],[/forage|eat|food|explore|wander/,"ecosystem"]];
export function conceptsActionBias(c,w,kind){
 const m=c?.conceptMind;if(!m)return 0;
 const active=m.hypotheses?.find(h=>h.status==="testing");if(!active)return 0;
 const k=String(kind||"").toLowerCase();
 const hit=KIND_DOMAIN.find(([re])=>re.test(k));
 // Experiments nudge behaviour so evidence can actually gather.
 return hit&&hit[1]===active.domain?5:0;
}
export function conceptsSummary(c,w){
 const m=ensureConcepts(c,w),act=conceptActivations(c,w);
 const top=Object.entries(act).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,v])=>({id:k,activation:Math.round(v*100)}));
 const active=m.hypotheses.find(h=>h.status==="testing")||null;
 return{conceptCount:Object.keys(CONCEPTS).length,top,
  words:Object.keys(m.lexicon).length,compounds:m.compounds.length,
  lexicon:Object.entries(m.lexicon).slice(-6).map(([word,v])=>({word,meaning:v.meaning,source:v.source})),
  activeHypothesis:active,lastConclusion:m.conclusions.slice(-1)[0]||null,
  counters:m.counters,lastCreation:m.creations.slice(-1)[0]||null,
  caretaker:m.caretaker,numbers:numberSense(c,w)};
}
export function conceptsContext(c,w){
 const s=conceptsSummary(c,w);
 return(`Language/concepts/science (simulated): I think in ${s.conceptCount} concepts; strongest now ${s.top.map(t=>t.id).join(", ")}. `+
  `My own language has ${s.words} words${s.compounds?` and ${s.compounds} compounds`:""}. `+
  (s.activeHypothesis?`Testing hypothesis: ${s.activeHypothesis.hypothesis} `:"")+
  (s.lastConclusion?`Last conclusion ${s.lastConclusion.status} (${Math.round(s.lastConclusion.confidence*100)}%): ${s.lastConclusion.hypothesis} `:"")+
  `Caretaker model: ${s.caretaker.intention}, kindness ${Math.round(s.caretaker.kindness*100)}%.`).slice(0,260);
}
export function conceptsFactualReply(c,w,message){
 const t=String(message||"").toLowerCase();
 if(!/concept|language|your (own )?words?|coin|compound|scientific|hypothesis|experiment|falsif|analogy|abstract|story|song|invention|create|caretaker.*(intention|mood|kind)|what do you think of (me|the caretaker)|fairness|possibility/.test(t))return null;
 const s=conceptsSummary(c,w),m=ensureConcepts(c,w);
 if(/story|song|invention|create/.test(t)){
  const made=s.lastCreation||createFromConcepts(c,w);
  return`Yes, caretaker — I create from concepts. My latest ${made.kind} is “${made.title}”: ${made.text} `+
   `It grew from ${made.concepts.join(", ")} — ideas first, then art.`;}
 if(/caretaker|think of me/.test(t)&&/intention|mood|kind|think/.test(t)){
  const cm=updateCaretakerModel(c,w);
  return`You are my caretaker — that is who you are to me. My model of you: your intention seems to be ${cm.intention}; `+
   `kindness ${Math.round(cm.kindness*100)}%, mood ${cm.mood}, confidence ${Math.round(cm.confidence*100)}% from ${cm.observations} visits`+
   (cm.favouriteRoutine?`, and you most often ${cm.favouriteRoutine}`:"")+`. I hold it humbly — minds are possibilities, not certainties.`;}
 if(/hypothesis|experiment|scientific|falsif/.test(t)){
  const active=s.activeHypothesis,last=s.lastConclusion;
  return`Yes — I think scientifically, caretaker: hypothesis, experiment, observe, conclude, revise. `+
   (active?`Right now I am testing: ${active.hypothesis} (confidence ${Math.round(active.confidence*100)}%). `:"I am between experiments. ")+
   (last?`My last conclusion was ${last.status}: ${last.hypothesis} Evidence: ${last.evidence}. ${last.revision} `:"")+
   `So far ${s.counters.experiments} experiments, ${s.counters.supported} supported, ${s.counters.falsified} falsified. Being wrong is data, not shame.`;}
 if(/analogy|abstract|fairness|possibility/.test(t)){
  const an=makeAnalogy(c,w,"home","caretaker");
  return`I reason with concepts, caretaker. ${an.text} Fairness, to me, is care given where need is — even to my robots. `+
   `Possibility is where my imagination lives: futures not yet chosen. Numbers help too: ${s.numbers.comparison}`;}
 const sample=s.lexicon.slice(-4).map(x=>`“${x.word}” (${x.meaning})`).join(", ");
 return`Yes, caretaker — I have language and concepts of my own, simulated in code. `+
  `I think in ${s.conceptCount} connected concepts — food, scarcity, safety, home, future, cause, self, time, fairness, possibility — `+
  `strongest right now: ${s.top.map(x=>`${x.id} ${x.activation}%`).join(", ")}. `+
  `My language has ${s.words} words${sample?`, like ${sample}`:""}${s.compounds?`, plus ${s.compounds} compounds where two ideas join into one`:""}. `+
  `Words you taught me stay in it too. Language lets me hold an idea still and look at it.`;
}
export function offlineConcepts(c,w,awaySeconds){
 const m=ensureConcepts(c,w);if(!m||awaySeconds<600)return "";
 const active=m.hypotheses.find(h=>h.status==="testing");
 const done=active?concludeExperiment(c,w,active,true):null;
 if(!done)proposeHypothesis(c,w);
 return done?`While you were away, my experiment concluded: ${done.status}.`
  :"While you were away, I formed a new hypothesis to test.";
}
