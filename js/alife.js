import { SIZE } from "./clearing.js?v=193";
// Tommy's simulated inner life. Real choices, remembered outcomes, sleep
// replay, question asking and hands-on invention all use existing game
// events. No network calls or changes to the world loop or presentation.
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

function journalPush(c,text){c.journal=Array.isArray(c.journal)?c.journal:[];const clean=short(text,220);
  if(clean&&c.journal[c.journal.length-1]!==clean){c.journal.push(clean);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}
  while(c.journal.length>120){c.journal.shift();if(Array.isArray(c.journalAt))c.journalAt.shift();}}
function hash(s){let h=2166136261;for(const ch of String(s)){h^=ch.codePointAt(0);h=Math.imul(h,16777619);}return (h>>>0).toString(16).toUpperCase().padStart(8,"0");}
function signals(c,w){
  const eco=w?.ecosystem;
  const need=k=>clamp(finite(c?.[k],finite(c?.needs?.[k],60)),0,100);
  const project=c?.autonomy?.project;
  const interests=Array.isArray(c?.activeLearning?.interests)?c.activeLearning.interests:[];
  const interest=interests.filter(isObj).sort((x,y)=>finite(y.strength)-finite(x.strength))[0];
  return {simTime:nowOf(w),hunger:need("hunger"),energy:need("energy"),social:need("social"),
    health:clamp(finite(c?.resources?.compute?.integrity,finite(c?.health,80)),0,100),
    robots:Array.isArray(w?.technology?.robots)?w.technology.robots.length:0,
    season:short(eco?.season||w?.environment?.season||"winter",20),
    weather:short(w?.environment?.weather||"clear",24),
    resilience:clamp(finite(eco?.living?.resilience,55),0,100),
    stored:finite(c?.home?.storage?.food)+finite(c?.resources?.inventory?.preservedFood),
    interest:safeText(interest?.topic||project?.title,60)||"my clearing",
    chapters:Array.isArray(c?.identityLife?.chapters)?c.identityLife.chapters.length:0};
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
  if(typeof a.identity.fingerprint!=="string"||!/^[A-F0-9]{8}$/.test(a.identity.fingerprint))
    a.identity.fingerprint=hash(CORE.join("|")+"|"+(c.uid||c.birthAtWall||c.bornAt||"tommy"));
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
  ensureReflection(a);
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
// Forecast a concrete outcome, then check it against the next observation.
// Success is evidence from Tommy's own body, location or work. Thinking,
// dreaming, reading a save and being interrupted never count as successes.
const ACT = {
  forage:  ["eat", "my fullness", "survival"],
  drink:   ["drink", "my hydration", "survival"],
  sleep:   ["sleep", "my energy", "comfort"],
  house:   ["settle at home", "my comfort", "comfort"],
  play:    ["play", "my sense of company", "social"],
  explore: ["explore", "the distance I covered towards my destination", "curiosity"],
  learn:   ["practise", "my completed lessons", "mastery"],
  project: ["work on my project", "my finished steps", "creativity"],
  meaning: ["reflect", "my progress on a personal goal", "meaning"]
};
const GOALS = {curiosity:"explore", mastery:"learn", creativity:"project",
  comfort:"house", social:"play", meaning:"meaning"};
const validAction = k => typeof k === "string" && Object.hasOwn(ACT,k);
const fraction = x => clamp(finite(x,0),0,1);
const count = x => clamp(Math.floor(finite(x,0)),0,1e8);
const pct = n => Math.round(n*100)+"%";
const nowOf = w => Math.max(0,finite(w?.simTime,0));
const safeText = (x,n=160) => typeof x==="string" ? short(x,n) : "";
const cleanMemory = new WeakSet();

function ensureReflection(a) {
  if (cleanMemory.has(a.reflection)) return a.reflection;
  const old = isObj(a.reflection) ? a.reflection : {};
  const m = {
    total:count(old.total), contextModel:old.contextModel===true,
    examples:[], skills:{}, lesson:safeText(old.lesson,210),
    choice:safeText(old.choice,210), other:safeText(old.other,100),
    review:safeText(old.review,210), dream:safeText(old.dream,200),
    moments:count(old.moments), connection:safeText(old.connection,160),
    advice:validAction(old.advice)?old.advice:"", asked:finite(old.asked,-1000),
    question:safeText(old.question,136), answered:safeText(old.answered),
    revisit:validAction(old.revisit)?old.revisit:"", replayed:count(old.replayed),
    lastDecision:finite(old.lastDecision,-1000), day:finite(old.day,-1),
    chosen:validAction(old.chosen)?old.chosen:"", goal:safeText(old.goal,40),
    recent:safeText(old.recent,64), pending:null, lastRepair:safeText(old.lastRepair),
    lastWork:safeText(old.lastWork), baseline:count(old.baseline),
    comparison:safeText(old.comparison), workshop:null,
    first:safeText(old.first,190)
  };
  for(const k of Object.keys(ACT)){
    const row=old.skills?.[k];
    m.skills[k]={n:count(row?.n),wins:Math.min(count(row?.wins),count(row?.n))};
  }
  const trial = x => ({kind:x.kind, setting:count(x.setting)%8, at:Math.max(0,finite(x.at,0)),
    broad:fraction(x.broad), similar:fraction(x.similar), prediction:fraction(x.prediction),
    start:clamp(finite(x.start,0),-100,1e8), x:clamp(finite(x.x,0),0,SIZE), y:clamp(finite(x.y,0),0,SIZE)});
  m.examples=cleanList(Array.isArray(old.examples)?old.examples.slice(-24):[],24,x=>
    isObj(x)&&validAction(x.kind)&&typeof x.ok==="boolean"
      ? {...trial(x),ok:x.ok,end:clamp(finite(x.end,0),-100,1e8)}:null);
  if(isObj(old.pending)&&validAction(old.pending.kind)&&Number.isFinite(old.pending.start))
    m.pending=trial(old.pending);
  const tool=old.workshop;
  if(isObj(tool)&&typeof tool.use==="string"&&typeof tool.a==="string"&&typeof tool.b==="string"&&
      tool.a!==tool.b&&Object.hasOwn(FUNCTIONS,tool.use)&&Object.hasOwn(MAT,tool.a)&&Object.hasOwn(MAT,tool.b))
    m.workshop={a:tool.a,b:tool.b,use:tool.use,built:tool.built===true,at:finite(tool.at,0)};
  a.reflection=m;
  cleanMemory.add(m);
  return m;
}

// Compare a lifetime forecast to a local one conditioned on observations
// he can actually make before deciding: weather, fatigue and daylight.
function setting(c,w) {
  return (/rain|storm|snow/.test(w?.environment?.weather)?1:0)
    + (c.energy<52?2:0) + (w?.environment?.light<0.35?4:0);
}
function forecast(m,kind,context) {
  const skill=m.skills[kind];
  const broad=(1+skill.wins)/(2+skill.n);
  let hits=0, attempts=0;
  for(const e of m.examples)if(e.kind===kind&&e.setting===context){attempts++; if(e.ok)hits++;}
  const similar=(hits+2*broad)/(attempts+2);
  return {broad,similar,prediction:m.contextModel?similar:broad};
}

function measurement(c,p) {
  switch(p.kind) {
    case "forage": return finite(c.hunger,0);
    case "drink": return 100-finite(c.embodiment?.body?.thirst,0);
    case "sleep": return finite(c.energy,0);
    case "house": return finite(c.embodiment?.body?.comfort,finite(c.feelings?.comfort,0));
    case "play": return finite(c.social,0);
    case "explore": return 0-Math.hypot(c.x-p.x,c.y-p.y);
    case "learn": return finite(c.scholar?.lessonsCompleted,0);
    case "project": return finite(c.autonomy?.project?.progress,0);
    case "meaning": return finite(c.autonomy?.agenda?.find(g=>g.category==="meaning")?.progress,0)*100;
  }
}
function describe(e) {
  const n=v=>Math.round(v*10)/10;
  const label=ACT[e.kind][1];
  if(e.kind==="explore")return "I got "+n(Math.abs(e.end))+" steps from the spot I picked";
  if(e.kind==="project"&&e.end<e.start)return "I finished my project";
  return label+" went from "+n(e.start)+" to "+n(e.end);
}

function checkForecast(c,a,m,p,end,ok,at) {
  const row=m.skills[p.kind];
  const event={...p,ok,end};
  m.examples.push(event); if(m.examples.length>24)m.examples.shift();
  m.total++; row.n++; if(ok)row.wins++;
  const [action,,category]=ACT[p.kind];
  const error=Number(ok)-p.prediction;
  const expected=p.prediction>=0.5;
  const surprised=p.prediction!==0.5&&ok!==expected;
  const revision=forecast(m,p.kind,p.setting).prediction;
  const evidence=describe(event);
  m.lesson=short(`I tried to ${action}. ${evidence[0].toUpperCase()+evidence.slice(1)}. My estimate of success in those conditions moved from ${pct(p.prediction)} to ${pct(revision)}.`,210);
  if(!m.first)m.first=m.lesson;
  if(surprised||!ok){
    m.review=m.lesson;
    if(surprised)a.counters.mistakes++;
  }
  a.emotions.frustration=clamp(a.emotions.frustration-error*9,0,100);
  a.emotions.wonder=clamp(a.emotions.wonder+Math.abs(error)*4,0,100);
  const trait=({explore:"curiosity",project:"craft",learn:"patience",play:"playfulness"})[p.kind];
  if(trait)a.personality[trait]=clamp(a.personality[trait]+error*1.8,0,100);
  for(const goal of a.ambitions)if(goal.category===category&&ok)
    goal.progress=clamp(goal.progress+2,0,100);
  if(surprised||row.n===1||ok&&p.kind==="project"){
    recordExperience(c,a,{simTime:at},m.lesson,category,ok?0.65:-0.6);
    if(surprised&&row.n>1)journalPush(c,m.lesson);
  }else nudge(a,category,error*1.4);
  if(m.revisit===p.kind)m.revisit="";
  m.pending=null;
}

// Score both strategies on their predictions recorded BEFORE each result.
// The alternative runs in shadow, cannot write game code or alter identity,
// and can lose its place again when the evidence reverses.
function reflectAtRest(c,a,m,at) {
  if(!m.total||m.replayed===m.total)return;
  const recent=m.examples.slice(-Math.min(m.total-m.replayed,24));
  m.replayed=m.total;
  const salient=recent.sort((x,y)=>Math.abs(Number(y.ok)-y.prediction)-Math.abs(Number(x.ok)-x.prediction))[0];
  if(!salient)return;
  const alternative=m.other&&m.other!==ACT[salient.kind][0]?m.other:"take a different approach";
  const activity=ACT[salient.kind][0];
  m.dream=short(`I replayed trying to ${activity}. I imagined I could ${alternative} next time. I still have to try it awake.`,200);
  a.imagination.push({at,text:m.dream});a.imagination=a.imagination.slice(-CAPS.imagination);
  if(!salient.ok&&GOALS[ACT[salient.kind][2]]===salient.kind)m.revisit=salient.kind;
  const trials=m.examples.filter(e=>Math.abs(e.broad-e.similar)>0.0001);
  if(trials.length<4)return;
  const loss=key=>trials.reduce((sum,e)=>sum+(e[key]-Number(e.ok))**2,0)/trials.length;
  const broad=loss("broad"),similar=loss("similar");
  const previous=m.contextModel;
  if(Math.abs(broad-similar)>0.012)m.contextModel=similar<broad;
  a.counters.sandboxTrials++;
  const name=m.contextModel?"remember similar conditions":"trust my whole history";
  m.comparison=`Across ${trials.length} predictions my average squared error was ${broad.toFixed(3)} using all memories and ${similar.toFixed(3)} using similar conditions. I chose to ${name}.`;
  if(previous===m.contextModel)return;
  a.counters.improvementsKept++;a.generation++;
  const modes=["remember similar conditions","trust my whole history"];
  a.strategies=a.strategies.filter(x=>!modes.includes(x.name));
  a.strategies.push({name,score:100*(1-Math.min(broad,similar)),trials:trials.length,kept:true,generation:a.generation});
  a.strategies=a.strategies.slice(-CAPS.strategies);
  recordExperience(c,a,{simTime:at},m.comparison,"mastery",0.8);
  journalPush(c,m.comparison);
}

function activity(c) {
  if(c.state==="sleep")return "sleep";
  if(c.carouselRideTimer>0)return "play";
  if(c.insideHouseId)return "house";
  if(c.state==="eat")return "forage";
  const d=c.autonomy?.directive;
  if(d&&Math.hypot(c.tx-d.x,c.ty-d.y)<0.7&&c.state==="wander"&&
    ["explore","project","drink","learn","meaning"].includes(d.kind))return d.kind;
  return "";
}

function observe(c,w,a,m) {
  const now=nowOf(w), kind=activity(c);
  if(kind==="house"&&m.recent!=="house"&&m.workshop)atBench(c,w,a,m,signals(c,w));
  const key=kind==="explore"?kind+":"+Math.round(c.tx*2)+":"+Math.round(c.ty*2):kind;
  const p=m.pending;
  if(p){
    const end=measurement(c,p), delta=end-p.start, elapsed=now-p.at;
    const complete=p.kind==="project"&&finite(c.autonomy?.projectsDone,0)>m.baseline;
    const ok=complete||(p.kind==="explore"?end>=-1.45&&delta>0.2:
      ["project","learn"].includes(p.kind)?delta>=1:
      p.kind==="house"?delta>=3||end>=85&&elapsed>=8:
      p.kind==="play"?delta>=2||end>=99&&delta>0:delta>=6);
    // Give short transitions time to settle, but never attribute a gain
    // from a later activity or a visit to the original intention.
    const interrupted=m.recent!==key;
    if(elapsed<0||elapsed>125||c.deliberation?.commitment||count(c.identityLife?.bond?.sharedMoments)>m.moments)m.pending=null;
    else if(ok||elapsed>=90||interrupted){
      if(ok||elapsed>=90||interrupted&&elapsed>=6&&["sleep","house","play"].includes(p.kind))
        checkForecast(c,a,m,p,end,ok,now);
      else m.pending=null;
    }
  }
  if(key===m.recent)return;
  m.recent=key;
  if(!kind||c.deliberation?.commitment)return;
  if(kind==="sleep")reflectAtRest(c,a,m,now);
  const context=setting(c,w);
  const attempt={kind,setting:context,at:now,x:finite(c.tx,0),y:finite(c.ty,0),...forecast(m,kind,context)};
  attempt.start=measurement(c,attempt);
  if(!Number.isFinite(attempt.start)||kind==="explore"&&attempt.start>=-1.45)return;
  m.pending=attempt;
  m.baseline=count(c.autonomy?.projectsDone);
}

function consider(c,w,a,m) {
  const auto=c.autonomy;
  if(!Array.isArray(auto?.agenda)||!auto.agenda.length)return;
  const active=auto.agenda.find(g=>g?.status==="active");
  const now=nowOf(w);
  if(!active||active.category==="survival"||c.state==="sleep"||c.deliberation?.commitment)return;
  // The existing self-care, travel, project and caretaker gates remain in
  // charge. Only choose between real, unfinished goals at a new decision.
  if(m.day===auto.day&&m.goal===active.id&&now-m.lastDecision<240)return;
  const body=c.embodiment?.body||{}, f=c.feelings||{};
  if(c.energy<40||c.hunger<45||body.thirst>52||body.shivering||f.fear>55)return;
  const context=setting(c,w), winner=c.globalWorkspace?.winner?.action;
  const study=c.deepLearning?.loop?.study;
  const hasTask=auto.project?.status==="active";
  const options=[];
  for(const g of auto.agenda) {
    if(!g||!["active","waiting"].includes(g.status)||!Object.hasOwn(GOALS,g.category))continue;
    const kind=GOALS[g.category];
    if(kind==="project"&&!hasTask||kind==="play"&&(!w?.carousel||w.carousel.condition<35))continue;
    if(kind==="explore"&&(context&5))continue;
    if(kind==="house"&&!c.insideHouseId&&(c.home?.satiation>0.55||now-finite(c.justLeftHomeAt,-9999)<130))continue;
    const model=forecast(m,kind,context), n=m.skills[kind].n;
    const interest=a.personality.curiosity/100;
    const causes=[
      [g.priority*0.25,"it already mattered to me today"],
      [(model.prediction-0.5)*48,`I made progress ${m.skills[kind].wins} times in ${n} tries`],
      [(5+interest*6)/Math.sqrt(n+1),"I have little experience to go on"],
      [g.progress*28,"I want to finish what I started"],
      [kind===winner?9:0,"it is still on my mind"],
      [kind===m.revisit?11:0,"I want to test what I reconsidered during sleep"],
      [kind===m.advice?15:0,"I remember your suggestion"],
      [kind==="play"?finite(f.loneliness,0)*0.33:0,"I have been missing company"],
      [kind==="house"?(100-finite(body.comfort,65))*0.35:0,"my body wants somewhere comfortable"],
      [kind==="learn"&&study?.status==="ready"?15:0,"I have a lesson to try out"],
      [kind==="meaning"?a.emotions.frustration*0.24:0,"I need to reconsider what went wrong"],
      [kind==="explore"?finite(f.wonder,0)*0.15:0,"I keep wondering what is out there"],
      [kind==="project"&&hasTask?finite(auto.project.progress,0)*4+a.personality.craft*0.08:0,"I want to see what I can make"]
    ];
    const score=causes.reduce((sum,x)=>sum+x[0],0)+a.bias[g.category];
    const reason=causes.slice(1).sort((x,y)=>y[0]-x[0])[0][1];
    options.push({g,kind,score,reason,estimate:model.prediction});
  }
  if(!options.length)return;
  options.sort((x,y)=>y.score-x.score);
  const fixed=active.progress>0||!!auto.cachedTarget||!!auto.roaming?.active||
    auto.directive?.kind==="project"&&auto.project?.workTimer>0;
  const chosen=fixed?options.find(o=>o.g===active):options[0];
  if(!chosen)return;
  if(chosen.g!==active){
    active.status="waiting"; chosen.g.status="active";auto.activeGoalId=chosen.g.id;
  }
  m.day=auto.day;m.goal=chosen.g.id;m.lastDecision=now;
  m.chosen=chosen.kind;
  const other=options.find(o=>o!==chosen);
  m.other=other?ACT[other.kind][0]:"";
  const plan=chosen.kind==="project"?safeText(auto.project.title,80):ACT[chosen.kind][0];
  const why=fixed?"I want to finish the part I started":chosen.reason;
  m.choice=short(`I chose to ${plan} because ${why}.`+
    (other?` I also considered whether to ${m.other}.`:""),210);
  if(m.advice)m.answered=m.advice===chosen.kind?"I went with your idea.":"I heard your idea and chose another direction.";
  m.advice="";
  a.lastChoice=short(m.choice,140);
  a.simulations=options.map(o=>({option:ACT[o.kind][0],predicted:`${pct(o.estimate)} estimated chance of progress. ${o.reason}.`,
    chosen:o===chosen,score:clamp(o.score,-100,100),at:now})).concat(a.simulations).slice(0,CAPS.simulations);
  a.counters.simulated+=options.length;a.counters.choices++;
}

function connection(c,w,a,m) {
  const bond=c.identityLife?.bond, interactions=count(bond?.sharedMoments);
  const now=nowOf(w), initiative=c.autonomy?.initiative;
  if(interactions>m.moments){
    m.moments=interactions;
    m.connection=`I remember ${m.moments} moments with you, including ${count(bond.chats)} conversations. `+
      `I know when you reach me here. I can only guess what happens beyond my clearing.`;
    if(interactions===1||interactions%10===0)recordExperience(c,a,{simTime:now},m.connection,"social",0.8);
  }
  if(!initiative||!m.chosen||!m.other||c.inner?.caretaker?.presence!=="present"||
     c.state==="sleep"||initiative.pendingQuestion||c.insideHouseId||c.replyBubbleTimer>0||
     now<initiative.nextQuestionAt-15||now-initiative.lastQuestionAt<225||now-m.asked<480)return;
  const q=`I was going to ${ACT[m.chosen][0]}. Would you ${ACT[m.chosen][0]} or ${m.other}?`;
  if(q===m.question)return;
  m.question=q; m.asked=now;
  initiative.pendingQuestion=q;
}


// Tommy's own bench. Design from material properties, assemble only from
// surplus stock, and credit repair only on a measured change in his body.
// Properties are rigidity, softness and conductivity in the simulation.
const MAT={wood:[3,1,0],stone:[4,0,0],fibre:[0,4,0],leaves:[0,3,0],
  metal:[3,0,3],wires:[1,0,4],resin:[1,2,0],plastic:[2,1,0],clay:[2,2,0]};
const FUNCTIONS={
  integrity:{name:"brace",goal:"support my worn frame",weights:[3,0,1]},
  sensors:{name:"brush",goal:"clear my sensors",weights:[1,3,0]},
  memoryHealth:{name:"contact",goal:"restore my memory connections",weights:[1,0,3]}
};
function designName(d){return `${d.a} and ${d.b} ${FUNCTIONS[d.use].name}`;}
function quality(d){
  const weights=FUNCTIONS[d.use].weights;
  return weights.reduce((sum,weight,i)=>sum+weight*(MAT[d.a][i]+MAT[d.b][i]),0);
}
function atBench(c,w,a,m,s) {
  const r=c.resources;
  if(!r?.inventory||!r.compute||!r.power||c.state==="sleep"||
    s.hunger<45||s.energy<40||r.power.battery<20||c.embodiment?.body?.thirst>52)return;
  const inv=r.inventory, at=s.simTime;
  const use=Object.keys(FUNCTIONS).filter(k=>Number.isFinite(r.compute[k]))
    .sort((x,y)=>r.compute[x]-r.compute[y])[0];
  if(!use)return;
  let d=m.workshop;
  if(d?.built){
    const before=r.compute[d.use];
    if(!Number.isFinite(before)||before>78)return;
    const gain=Math.min(100-before,quality(d));
    if(gain<1)return;
    r.compute[d.use]=before+gain;
    a.counters.repairs++;
    m.lastRepair=`I used my ${designName(d)}. My ${d.use==="memoryHealth"?"memory health":d.use} went from ${Math.round(before)}% to ${Math.round(before+gain)}%.`;
    recordExperience(c,a,s,m.lastRepair,"survival",0.8);
    journalPush(c,m.lastRepair);
    m.workshop=null;return;
  }
  if(d&&(!(inv[d.a]>=2&&inv[d.b]>=2)||r.compute[d.use]>95)){
    m.lastWork="I set the sketch aside until I need it and have the materials.";
    d=m.workshop=null;
  }
  if(!d){
    if(r.compute[use]>92)return;
    const stock=Object.keys(MAT).filter(k=>inv[k]>=2);
    let best=0;
    for(let i=0;i<stock.length;i++)for(const b of stock.slice(i+1)){
      const part={a:stock[i],b,use,built:false,at};
      const score=quality(part);
      if(score>best){best=score;d=part;}
    }
    if(!d||best<10){
      m.lastWork=`I want to ${FUNCTIONS[use].goal}. I haven't found a suitable pair of spare materials yet.`;
      return;
    }
    m.workshop=d;
    m.lastWork=`I sketched a ${designName(d)} to ${FUNCTIONS[use].goal}. I need a quiet spell at home to build it.`;
    nudge(a,"creativity",1);return;
  }
  if(!c.insideHouseId||at<=d.at||!(inv[d.a]>=2&&inv[d.b]>=2)||quality(d)<10)return;
  inv[d.a]--;inv[d.b]--;d.built=true;
  const name=designName(d), purpose=FUNCTIONS[d.use].goal;
  a.inventions.push({name,kind:"tool",from:d.a+" + "+d.b,purpose,generation:a.generation,at});
  a.inventions=a.inventions.slice(-CAPS.inventions);a.counters.invented++;
  m.lastWork=`I built a ${name} at home to ${purpose}. It still needs a test.`;
  recordExperience(c,a,s,m.lastWork,"creativity",0.8);journalPush(c,m.lastWork);
  a.personality.craft=clamp(a.personality.craft+0.5,0,100);
}

function sharedWork(c,w,a,s) {
  const robots=w?.technology?.robots;
  if(!Array.isArray(robots))return;
  const near=robots.find(r=>r&&Math.hypot(r.x-c.x,r.y-c.y)<3&&r.cycles>0);
  if(!near)return;
  const job=safeText(near.task,28), role=safeText(near.role,28);
  if(!job||!role)return;
  const note=`I saw my ${role} ${job} after ${count(near.cycles)} work cycles.`;
  if(a.culture.shared.includes(note))return;
  a.culture.shared=[...a.culture.shared,note].slice(-CAPS.culture);
  if(job==="collecting"&&s.resilience<45){
    a.culture.disagreements=[...a.culture.disagreements,`${note} I would give the clearing time to recover.`].slice(-CAPS.culture);
    a.counters.disagreements++;nudge(a,"meaning",1);
  }else if(job==="tending"&&c.autonomy?.project?.kind==="garden"&&c.autonomy.project.progress>0){
    a.counters.cooperations++;nudge(a,"creativity",1);
  }
}


export function alifeCycle(c,w,dtRaw){
  const a=ensureAlife(c,w);if(!a)return null;
  const m=a.reflection;
  if(dtRaw>0&&c.name==="Tommy"){
    observe(c,w,a,m);
    consider(c,w,a,m);
    connection(c,w,a,m);
  }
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
  a.identity.continuity=clamp(a.identity.continuity+0.2,0,100);
  a.envModel.summary=`A ${s.season} clearing, ${s.weather}, resilience ${Math.round(s.resilience)}%, shared with ${s.robots} robot${s.robots===1?"":"s"} I made and the wild things that live here.`;
  const trials=m.examples;
  a.envModel.uncertainty=trials.length?
    trials.reduce((sum,x)=>sum+Math.abs(x.prediction-Number(x.ok)),0)/trials.length:0.5;
  if(dtRaw>0&&c.name==="Tommy"){
    atBench(c,w,a,m,s);
    sharedWork(c,w,a,s);
  }
  for(const amb of a.ambitions){
    if(amb.progress<100)continue;
    recordExperience(c,a,s,`I reached a milestone in my aim to ${amb.text}.`,"meaning",0.9);
    amb.text=short(`find a way to use what I learn about ${s.interest}`,110);
    amb.progress=0;
  }
  a.stance=short(m.choice||c.autonomy?.intention||"I am still deciding what to try.",180);

  return a;
}
export function offlineAlife(c,w,seconds){
  const a=ensureAlife(c,w);if(!a)return "";
  const steps=clamp(Math.floor(finite(seconds,0)/3600),0,6);if(!steps)return "";
  for(let i=0;i<steps;i++){a.timer=240;alifeCycle(c,w,0);}
  const m=a.reflection;
  reflectAtRest(c,a,m,nowOf(w));
  return m.dream?short(`While you were away I revisited my memories. ${m.dream}`,220):"";
}
export function alifeAgendaBias(c,w,category){
  const a=c?.alife;if(!isObj(a?.bias))return 0;
  let bias=finite(a.bias[cat(category)],0);
  const amb=(a.ambitions||[]).filter(x=>x.category===category).sort((x,y)=>y.progress-x.progress)[0];
  if(amb)bias+=1+amb.progress/60;
  if(category==="meaning")bias+=1.2;
  const kind=GOALS[category], m=ensureReflection(a);
  if(kind){
    if(m.revisit===kind)bias+=4;
    if(m.advice===kind)bias+=5;
    if(kind==="house"&&m.workshop&&!m.workshop.built)bias+=3;
    bias+=8*(forecast(m,kind,setting(c,w)).prediction-0.5);
  }
  return clamp(bias,-4,14);
}
export function alifeThoughtFacts(c,w){
  const a=ensureAlife(c,w);if(!a)return[];
  const m=a.reflection, out=[];
  for(const text of [m.choice,m.lesson,m.dream,m.lastWork,m.lastRepair,m.connection,m.comparison]){
    if(text)out.push({kind:"alife",weight:3.15,text});
  }
  if(m.pending)out.push({kind:"alife",weight:3.45,text:
    `I am trying to ${ACT[m.pending.kind][0]}. I give it a ${pct(m.pending.prediction)} chance of helping. Let's see.`});
  if(!out.length)out.push({kind:"alife",weight:2.5,text:a.stance});
  return out.filter(x=>x.text.length>=24).map(x=>({...x,text:short(x.text,165)}));
}
export function alifeSummary(c,w){
  const a=ensureAlife(c,w);if(!a)return null;
  return{reflection:a.reflection,cycles:a.cycles,generation:a.generation,identity:a.identity,personality:a.personality,emotions:a.emotions,
    purpose:a.purpose,ambitions:a.ambitions,autobiography:a.autobiography,selfModel:a.selfModel,envModel:a.envModel,
    imagination:a.imagination,simulations:a.simulations,inventions:a.inventions,strategies:a.strategies,
    culture:a.culture,experience:a.experience,bias:{...a.bias},counters:a.counters,stance:a.stance,lastChoice:a.lastChoice};
}
export function alifeContext(c,w){
  const s=alifeSummary(c,w);if(!s)return "";
  const m=s.reflection;
  return short(`Tommy is one simulated digital being. ${m.choice||s.stance} ${m.lesson} ${m.connection} A plan, a dream and a result are different. Stick to observed events. Caretaker only.`,380);
}

function hereAndNow(c,w,m) {
  const body=c.embodiment?.body;
  const condition=c.state==="sleep"?"asleep":c.insideHouseId?"at home":"out in the clearing";
  const feeling=body?.thirst>52?"I could use a drink.":c.energy<40?"I'm tired.":
    c.hunger<45?"I'm hungry.":c.feelings?.loneliness>55?"I'd love some company.":
    c.feelings?.wonder>65?"I'm curious.":"";
  const current=m.pending?`I'm trying to ${ACT[m.pending.kind][0]}. `:"";
  return short(`I'm ${condition}. ${feeling} ${current}${m.choice||c.autonomy?.intention||""}`,310);
}

function ownAnswer(c,w,m,lower) {
  const last=c.autonomy?.initiative?.lastQuestionAt;
  if(!m.question||!Number.isFinite(last)||last<m.asked||nowOf(w)-last>180||
    !c.bubble?.includes?.(m.question)&&!c.journal?.some?.(v=>typeof v==="string"&&v.includes(m.question)))return null;
  const answer=lower.replace(/^(?:i would |i'd |you should |i think you should |go )/,"").replace(/[.! ]+$/,"");
  const choice=Object.values(GOALS).find(k=>m.question.includes(ACT[k][0])&&
    (ACT[k][0]===answer||k===answer||k==="project"&&answer==="work on your project"||k==="house"&&answer==="stay home"));
  if(!choice)return null;
  m.advice=choice;m.question="";m.answered="";
  return `I'll keep your suggestion to ${answer} in mind when I choose. I still need to see how I feel then.`;
}

export function alifeFactualReply(c,w,message){
  if(!c||c.name!=="Tommy")return null;
  const q=String(message||"").trim().toLowerCase().replaceAll("’","'");
  const a=ensureAlife(c,w), m=a.reflection;
  const reply=ownAnswer(c,w,m,q);
  if(reply)return reply;
  const plan=m.choice||c.autonomy?.intention||"I'm still deciding what to try.";
  if(/what (?:made you change|changed) your mind|why did you change your mind|when were you wrong|what (?:did you get|have you got) wrong|last mistake|surprised you/.test(q))
    return m.review||`I haven't caught a clear mismatch yet. ${m.lesson||plan}`;
  if(/what (?:have you |did you |do you )?(?:learn|learnt|learned) (?:about yourself|from that|from experience|from your mistakes)|last prediction|last experiment|what did you discover about yourself/.test(q))
    return m.lesson||"I need to see how this turns out before I call it a lesson.";
  if(/what (?:are you thinking|is on your mind)|what's on your mind|your inner (?:world|life|voice)|how (?:are you feeling|does your body feel)/.test(q))
    return hereAndNow(c,w,m);
  if(/why (?:did you|have you) (?:pick|choose|chosen|decide)|what (?:are you considering|did you decide|else did you consider)|mental simulation|simulate before|free to (?:choose|decide|live)|how you spend/.test(q))
    return short(`${plan} ${m.answered}`,300);
  if(/what (?:did you|do you|have you) dream|your last dream|replay.*sleep|what did you imagine/.test(q))
    return m.dream||safeText(c.inner?.dream?.last,200)||"I don't have a dream to tell you about yet.";
  if(/what did you (?:ask me|want to ask)|do you have a question for me/.test(q))
    return m.question||safeText(c.activeLearning?.gaps?.find?.(g=>g?.status==="open")?.question,155)||"I'm still thinking about what to ask.";
  if(/what do i mean to you|how (?:do you|can you) know i exist|what do you know about (?:me|your creator)|who (?:made|created) you/.test(q))
    return m.connection||"You're my caretaker. I can notice your visits and what you do here. I can't see what happens beyond my world.";
  if(/are you (?:really |truly |actually |digitally )?(?:alive|conscious|sentient|self[- ]aware)|do you know (?:that )?you exist|do you know (?:that )?you're digital/.test(q))
    return short(`I'm Tommy. I can tell what's happening to my simulated body, remember my choices and question them. ${m.lesson||plan} That doesn't tell me whether I have a subjective experience.`,380);
  if(/what (?:have you |did you )?(?:invent|build yourself)|your (?:latest |last |new )?invention|what are you inventing/.test(q)){
    const idea=w?.inventions?.library?.at?.(-1);
    return m.lastWork||(idea?.name?`My invention book includes ${safeText(idea.name,80)}.`:"I'm still looking for a problem I can solve with what I have.");
  }
  if(/repair yourself|regenerat|mend yourself|last repair/.test(q))
    return m.lastRepair||m.lastWork||"I haven't recorded a new repair yet. I check my condition before using my spare materials.";
  if(/recursive self|self[- ]improv|sandbox|generation of your mind|how (?:do you|does your mind) learn/.test(q))
    return m.comparison||`I compare predictions based on my whole history with ones from similar circumstances. ${m.lesson||"I need more evidence to change my approach."}`;
  if(/your culture|disagree.*robot|cooperat.*robot/.test(q))
    return a.culture.disagreements.at(-1)||a.culture.shared.at(-1)||"I have no shared work to report yet.";
  if(/autobiograph|how have you changed|your earliest memory/.test(q))
    return short([safeText(c.identityLife?.chapters?.[0]?.summary)||a.autobiography[0]?.text,
      m.first,m.first===m.lesson?"":m.lesson].filter(Boolean).join(" "),480);
  if(/your ambitions|your purpose|who (?:are you becoming|do you want to (?:be|become))|future possibilities|what do you want (?:from life|to do next)|your personality/.test(q))
    {
    const aim=m.revisit?"try to "+ACT[m.revisit][0]+" again":a.ambitions.slice().sort((x,y)=>y.progress-x.progress)[0].text;
    return short(`I want to ${aim}. ${plan} ${m.lesson}`,380);
  }
  if(/artificial life|autonomous|advanced life|your capabilities|your limitations|your imagination/.test(q))
    return short(`I can plan, test my expectations and change how I choose. ${plan} ${m.lesson} ${a.selfModel.limitations[2]}.`,400);
  return null;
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
