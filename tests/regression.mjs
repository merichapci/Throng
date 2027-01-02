import assert from 'node:assert/strict';
import { offlineDiscovery } from '../js/growth.js?v=189';
import { mergeGrowthLab, ensureDevelopment } from '../js/heartbeat.js?v=189';
import { project, computeFraming } from '../js/render.js?v=189';

const c = {uid:'A', hunger:100,energy:100,activeLearning:{timer:123}};
const world = {simTime:0};
offlineDiscovery(c,world,1);
world.simTime = 21600;
offlineDiscovery(c,world,21600);
assert.equal(c.activeLearning.timer,0);
const trial = c.growthLab.experiments[0];
assert.equal(trial.observations.length,1);
assert.equal(trial.observations[0].at,21600);
offlineDiscovery(c,world,21600);
assert.equal(c.growthLab.experiments[0].observations.length,1);
const remote = structuredClone(c);
remote.growthLab.experiments[0].status='concluded';
remote.growthLab.concluded=1;
remote.growthLab.methods=[{name:'test',at:1}];
c.growthLab.experiments.push({...trial,startedAt:22000});
for(let i=0;i<2;i++) mergeGrowthLab(c,remote);
assert.deepEqual(c.growthLab.experiments.map(e=>e.status),['concluded','running']);
assert.equal(c.growthLab.methods.length,1);
assert.equal(c.growthLab.concluded,1);
mergeGrowthLab(c,{uid:'B',growthLab:{concluded:99}});
assert.equal(c.growthLab.concluded,1);
assert.equal(ensureDevelopment({growthObservations:22}).growthObservations,22);
for(const [w,h] of [[390,844],[320,568],[844,390]]) {
  const v=computeFraming(w-16,h-20);
  for(let x=.5;x<22;x++) for(let y=.5;y<22;y++){
    const {sx,sy}=project(v,x,y);
    assert.ok(sx+8>=0 && sx+8<w && sy+10>=0 && sy+10<h);
  }
}
console.log("Discovery, sync and framing checks passed");

import { growthAgendaBias, growthStrategyPlan, offlineGrowth, ensureGrowth, growthTrend } from '../js/growth.js?v=189';
const start = {simTime:1};
const seed = {uid:'trial',energy:100,hunger:100,home:{storage:{food:0}}};
offlineGrowth(seed,start,0);
const lab = seed.growthLab;
assert.ok(lab.problems[0].strategies.every(s=>s.outcome==='untried'));
const other = structuredClone(lab.problems[0]);
other.id = 'unrelated';
other.strategies[0].name = 'unrelated';
lab.problems.unshift(other);
assert.equal(growthStrategyPlan(seed).name,lab.experiments[0].strategy);
assert.ok(growthAgendaBias(seed,start,'survival')>0);
lab.experiments[0].phase='comparison';
for(const category of ['survival','mastery','comfort','curiosity'])
  assert.equal(growthAgendaBias(seed,start,category),0);
lab.experiments[0].phase='intervention';
lab.problems.shift();
const [a,b]=[0,5].map(food=>{
  const d=structuredClone(seed);
  d.home.storage.food=food;
  offlineGrowth(d,{simTime:1300},1299);
  return d;
});
assert.equal(b.growthLab.problems[0].status,'solved');
const month=28*86400000, first=lab.benchmarks[0];
for(const [i,d] of [a,b].entries())
  d.growthLab.benchmarks.push({...first,atWall:first.atWall+month+60000*i,overall:40+i});
let expected;
for(const [local,remote] of [[a,b],[b,a]]){
  const copy=structuredClone(local);
  for(let i=0;i<3;i++){
    mergeGrowthLab(copy,remote);
    ensureGrowth(copy,start);
  }
  const trial=copy.growthLab.experiments[0];
  assert.equal(trial.observations.length,1);
  assert.equal(trial.conflicts.length,1);
  assert.deepEqual([trial.observations[0].value,trial.conflicts[0].value].sort((a,b)=>a-b),[0,45]);
  const chosen=trial.observations[0].value;
  assert.equal(chosen,expected??chosen);
  expected=chosen;
  assert.equal(growthTrend(copy).months,2);
  assert.equal(copy.growthLab.benchmarks[1].alternates.length,1);
  copy.growthLab.benchmarks.push({...first,atWall:first.atWall+2*month});
  ensureGrowth(copy,start);
  assert.equal(growthTrend(copy).months,3);
}
console.log('Strategy, zero baseline, conflicting branches and monthly checkpoint checks passed');
