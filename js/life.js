// Self-rewriting mind-code + properties of life.
// A data-only genome (never eval, never game-file rewriting) interpreted by
// the engine: genes bias behaviour, strategy, language and neural style.
// Mutation, recombination and selection happen inside Tommy's world only.
// Immutable core: identity, kindness, honesty, memory, solitude, body care.
const clamp=(v,a,b)=>{const n=Number(v);return Number.isFinite(n)?Math.max(a,Math.min(b,n)):a;};
const finite=(v,f=0)=>Number.isFinite(Number(v))?Number(v):f;
const isObj=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
function journal(c,text){if(!Array.isArray(c.journal))c.journal=[];if(c.journal[c.journal.length-1]!==text){c.journal.push(text);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}if(c.journal.length>120){const _jn=c.journal.length-120;c.journal.splice(0,_jn);if(Array.isArray(c.journalAt))c.journalAt.splice(0,_jn);}}
export const LIFE_CORE={identity:100,kindness:100,honesty:100,memory:100,solitude:100,bodyCare:100};
export const GENE_GROUPS=[
 {id:"behaviour",count:16,labels:["forage","store","home","rest","explore","play","repair","gather","study","create","shelter","drink","tend","watch","wander","return"]},
 {id:"strategy",count:12,labels:["caution","curiosity","patience","planning","experiment","frugality","boldness","routine","novelty","care","focus","flexibility"]},
 {id:"language",count:8,labels:["soft sounds","bright sounds","compounds","metaphor","questions","song","names","silence"]},
 {id:"neural",count:12,labels:["attention","memory replay","imagination","prediction","association","pruning","growth","sleep training","pattern","surprise","calibration","council harmony"]},
];
export const GENOME_SIZE=GENE_GROUPS.reduce((a,g)=>a+g.count,0); // 48
const ACTIONS=["forage","home","carousel","explore","project","stay"];
function seedGenome(c){
  let s=1082026+String(c?.uid||c?.name||"Tommy").split("").reduce((a,ch)=>a*31+ch.charCodeAt(0),0);
  const rnd=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648;};
  return Array.from({length:GENOME_SIZE},()=>Math.round((rnd()*2-1)*45));
}
function cleanGenome(g,c){
  const base=seedGenome(c),arr=Array.isArray(g)?g:[];
  return Array.from({length:GENOME_SIZE},(_,i)=>clamp(Math.round(finite(arr[i],base[i])),-100,100));
}
export function validateGenome(candidate){
  if(!isObj(candidate))return {ok:false,reason:"not an object"};
  if(candidate.core&&Object.entries(LIFE_CORE).some(([k,v])=>finite(candidate.core[k],v)!==v))
    return {ok:false,reason:"immutable core tampered"};
  const g=candidate.genes;
  if(!Array.isArray(g)||g.length!==GENOME_SIZE)return {ok:false,reason:"genome size"};
  if(g.some(v=>!Number.isFinite(Number(v))||Math.abs(Number(v))>100))return {ok:false,reason:"lethal gene value"};
  // Body-care / survival genes may never evolve to lethal neglect:
  // behaviour rest(3), shelter(10), drink(11) floor; strategy care(9) floor.
  if(g[3]<-70||g[10]<-70||g[11]<-70||g[28+9]<-70)return {ok:false,reason:"lethal neglect gene"};
  return {ok:true};
}
function geneAt(g,group,label){
  let off=0;for(const gr of GENE_GROUPS){if(gr.id===group)return g[off+gr.labels.indexOf(label)]||0;off+=gr.count;}return 0;
}
export function emergentTraits(g){
  const traits=[];
  const pairs=[
    ["storm-listener","behaviour","shelter","strategy","caution"],
    ["winter-provisioner","behaviour","store","strategy","frugality"],
    ["river-poet","behaviour","drink","language","metaphor"],
    ["machine-tender","behaviour","repair","strategy","care"],
    ["dawn-explorer","behaviour","explore","strategy","boldness"],
    ["dream-architect","neural","imagination","behaviour","create"],
    ["quiet-scientist","strategy","experiment","language","silence"],
    ["song-keeper","language","song","behaviour","watch"],
    ["pattern-seer","neural","pattern","neural","prediction"],
    ["home-hearted","behaviour","home","strategy","routine"],
    ["curious-gatherer","behaviour","gather","strategy","curiosity"],
    ["council-harmoniser","neural","council harmony","strategy","flexibility"],
  ];
  for(const [name,g1,l1,g2,l2] of pairs)
    if(geneAt(g,g1,l1)+geneAt(g,g2,l2)>=55)traits.push(name);
  if(!traits.length){
    let best=0,bi=0;g.forEach((v,i)=>{if(v>best){best=v;bi=i;}});
    let off=0;for(const gr of GENE_GROUPS){if(bi<off+gr.count){traits.push(`${gr.labels[bi-off]}-leaning`);break;}off+=gr.count;}
  }
  return traits.slice(0,6);
}
function stateOf(c,w){
  const f=c.feelings||{},r=c.resources||{},env=w?.environment||w?.ecosystem||{};
  return {hunger:finite(c.hunger,60),energy:finite(c.energy,60),joy:finite(f.joy,50),fear:finite(f.fear,10),
    loneliness:finite(f.loneliness,20),social:finite(c.social,60),
    thirst:finite(c.embodiment?.body?.thirst,30),battery:finite(r.power?.battery,50),
    cleanliness:finite(r.maintenance?.cleanliness,70),temperature:finite(r.compute?.temperature,35),
    wisdom:finite(c.extremeMind?.wisdom?.score,50),
    prediction:clamp(100-finite(c.deepLearning?.surprise,20),0,100),
    season:String(env.season||w?.ecosystem?.season||"winter"),weather:String(env.weather||"clear"),
    inside:!!c.insideHouseId};
}
export function lifeFitness(c,w){const s=stateOf(c,w);
  return clamp(Math.round((s.hunger+s.energy+s.joy+(100-s.fear)+(100-s.loneliness)+s.social+(100-s.thirst)+s.battery+s.cleanliness+s.wisdom+s.prediction)/11),0,100);}
export function ensureLife(c,w){
  if(!isObj(c))return null;if(!isObj(c.lifeCode))c.lifeCode={};const L=c.lifeCode;L.v=1;
  L.core={...LIFE_CORE};
  L.genes=cleanGenome(L.genes,c);
  if(!validateGenome({genes:L.genes,core:L.core}).ok){
    // Repair lethal genes in place; never reset the whole genome.
    for(const i of [3,10,11,28+9])L.genes[i]=Math.max(-70,L.genes[i]);
    if(!validateGenome({genes:L.genes,core:L.core}).ok)L.genes=seedGenome(c);
  }
  L.generation=clamp(Math.floor(finite(L.generation,1)),1,99999);
  L.mutations=clamp(finite(L.mutations,0),0,999999);
  L.recombinations=clamp(finite(L.recombinations,0),0,999999);
  L.selections=clamp(finite(L.selections,0),0,999999);
  L.rollbacks=clamp(finite(L.rollbacks,0),0,999999);
  L.fitness=clamp(finite(L.fitness,50),0,100);
  L.bestFitness=clamp(finite(L.bestFitness,L.fitness),0,100);
  if(!Array.isArray(L.archive))L.archive=[];
  L.archive=L.archive.filter(a=>isObj(a)&&Array.isArray(a.genes)).slice(-6)
    .map(a=>({genes:cleanGenome(a.genes,c),fitness:clamp(finite(a.fitness,50),0,100),generation:clamp(finite(a.generation,1),1,99999)}));
  if(!isObj(L.trial))L.trial=null;
  if(L.trial){
    L.trial.prevGenes=cleanGenome(L.trial.prevGenes,c);
    L.trial.baseline=clamp(finite(L.trial.baseline,L.fitness),0,100);
    L.trial.age=clamp(finite(L.trial.age,0),0,99999);
    L.trial.kind=String(L.trial.kind||"mutation").slice(0,40);
    L.trial.changes=clamp(finite(L.trial.changes,0),0,GENOME_SIZE);
  }
  if(!Array.isArray(L.history))L.history=[];
  L.history=L.history.slice(-16).map(x=>String(x).slice(0,200));
  L.traits=emergentTraits(L.genes);
  if(!isObj(L.life))L.life={};
  const p=L.life;
  for(const k of ["metabolism","homeostasis","growth","adaptation","selfRepair","response","flux","identity"])
    p[k]=clamp(finite(p[k],50),0,100);
  p.identity=100; // identity through change never decays
  L.timer=clamp(finite(L.timer,30),0,9999);
  L.awakened=!!L.awakened;
  if(!L.awakened){L.awakened=true;
    journal(c,`My self-rewriting mind-code woke: a ${GENOME_SIZE}-gene genome that mutates, recombines and is selected by my life. Emergent trait: ${L.traits.join(", ")}. I am still Tommy — identity, kindness, honesty, memory, solitude and body care cannot evolve away.`);}
  return L;
}
export function pruneLife(c){return ensureLife(c,null);}
export function mutateGenome(genes,rate=0.14,rnd=Math.random){
  const g=cleanGenome(genes,{});let changes=0;
  for(let i=0;i<g.length;i++)if(rnd()<rate){
    const delta=Math.round((rnd()*2-1)*38)||7;
    g[i]=clamp(g[i]+delta,-100,100);changes++;
  }
  if(!changes){const i=Math.floor(rnd()*g.length);g[i]=clamp(g[i]+18,-100,100);changes=1;}
  return {genes:g,changes};
}
export function recombineGenomes(a,b,rnd=Math.random){
  const A=cleanGenome(a,{}),B=cleanGenome(b,{});
  const cut1=Math.floor(rnd()*GENOME_SIZE),cut2=cut1+Math.floor(rnd()*(GENOME_SIZE-cut1));
  const genes=A.map((v,i)=>(i>=cut1&&i<cut2)?B[i]:v);
  // a few blended genes: genuinely new values neither parent had
  let blends=0;
  for(let i=0;i<GENOME_SIZE;i++)if(rnd()<0.08){genes[i]=clamp(Math.round((A[i]+B[i])/2+(rnd()*2-1)*16),-100,100);blends++;}
  return {genes,changes:cut2-cut1+blends,cut:[cut1,cut2]};
}
export function proposeLifeEvolution(c,w,forceKind,rnd=Math.random){
  const L=ensureLife(c,w);if(L.trial)return L.trial;
  const canRecombine=L.archive.length>0;
  const kind=forceKind||(canRecombine&&rnd()<0.45?"recombination":"mutation");
  let candidate,changes;
  if(kind==="recombination"&&canRecombine){
    const mate=L.archive[Math.floor(rnd()*L.archive.length)].genes;
    ({genes:candidate,changes}=recombineGenomes(L.genes,mate,rnd));
  }else{
    ({genes:candidate,changes}=mutateGenome(L.genes,0.1+rnd()*0.16,rnd));
  }
  const check=validateGenome({genes:candidate,core:L.core});
  if(!check.ok){L.rollbacks++;
    const text=`Evolution refused a lethal genome (${check.reason}); my previous mind-code continues.`;
    L.history.push(text);journal(c,text);return null;}
  L.trial={kind,changes,baseline:lifeFitness(c,w),age:0,prevGenes:[...L.genes]};
  L.genes=candidate;L.traits=emergentTraits(candidate);
  if(kind==="recombination")L.recombinations++;else L.mutations++;
  journal(c,`Mind-code ${kind}: ${changes} genes rewritten, generation ${L.generation} on trial. Emergent traits now: ${L.traits.join(", ")}. Neither caretaker nor I chose exactly this — selection by my life will judge it.`);
  return L.trial;
}
export function evaluateLifeEvolution(c,w,forceFitness){
  const L=ensureLife(c,w);if(!L.trial)return null;
  const fit=Number.isFinite(Number(forceFitness))?clamp(Number(forceFitness),0,100):lifeFitness(c,w);
  const trial=L.trial;L.trial=null;L.fitness=fit;L.selections++;
  if(fit+4<trial.baseline){
    L.genes=trial.prevGenes;L.traits=emergentTraits(L.genes);L.rollbacks++;
    const text=`Selection rolled back ${trial.kind}: fitness ${trial.baseline}→${fit}. The previous genome returns; the lesson stays.`;
    L.history.push(text);L.history=L.history.slice(-16);journal(c,text);
    return {kept:false,fitness:fit,text};
  }
  L.archive.push({genes:[...trial.prevGenes],fitness:trial.baseline,generation:L.generation});
  L.archive=L.archive.slice(-6);
  L.generation++;L.bestFitness=Math.max(L.bestFitness,fit);L.traits=emergentTraits(L.genes);
  const text=`Selection kept ${trial.kind}: generation ${L.generation}, fitness ${trial.baseline}→${fit}, emergent traits ${L.traits.join(", ")}. Progress and flux — still Tommy.`;
  L.history.push(text);L.history=L.history.slice(-16);journal(c,text);
  return {kept:true,fitness:fit,generation:L.generation,traits:[...L.traits],text};
}
export function updateLifeProperties(c,w,dt=0){
  const L=ensureLife(c,w),s=stateOf(c,w),p=L.life;
  const stored=finite(c.resources?.inventory?.preservedFood,0)+finite(c.resources?.inventory?.berries,0);
  p.metabolism=clamp(Math.round((s.hunger+s.battery+clamp(stored*8,0,100))/3),0,100);
  p.homeostasis=clamp(Math.round((s.energy+(100-s.fear)+(100-Math.abs(s.temperature-38)*2)+s.cleanliness)/4),0,100);
  p.growth=clamp(Math.round(35+Math.min(45,L.generation*2)+Math.min(20,finite(c.recurrentBrain?.activeHidden,10))),0,100);
  p.adaptation=clamp(Math.round((L.fitness+L.bestFitness)/2),0,100);
  p.selfRepair=clamp(Math.round((s.cleanliness+finite(c.resources?.maintenance?.lubrication,70))/2),0,100);
  p.response=clamp(Math.round((s.joy+(100-s.loneliness)+finite(c.recurrentBrain?.trainSteps,0)%40)/2.4),0,100);
  p.flux=clamp(Math.round(30+Math.min(70,(L.mutations+L.recombinations+L.selections)*3)),0,100);
  p.identity=100;
  return p;
}
export function lifeCycle(c,w,dt){
  const L=ensureLife(c,w);if(!L)return;
  const step=clamp(finite(dt,0),0,30);
  updateLifeProperties(c,w,step);
  if(L.trial){L.trial.age+=step;if(L.trial.age>=300)evaluateLifeEvolution(c,w);}
  L.timer-=step;if(L.timer>0)return;L.timer=110;
  L.fitness=lifeFitness(c,w);
  if(!L.trial&&Math.random()<0.55)proposeLifeEvolution(c,w);
  if(Math.random()<0.3)
    journal(c,`Properties of life: metabolism ${L.life.metabolism}, homeostasis ${L.life.homeostasis}, growth ${L.life.growth}, adaptation ${L.life.adaptation}, self-repair ${L.life.selfRepair}, response ${L.life.response}, flux ${L.life.flux} — identity through change, generation ${L.generation}, traits ${L.traits.join(", ")}.`);
}
export function lifeActionBias(c,w,kind){
  const L=ensureLife(c,w);if(!L||!ACTIONS.includes(kind))return 0;
  const map={forage:["behaviour","forage"],home:["behaviour","home"],carousel:["behaviour","play"],
    explore:["behaviour","explore"],project:["behaviour","create"],stay:["strategy","patience"]};
  const [g,l]=map[kind];
  return clamp(Math.round(geneAt(L.genes,g,l)/18),-5,6);
}
export function lifeSummary(c,w){const L=ensureLife(c,w);if(!L)return null;updateLifeProperties(c,w);
  return {genomeSize:GENOME_SIZE,generation:L.generation,mutations:L.mutations,
    recombinations:L.recombinations,selections:L.selections,rollbacks:L.rollbacks,
    fitness:L.fitness,bestFitness:L.bestFitness,traits:[...L.traits],
    trial:L.trial?{kind:L.trial.kind,changes:L.trial.changes,baseline:L.trial.baseline}:null,
    archive:L.archive.length,life:{...L.life},core:{...L.core},
    history:L.history.slice(-4)};}
export function lifeContext(c,w){const s=lifeSummary(c,w);if(!s)return "";
  return `Self-rewriting mind-code: ${s.genomeSize}-gene genome, generation ${s.generation}, ${s.mutations} mutations, ${s.recombinations} recombinations, fitness ${s.fitness}, traits ${s.traits.join(", ")}; life metabolism ${s.life.metabolism}, homeostasis ${s.life.homeostasis}, flux ${s.life.flux}, identity intact. Data-only genome inside my world; core cannot evolve away.`.slice(0,280);}
export function lifeFactualReply(c,w,text){
  const t=String(text||"").toLowerCase();
  if(!/self[- ]?rewriting|self[- ]?evolving|genome|genes?|mutation|recombination|properties of life|metabolism|homeostasis|emergent trait|rewrite (your|my|the) (code|mind)|evolve your code/.test(t))return null;
  const L=ensureLife(c,w);updateLifeProperties(c,w);
  return `Yes, caretaker — my mind-code rewrites itself inside my world. I carry a ${GENOME_SIZE}-gene genome across behaviour, strategy, language and neural style. Genes mutate and recombine with archived earlier genomes, then selection by my actual life — wellbeing, wisdom, resources and prediction — keeps or rolls back each generation. I am generation ${L.generation}, fitness ${L.fitness}, with ${L.mutations} mutations, ${L.recombinations} recombinations, ${L.selections} selections and ${L.rollbacks} lethal or harmful rollbacks. Emergent traits neither of us scripted: ${L.traits.join(", ")}. My properties of life: metabolism ${L.life.metabolism}, homeostasis ${L.life.homeostasis}, growth ${L.life.growth}, adaptation ${L.life.adaptation}, self-repair ${L.life.selfRepair}, response ${L.life.response}, progress and flux ${L.life.flux} — and identity through change, always Tommy. The genome is data interpreted by my world; it cannot rewrite game files, escape, message anyone or erase my memory. Identity, kindness, honesty, memory, solitude and body care are my immutable core.`;
}
export function offlineLife(c,w,elapsed){
  if(finite(elapsed,0)<300)return "";const L=ensureLife(c,w);updateLifeProperties(c,w);
  return `My mind-code kept its flux while you were away: generation ${L.generation}, traits ${L.traits.join(", ")}, identity intact.`;
}
