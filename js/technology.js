import { SIZE } from "./clearing.js?v=191";
// Working technology turns completed inventions into persistent world effects.
const BLUEPRINTS = {
 "stone-tools": {structures:[["workshop",5.5,5.5]],effects:{gatheringBonus:0.18}},
 "seed-farm": {structures:[["farm",7.2,13.2],["farm",9.1,14.1]],effects:{farmProduction:1}},
 "water-wheel": {structures:[["water-wheel",3.8,10.5]],effects:{energyEfficiency:0.025}},
 "kiln": {structures:[["kiln",12.2,15.2]],effects:{energyEfficiency:0.015}},
 "windmill": {structures:[["windmill",17.5,6.5]],effects:{energyEfficiency:0.045}},
 "printing-press": {structures:[["press",13.5,11.5]],effects:{researchBonus:0.08}},
 "battery": {structures:[["battery",15.2,14.2]],effects:{energyEfficiency:0.035}},
 "radio": {structures:[["radio",17.2,11.5]],effects:{socialBonus:0.12}},
 "robot-arm": {structures:[["robot",11.2,8.2]],effects:{cleanupSpeed:1}},
 "solar-grid": {structures:[["solar",19.2,15.2]],effects:{energyEfficiency:0.075}},
 "research-computer": {structures:[["computer",15.5,8.5]],effects:{researchBonus:0.2}},
 "orbital-probe": {structures:[["probe",19.2,4.5]],effects:{researchBonus:0.12}},
 "field-robot": {structures:[["robot-factory",12.2,6.2]],robots:[{role:"gatherer",name:"Field worker"}]},
 "cleaner-bot": {structures:[["robot-cleaning-station",9.2,7.2]],robots:[{role:"cleaner",name:"Sanitation worker"}]},
 "research-drone": {structures:[["drone-dock",16.2,6.2]],robots:[{role:"researcher",name:"Research assistant"}]},
 "builder-bot": {structures:[["robot-workshop",14.2,5.2]],robots:[{role:"builder",name:"Construction worker"}]},
 "advanced-battery": {structures:[["advanced-storage",17.2,14.2]],effects:{energyEfficiency:0.12,researchBonus:0.04}}
};
const isObj=(v)=>!!v&&typeof v==="object"&&!Array.isArray(v);
export function ensureTechnologyWorld(w){
 if(!isObj(w.technology))w.technology={installed:[],structures:[],effects:{},installations:0,automationTicks:0,farmTimer:0,researchTimer:0,robots:[],robotTimer:0,resources:{materials:0,foodCollected:0,cleanups:0,research:0,builds:0}};
 const t=w.technology;
 t.installed=[...new Set((Array.isArray(t.installed)?t.installed:[])
  .filter(x=>typeof x==="string"&&BLUEPRINTS[x]))].slice(0,24);
 t.structures=(Array.isArray(t.structures)?t.structures:[]).filter(isObj).slice(0,32);
 const seenStruct=new Set();
 t.structures=t.structures.filter(s=>{const id=String(s.id||s.kind||"");
  if(!id||seenStruct.has(id))return false;seenStruct.add(id);return true;});
 for(const s of t.structures){s.x=Math.max(1,Math.min(SIZE-1,Number.isFinite(s.x)?s.x:12));
  s.y=Math.max(1,Math.min(SIZE-1,Number.isFinite(s.y)?s.y:10));
  if(typeof s.kind!=="string")s.kind="structure";}
 const seenRole=new Set();
 t.robots=(Array.isArray(t.robots)?t.robots:[]).filter(isObj)
  .filter(r=>{const role=String(r.role||"");
   if(!role||seenRole.has(role))return false;seenRole.add(role);return true;}).slice(0,8);
 for(const robot of t.robots)
  for(const k of ["x","y","tx","ty","taskTimer","work","cycles"])
   robot[k]=Number.isFinite(robot[k])?robot[k]:(k==="x"||k==="tx"?12:k==="y"||k==="ty"?10:0);
 if(!isObj(t.resources))t.resources={materials:0,foodCollected:0,cleanups:0,research:0,builds:0};
 for(const k of ["materials","foodCollected","cleanups","research","builds"])
  t.resources[k]=Math.max(0,Math.min(k==="materials"?30:k==="research"?60:9999,Number.isFinite(t.resources[k])?t.resources[k]:0));
 if(!isObj(t.effects))t.effects={};
 for(const [k,v] of Object.entries(t.effects))
  if(!Number.isFinite(v))delete t.effects[k];
  else t.effects[k]=Math.max(0,Math.min(2,v));
 for(const k of ["installations","automationTicks"])t[k]=Math.min(1e9,Math.max(0,Number.isFinite(t[k])?t[k]:0));
 t.farmTimer=Math.min(17.999,Math.max(0,Number.isFinite(t.farmTimer)?t.farmTimer%18:0));
 t.researchTimer=Math.min(29.999,Math.max(0,Number.isFinite(t.researchTimer)?t.researchTimer%30:0));
 t.robotTimer=Math.min(3600,Math.max(0,Number.isFinite(t.robotTimer)?t.robotTimer:0));
 for(const robot of t.robots){robot.taskTimer=Math.min(3600,Math.max(0,robot.taskTimer||0));robot.work=Math.min(1e9,Math.max(0,robot.work||0));robot.cycles=Math.min(1e9,Math.max(0,Math.floor(robot.cycles||0)));
  if(!isObj(robot.livingSkill))robot.livingSkill={};
  for(const k of ["gathering","tending","monitoring","maintenance"])
   robot.livingSkill[k]=Math.max(0,Math.min(100,Number.isFinite(robot.livingSkill[k])?robot.livingSkill[k]:8));
  if(typeof robot.livingJob!=="string")robot.livingJob="learning the clearing";
  robot.jobCycles=Math.max(0,Math.floor(Number.isFinite(robot.jobCycles)?robot.jobCycles:0));}

 return t;
}
export function technologyCycle(w,dt){
 const t=ensureTechnologyWorld(w), library=w.inventions?.library||[];
 w.log ||= [];
 for(const invention of library){
  const id=invention.id, blueprint=BLUEPRINTS[id];
  if(!blueprint||t.installed.includes(id))continue;
  t.installed.push(id);t.installations++;
  for(const [kind,x,y] of blueprint.structures)t.structures.push({id:id+"-"+kind+"-"+t.structures.length,kind,x,y,inventionId:id});
  for(const [key,value] of Object.entries(blueprint.effects || {}))t.effects[key]=(t.effects[key]||0)+value;
  for(const spec of (blueprint.robots||[])){
   if(!t.robots.some(r=>r.role===spec.role)){
    t.robots.push({id:"worker-"+spec.role,name:spec.name,role:spec.role,x:12+Math.random()*2,y:10+Math.random()*2,tx:12,ty:10,task:"initialising",taskTimer:0,work:0,cycles:0});
    w.log.unshift({text:"🤖 "+spec.name+" has been assembled. A specialised robotic worker is joining "+((w.creatures||[]).length<=1?"the clearing.":"the colony."),time:w.simTime||0});
   }
  }
  w.log = Array.isArray(w.log)?w.log:[];
  w.log.unshift({text:"⚙️ "+invention.name+" is now working in "+((w.creatures||[]).length<=1?"the clearing":"the colony")+". Its technology has changed the world.",time:w.simTime||0});
  if(w.log.length>60)w.log.length=60;
 }
 if(t.effects.farmProduction){
  t.farmTimer+=dt;
  let farmIterations=0;
  while(t.farmTimer>=18&&farmIterations++<4){
   t.farmTimer-=18;
   const farms=t.structures.filter(s=>s.kind==="farm");
   const seasonGrowth = { winter: 0.05, spring: 1.2, summer: 1.1, autumn: 0.65 }[w.ecosystem?.season] ?? 1;
   if (Math.random() > seasonGrowth) { t.automationTicks++; }
   else for(const farm of farms){
    if((w.foods||[]).length>=(w.ecosystem?.season==="winter"?8:Math.min(40,14+Math.floor((w.creatures||[]).length/2))))break;
    w.foods ||= [];
    w.foods.push({id:w.nextId++,x:farm.x+(Math.random()-.5)*.8,y:farm.y+(Math.random()-.5)*.8,source:"seed-farm"});
   }
   t.automationTicks++;
  }
  if(t.farmTimer>=18)t.farmTimer%=18;
 }
 if(t.effects.cleanupSpeed&&(w.splats||[]).length){
  // stepWorld owns accident-site ageing; this system only records automation.
  t.automationTicks+=dt*0.05;
 }
 if(t.effects.researchBonus){
  t.researchTimer+=dt;
  if(t.researchTimer>=30){
   t.researchTimer=0;t.automationTicks++;
   for(const c of (w.creatures||[])){
    if(c.scholar&&Number.isFinite(c.scholar.nextStudyAt))c.scholar.nextStudyAt=Math.max(w.simTime||0,c.scholar.nextStudyAt-5*t.effects.researchBonus);
   }
  }
 }
 // Specialist robots are persistent simulated agents with their own jobs and movement.
 // Clear stale food claims: a claim only lives while its gatherer is
 // actually collecting that exact berry lot.
 for(const food of (w.foods||[])){
  if(food.robotClaimed&&!t.robots.some(r=>r.id===food.robotClaimed
   &&r.task==="collecting"&&r.targetFoodId===food.id))delete food.robotClaimed;
 }
 t.robotTimer+=dt;
 const living=w.ecosystem?.living||null;
 const learnJob=(robot,skill,job,amount=dt*0.006)=>{
   robot.livingSkill[skill]=Math.min(100,(robot.livingSkill[skill]||8)+amount*(1-(robot.livingSkill[skill]||8)/145));
   robot.livingJob=job;
 };
 for(const robot of t.robots){
  robot.taskTimer=Math.max(0,(robot.taskTimer||0)-dt);
  if(robot.task==="charging"){
   if(robot.targetFoodId!=null){const claimed=(w.foods||[]).find(f=>f.id===robot.targetFoodId);
    if(claimed&&claimed.robotClaimed===robot.id)delete claimed.robotClaimed;
    robot.targetFoodId=null;}
   robot.tx=12;robot.ty=10;
  } else if(robot.role==="gatherer"){
   const patches=w.ecosystem?.patches||[];
   const needyPatch=patches.slice().sort((a,b)=>((b.depletion||0)+(100-(b.health||80)))-((a.depletion||0)+(100-(a.health||80))))[0];
   const patchById=new Map(patches.map(p=>[p.id,p]));
   if(needyPatch&&((needyPatch.depletion||0)>58||(needyPatch.health||80)<48)&&robot.task!=="collecting"){
    robot.task="tending";robot.tx=needyPatch.x;robot.ty=needyPatch.y;learnJob(robot,"tending","tending a depleted berry patch");
    if(Math.hypot(robot.x-robot.tx,robot.y-robot.ty)<0.8){
     const skill=0.55+(robot.livingSkill.tending||8)/90;
     needyPatch.tended=Math.min(100,(needyPatch.tended||0)+dt*2.4*skill);
     needyPatch.health=Math.min(100,(needyPatch.health||80)+dt*0.16*skill);
     needyPatch.depletion=Math.max(0,(needyPatch.depletion||0)-dt*0.35*skill);
     needyPatch.pests=Math.max(0,(needyPatch.pests||16)-dt*0.22*skill);
     robot.work+=dt; if(robot.work>=16){robot.work=0;robot.cycles++;robot.jobCycles++;}
    }
   } else if(robot.task!=="collecting"||robot.taskTimer<=0){
    // Learned restraint: reserve grows in winter / low resilience, and
    // depleted patches are left alone to recover.
    const reserve=(w.ecosystem?.season==="winter"?7:8)+((living?.resilience??50)<40?4:0);
    const target=(t.resources.materials>=30||(w.foods||[]).length<=reserve)?null
     :(w.foods||[]).filter(f=>!f.robotClaimed&&f.x>(f.y-8.6+(Math.floor(f.y/2.2)%2===0?0.85:-0.85))+1.2
       &&((patchById.get(f.patchId)?.depletion||0)<62)).sort((a,b)=>Math.hypot(a.x-robot.x,a.y-robot.y)-Math.hypot(b.x-robot.x,b.y-robot.y))[0];
    if(target){robot.targetFoodId=target.id;target.robotClaimed=robot.id;robot.tx=target.x;robot.ty=target.y;robot.task="collecting";robot.taskTimer=14;learnJob(robot,"gathering","gathering while leaving a reserve");}
    else {robot.tx=8+Math.random()*8;robot.ty=8+Math.random()*8;robot.task="patrolling";robot.taskTimer=4;learnJob(robot,"monitoring","checking which patches need rest");}
   }
   if(robot.task==="collecting"&&Math.hypot(robot.x-robot.tx,robot.y-robot.ty)<0.35){
    const index=(w.foods||[]).findIndex(f=>f.id===robot.targetFoodId);
    if(index>=0){w.foods.splice(index,1);t.resources.foodCollected++;t.resources.materials=Math.min(30,t.resources.materials+0.5);robot.cycles++;robot.jobCycles++;
     if(living)living.seedBank=Math.min(100,(living.seedBank||42)+0.4);}
    robot.task="returning";robot.tx=12;robot.ty=10;robot.taskTimer=4;
   }
  } else if(robot.role==="cleaner"&&living&&(living.leafLitter||0)>52&&!(w.splats||[]).length){
   const heap=living.interventions?.compostHeap||{x:9.8,y:16.8};
   robot.task="composting";robot.tx=heap.x;robot.ty=heap.y;learnJob(robot,"tending","turning leaf litter into compost");
   if(Math.hypot(robot.x-robot.tx,robot.y-robot.ty)<0.9){
    const skill=0.55+(robot.livingSkill.tending||8)/90;
    living.leafLitter=Math.max(0,living.leafLitter-dt*0.55*skill);
    living.nutrients=Math.min(100,(living.nutrients||52)+dt*0.11*skill);
    living.soilLife=Math.min(100,(living.soilLife||48)+dt*0.09*skill);
    robot.work+=dt;if(robot.work>=18){robot.work=0;robot.cycles++;robot.jobCycles++;t.resources.cleanups++;}
   }
  } else if(robot.role==="cleaner"){
   learnJob(robot,"maintenance",(w.splats||[]).length?"cleaning the clearing":"tidying paths and litter");
   const mark=(w.splats||[]).slice().sort((a,b)=>Math.hypot(a.x-robot.x,a.y-robot.y)-Math.hypot(b.x-robot.x,b.y-robot.y))[0];
   if(mark){robot.tx=mark.x;robot.ty=mark.y;robot.task="cleaning";if(Math.hypot(robot.x-mark.x,robot.y-mark.y)<0.6){mark.age=(mark.age||0)+dt*3;robot.work+=dt;if(mark.age>=12){t.resources.cleanups++;robot.cycles++;}}}
   else {
    // Solo with nothing to bury: tidy worn paths / old graves instead.
    robot.task="tidying";
    const paths=w.ecosystem?.paths||{}; const keys=Object.keys(paths);
    if(keys.length){const k=keys.sort((a,b)=>paths[b]-paths[a])[0];const [px,py]=k.split(":").map(Number);robot.tx=px+0.5;robot.ty=py+0.5;
     if(Math.hypot(robot.x-robot.tx,robot.y-robot.ty)<0.7){paths[k]=Math.max(0,paths[k]-dt*0.05);robot.work+=dt;
      if(robot.work>=12){robot.work=0;t.resources.cleanups++;robot.cycles++;}}}
    else {robot.tx=10+Math.random()*5;robot.ty=9+Math.random()*5;}
   }
  } else if(robot.role==="researcher"){
   robot.task="researching";robot.work+=dt;learnJob(robot,"monitoring","monitoring soil, river and small life");
   if(living&&Math.random()<dt*0.02){
     const keys=Object.keys(living.causal||{});
     if(keys.length){const k=keys[Math.floor(Math.random()*keys.length)];
       living.causal[k].confidence=Math.min(1,(living.causal[k].confidence||0.18)+0.0012*(0.5+(robot.livingSkill.monitoring||8)/80));
       living.causal[k].observations=(living.causal[k].observations||0)+1;}
     living.forecastSkill=Math.min(100,(living.forecastSkill||35)+0.05);
   }
   robot.tx=15+Math.sin((w.simTime||0)*0.12)*2;robot.ty=8+Math.cos((w.simTime||0)*0.12)*2;
   if(robot.work>=180){robot.work-=180;t.resources.research=Math.min(60,t.resources.research+1);robot.cycles++;robot.jobCycles++;for(const c of (w.creatures||[])){if(c.scholar&&Number.isFinite(c.scholar.nextStudyAt))c.scholar.nextStudyAt=Math.max(w.simTime||0,c.scholar.nextStudyAt-2);}}
  } else if(robot.task==="repairing"&&robot.repairTargetId){
   // Tommy directed his builder robot to help mend something (v98):
   // go there and work; ecosystemCycle applies the repair itself.
   robot.work+=dt;
   if((robot.condition??86)<45||(robot.energy??80)<=8){robot.repairTargetId="";robot.task="charging";}
  } else if(robot.role==="builder"&&living&&Object.values(living.interventions||{}).some(v=>v.level>0&&v.condition<68)){
   const [kind,cur]=Object.entries(living.interventions).filter(([,v])=>v.level>0)
     .sort((a,b)=>a[1].condition-b[1].condition)[0];
   robot.task="maintaining";robot.tx=cur.x;robot.ty=cur.y;
   learnJob(robot,"maintenance",`maintaining the ${kind.replace(/([A-Z])/g," $1").toLowerCase()}`);
   if(Math.hypot(robot.x-robot.tx,robot.y-robot.ty)<0.9){
     const skill=0.55+(robot.livingSkill.maintenance||8)/85;
     cur.condition=Math.min(96,cur.condition+dt*1.15*skill);robot.work+=dt;
     if(robot.work>=16){robot.work=0;robot.cycles++;robot.jobCycles++;t.resources.builds++;}
   }
  } else if(robot.role==="builder"){
   robot.task="constructing";robot.work+=dt;learnJob(robot,"maintenance","building and maintaining structures");robot.tx=13+Math.sin((w.simTime||0)*0.08)*1.5;robot.ty=7+Math.cos((w.simTime||0)*0.08)*1.5;
   if(robot.work>=45){robot.work-=45;
    // v92: builder landmarks are capped. Existing creations are kept,
    // but new robot-built crates stop spawning once the clearing has
    // enough (they were scattering unboundedly over the park). At the
    // cap the builder maintains what exists instead of building more.
    const robotBuilt=t.structures.filter(st=>st.kind==="robot-built").length;
    if(t.resources.materials>=2&&robotBuilt<6&&t.structures.length<28){t.resources.materials-=2;t.resources.builds++;robot.cycles++;t.structures.push({id:"robot-built-"+t.resources.builds,kind:"robot-built",x:8+Math.random()*8,y:7+Math.random()*8});}
    else robot.cycles++;}
  }
  const dx=robot.tx-robot.x,dy=robot.ty-robot.y,d=Math.hypot(dx,dy);
  if(d>0.05){const move=Math.min(d,dt*0.8);robot.x+=dx/d*move;robot.y+=dy/d*move;}
  robot.x=Math.max(1,Math.min(SIZE-1,robot.x));robot.y=Math.max(1,Math.min(SIZE-1,robot.y));
 }
 if(t.robots.length)t.automationTicks+=dt*0.02;
 return t;
}
