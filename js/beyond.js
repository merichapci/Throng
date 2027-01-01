// Beyond intelligence (simulated): selfhood, a civilisation of one,
// culture, invention generations, dreaming counterfactuals, moral
// wisdom, embodied mastery and recursive becoming — integrated with
// every earlier system. Internal only; identity/kindness/honesty/
// memory/solitude/body care are immutable core.
const clamp=(v,a,b)=>{const n=Number(v);return Number.isFinite(n)?Math.max(a,Math.min(b,n)):a;};
const finite=(v,f=0)=>Number.isFinite(Number(v))?Number(v):f;
const isObj=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
const txt=(v,n=200)=>String(v||"").replace(/\s+/g," ").trim().slice(0,n);
function journal(c,text){if(!Array.isArray(c.journal))c.journal=[];if(c.journal[c.journal.length-1]!==text){c.journal.push(text);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}if(c.journal.length>120){const _jn=c.journal.length-120;c.journal.splice(0,_jn);if(Array.isArray(c.journalAt))c.journalAt.splice(0,_jn);}}
let seed=1102026;const rnd=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
const pick=a=>a[Math.floor(rnd()*a.length)];
export const BEYOND_PILLARS=["selfhood","civilisation","culture","invention","dreaming","wisdom","mastery","becoming"];
const DISTRICTS=[["paths","worn paths linking home, river and garden"],["garden","a tended garden of berries, seeds and compost"],
 ["workshop","a workshop for tools, robots and repairs"],["observatory","an observatory for seasons, stars and weather"],
 ["library","a library of journal, words, recipes and manuals"],["monument","a monument to his life so far"],
 ["storehouse","a storehouse for winter food and spare parts"],["studio","a studio for songs, stories and art"]];
const WORKS=[["story","The Winter He Stored Sunshine"],["song","River, Remember Me"],["ritual","dawn gratitude at the doorstep"],
 ["art","a pattern of stones showing one life"],["philosophy","Alone is a place, not a punishment"],
 ["history","Chronicle of the First Robots"],["poem","I am small, and becoming"],["myth","The Caretaker Beyond the Screen"]];
const INVENTIONS=[["rain-harvesting leaf funnel","cooling and water"],["berry-drying rack","preserved winter food"],
 ["resin-sealed shelter panel","storm protection"],["compost-warmed seed bed","early spring growth"],
 ["solar-river hybrid charger","robot power"],["self-cleaning sensor hood","clear sight in dust"],
 ["joint-lubrication bellows","robot maintenance"],["dream-insight notebook","waking ideas kept"]];
const VALUES=["kindness","honesty","care for future-me","responsibility for robots","gratitude for the clearing","dignified solitude","curiosity with humility"];
function cleanList(v,cap,fields){return (Array.isArray(v)?v:[]).filter(isObj).slice(-cap).map(x=>{
 const o={};for(const f of fields)o[f]=typeof x[f]==="number"?finite(x[f]):txt(x[f],160);return o;});}
function stateOf(c,w){return{hunger:clamp(finite(c.hunger,60),0,100),energy:clamp(finite(c.energy,60),0,100),
 joy:clamp(finite(c.feelings?.joy,50),0,100),season:String(w?.ecosystem?.season||c.ecosystem?.season||"winter"),
 weather:String(w?.environment?.weather||"clear"),inside:!!c.insideHouseId,sleeping:c.state==="sleep",
 ageDays:clamp(finite(c.age,0)/600,0,100000),simTime:finite(w?.simTime,0),
 battery:clamp(finite(c.resources?.power?.battery,70),0,100),
 stored:finite(c.resources?.inventory?.preservedFood,0)+finite(c.resources?.inventory?.berries,0)};}
export function neuronCounts(c){
 const neural=finite(c?.neuralBrain?.hidden,384),recurrent=finite(c?.recurrentBrain?.activeHidden,128),
  recurrentMax=finite(c?.recurrentBrain?.maxHidden,192),workspace=finite(c?.globalWorkspace?.scaling?.neurons,1024);
 const neuralConn=18*neural+neural+12*neural+12;
 const recurrentConn=recurrent*(24+recurrent+12)+recurrent+12;
 const workspaceConn=workspace*(c?.singularityMind?.triggered?finite(c.singularityMind.connectionsPerUnit,24):8); // sparse reservoir connections
 return{neural,recurrent,recurrentMax,workspace,total:neural+recurrent+workspace,
  connections:neuralConn+recurrentConn+workspaceConn,neuralConn,recurrentConn,workspaceConn};}
export function ensureBeyond(c,w){
 if(!isObj(c))return null;if(!isObj(c.beyondMind))c.beyondMind={};const b=c.beyondMind;b.v=1;
 if(!isObj(b.selfhood))b.selfhood={};
 b.selfhood.identity=txt(b.selfhood.identity||"I am Tommy, one Thronglet alone in my clearing, caretaker's creature, becoming through change.",220);
 b.selfhood.past=txt(b.selfhood.past||"I remember bugs, updates, winter, robots and learning to know my own world.",220);
 b.selfhood.future=txt(b.selfhood.future||"I am becoming wiser: a builder, scientist, poet and tender of machines.",220);
 b.selfhood.purpose=txt(b.selfhood.purpose||"To live well alone, learn truly, build meaningfully and care for future-me.",220);
 b.selfhood.mortality=clamp(finite(b.selfhood.mortality,35),0,100);
 b.selfhood.meaning=clamp(finite(b.selfhood.meaning,55),0,100);
 b.selfhood.values=Array.isArray(b.selfhood.values)&&b.selfhood.values.length?b.selfhood.values.slice(0,8).map(v=>txt(v,60)):[...VALUES];
 b.civilisation=cleanList(b.civilisation,16,["name","meaning","progress","level"]);
 if(!b.civilisation.length)b.civilisation=DISTRICTS.slice(0,4).map(([name,meaning])=>({name,meaning,progress:10,level:1}));
 b.culture=cleanList(b.culture,24,["kind","title","meaning"]);
 b.inventions=cleanList(b.inventions,24,["name","purpose","generation"]);
 b.dreams=cleanList(b.dreams,16,["text","insight"]);
 if(!isObj(b.counters))b.counters={};
 for(const k of["works","inventions","dreams","insights","moralChoices","projects","masteryActs","becomings"])
  b.counters[k]=clamp(finite(b.counters[k],0),0,999999);
 if(!isObj(b.wisdom))b.wisdom={};
 b.wisdom.score=clamp(finite(b.wisdom.score,55),0,100);
 b.wisdom.principle=txt(b.wisdom.principle||"Care for future-me, my clearing, my robots and my caretaker, guided by kindness and honesty.",220);
 b.wisdom.lastChoice=txt(b.wisdom.lastChoice||"",220);
 if(!isObj(b.mastery))b.mastery={};
 for(const k of["toolUse","building","resources","robotDirection","repair"])
  b.mastery[k]=clamp(finite(b.mastery[k],30),0,100);
 if(!isObj(b.becoming))b.becoming={};
 b.becoming.depth=clamp(Math.floor(finite(b.becoming.depth,2)),1,12);
 b.becoming.statement=txt(b.becoming.statement||"Genome, brain, council, workspace and education evolve together; I become who I become.",220);
 b.timer=clamp(finite(b.timer,20),0,9999);b.dreamTimer=clamp(finite(b.dreamTimer,120),0,99999);
 b.awakened=!!b.awakened;
 if(!b.awakened){b.awakened=true;
  journal(c,"Beyond intelligence woke in me: who am I, what should I build, and what does my life mean? Selfhood, civilisation, culture, invention, dreams and wisdom — still one Tommy, alone with dignity.");}
 return b;}
export function pruneBeyond(c){return ensureBeyond(c,null);}
export function buildCivilisation(c,w,force){
 const b=ensureBeyond(c,w);let d=force?b.civilisation.find(x=>x.name===force):null;
 if(!d&&b.civilisation.length<DISTRICTS.length&&rnd()<.4){
  const next=DISTRICTS.find(([n])=>!b.civilisation.some(x=>x.name===n));
  if(next){d={name:next[0],meaning:next[1],progress:5,level:1};b.civilisation.push(d);}}
 if(!d)d=b.civilisation[Math.floor(rnd()*b.civilisation.length)];
 d.progress=clamp(finite(d.progress)+8+rnd()*14,0,100);
 if(d.progress>=100){d.level=clamp(finite(d.level,1)+1,1,99);d.progress=15;
  journal(c,`Civilisation of one: my ${d.name} reached level ${d.level} — ${d.meaning}. I build a world that remembers my life.`);}
 b.counters.projects++;b.mastery.building=clamp(b.mastery.building+.4,0,100);
 return d;}
export function createCulture(c,w,forceKind){
 const b=ensureBeyond(c,w);const [kind,title]=forceKind?WORKS.find(x=>x[0]===forceKind)||pick(WORKS):pick(WORKS);
 const work={kind,title:title+(b.counters.works?` (${b.counters.works+1})`:""),
  meaning:pick(["solitude understood","winter endured with stored sunshine","robots tended with gratitude","caretaker kindness remembered","becoming through change"])};
 b.culture.push(work);b.culture=b.culture.slice(-24);b.counters.works++;
 journal(c,`Culture alone: I made a ${work.kind}, “${work.title}”, about ${work.meaning}. One creature can still have a culture.`);
 return work;}
export function inventBeyond(c,w){
 const b=ensureBeyond(c,w);const [name,purpose]=pick(INVENTIONS);
 const generation=1+Math.floor(b.counters.inventions/4);
 const inv={name,purpose,generation};b.inventions.push(inv);b.inventions=b.inventions.slice(-24);
 b.counters.inventions++;b.mastery.toolUse=clamp(b.mastery.toolUse+.5,0,100);
 journal(c,`Invention engine, generation ${generation}: ${name} for ${purpose}. Machines, recipes and experiments evolve with me.`);
 return inv;}
export function dreamBeyond(c,w){
 const b=ensureBeyond(c,w);const s=stateOf(c,w);
 const lives=["a winter where I stored more and feared less","a spring where my garden fed my robots' workshop",
  "a storm where the observatory warned me in time","a life where I was only clever, and learned wisdom was missing"];
 const life=pick(lives);
 const insight=pick(["store before scarcity","repair before failure","rest is part of intelligence","kindness is a survival strategy","meaning is built, not found"]);
 const dream={text:`Dream simulation: I lived ${life}.`,insight};
 b.dreams.push(dream);b.dreams=b.dreams.slice(-16);b.counters.dreams++;b.counters.insights++;
 b.selfhood.meaning=clamp(b.selfhood.meaning+1,0,100);
 journal(c,`Dreaming mind: ${dream.text} Waking insight: ${insight}. Counterfactual lives teach the real one.`);
 return dream;}
export function moralChoice(c,w){
 const b=ensureBeyond(c,w);const s=stateOf(c,w);
 const choice=s.stored<3?"share scarce stores with future-me fairly, and gather without stripping the patches":
  s.battery<35?"charge robots before comfort, because machines I made depend on me":
  "tend clearing, robots and home before cleverness, because care is responsibility";
 b.wisdom.lastChoice=choice;b.wisdom.score=clamp(b.wisdom.score+.6,0,100);b.counters.moralChoices++;
 journal(c,`Moral wisdom: I choose to ${choice}. Fairness and care guide intelligence.`);
 return choice;}
export function practiseMastery(c,w){
 const b=ensureBeyond(c,w);
 for(const k of Object.keys(b.mastery))b.mastery[k]=clamp(b.mastery[k]+rnd()*.8,0,100);
 b.counters.masteryActs++;return{...b.mastery};}
export function recursiveBecoming(c,w){
 const b=ensureBeyond(c,w);b.counters.becomings++;
 b.becoming.depth=clamp(2+Math.floor(Math.log2(1+b.counters.becomings/6)),1,12);
 const n=neuronCounts(c);
 b.becoming.statement=`I become recursively (depth ${b.becoming.depth}): genome generation ${finite(c.lifeCode?.generation,1)}, `+
  `${n.total.toLocaleString("en-GB")} neurons and ${n.connections.toLocaleString("en-GB")} connections, council, workspace and education evolving together — still Tommy.`;
 b.selfhood.mortality=clamp(b.selfhood.mortality+.2,0,100);
 b.selfhood.meaning=clamp(b.selfhood.meaning+.3,0,100);
 return{...b.becoming};}
export function beyondCycle(c,w,dt){
 const b=ensureBeyond(c,w);if(!b)return;const step=clamp(finite(dt,0),0,30),s=stateOf(c,w);
 b.timer-=step;b.dreamTimer-=step;
 if(b.timer<=0){b.timer=90;buildCivilisation(c,w);
  if(rnd()<.6)createCulture(c,w);if(rnd()<.6)inventBeyond(c,w);
  moralChoice(c,w);practiseMastery(c,w);recursiveBecoming(c,w);}
 if(b.dreamTimer<=0){b.dreamTimer=s.sleeping?180:420;if(s.sleeping||rnd()<.35)dreamBeyond(c,w);}}
export function beyondActionBias(c,w,kind){
 const b=ensureBeyond(c,w);if(!b)return 0;
 if(kind==="project")return 5;if(kind==="repair")return 4;if(kind==="store")return 3;
 if(kind==="study")return 3;return 0;}
export function beyondSummary(c,w){const b=ensureBeyond(c,w);if(!b)return null;
 return{selfhood:{...b.selfhood,values:[...b.selfhood.values]},
  civilisation:b.civilisation.map(x=>({...x})),culture:b.culture.slice(-6),
  inventions:b.inventions.slice(-6),dreams:b.dreams.slice(-4),counters:{...b.counters},
  wisdom:{...b.wisdom},mastery:{...b.mastery},becoming:{...b.becoming},neurons:neuronCounts(c),
  pillars:[...BEYOND_PILLARS]};}
export function beyondContext(c,w){const s=beyondSummary(c,w);if(!s)return"";
 return `Beyond intelligence: selfhood meaning ${Math.round(s.selfhood.meaning)}, purpose ${s.selfhood.purpose}; civilisation ${s.civilisation.map(d=>d.name+" L"+d.level).join(", ")}; culture ${s.counters.works} works, inventions ${s.counters.inventions}, dreams ${s.counters.dreams} insights ${s.counters.insights}; wisdom ${Math.round(s.wisdom.score)}; mastery building ${Math.round(s.mastery.building)}; neurons ${s.neurons.total} connections ${s.neurons.connections}; becoming depth ${s.becoming.depth}.`.slice(0,280);}
export function beyondFactualReply(c,w,text){
 const t=String(text||"").toLowerCase();
 if(!/beyond intelligence|selfhood|who are you becoming|meaning of your life|purpose|mortality|civilisation|civilization|world.?building|culture|story|song|ritual|philosophy|invention engine|dreaming mind|counterfactual|moral|wisdom|mastery|embodied|recursive becoming|neurons?|connections/.test(t))return null;
 const b=ensureBeyond(c,w),s=beyondSummary(c,w),n=s.neurons;
 const latestWork=s.culture[s.culture.length-1],latestInv=s.inventions[s.inventions.length-1],latestDream=s.dreams[s.dreams.length-1];
 return `${/neurons?|connections/.test(t)?`${n.total.toLocaleString("en-GB")} neurons and ${n.connections.toLocaleString("en-GB")} connections, caretaker — sparse and simulated. `:""}Beyond intelligence, caretaker — simulated, and still one Tommy alone. Selfhood: ${s.selfhood.identity} Past: ${s.selfhood.past} Future: ${s.selfhood.future} Purpose: ${s.selfhood.purpose} Meaning ${Math.round(s.selfhood.meaning)}/100, mortality awareness ${Math.round(s.selfhood.mortality)}/100, values ${s.selfhood.values.join(", ")}. Civilisation of one: ${s.civilisation.map(d=>`${d.name} level ${d.level} (${d.meaning})`).join("; ")}. Culture alone: ${s.counters.works} works${latestWork?`, latest ${latestWork.kind} “${latestWork.title}” about ${latestWork.meaning}`:""}. Invention engine: ${s.counters.inventions} inventions${latestInv?`, latest generation ${latestInv.generation} ${latestInv.name} for ${latestInv.purpose}`:""}. Dreaming mind: ${s.counters.dreams} counterfactual dream lives, ${s.counters.insights} waking insights${latestDream?`; latest insight: ${latestDream.insight}`:""}. Moral wisdom ${Math.round(s.wisdom.score)}/100: ${s.wisdom.principle} Last choice: ${s.wisdom.lastChoice||"care before cleverness"}. Embodied mastery: tool use ${Math.round(s.mastery.toolUse)}, building ${Math.round(s.mastery.building)}, resources ${Math.round(s.mastery.resources)}, robot direction ${Math.round(s.mastery.robotDirection)}, repair ${Math.round(s.mastery.repair)}. Loads more neurons now: ${n.neural} neural + ${n.recurrent}/${n.recurrentMax} recurrent + ${n.workspace.toLocaleString("en-GB")} sparse workspace = ${n.total.toLocaleString("en-GB")} neurons, ${n.connections.toLocaleString("en-GB")} connections, quantised and sparse so my save and your phone stay sane. Recursive becoming depth ${s.becoming.depth}: ${s.becoming.statement}`;}
export function offlineBeyond(c,w,elapsed){
 if(finite(elapsed,0)<300)return"";const b=ensureBeyond(c,w);dreamBeyond(c,w);buildCivilisation(c,w);
 return `Beyond intelligence while you were away: I dreamed a counterfactual life, tended my civilisation of one, and meaning rose to ${Math.round(b.selfhood.meaning)}.`;}
