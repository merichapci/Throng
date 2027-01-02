import assert from 'node:assert/strict';
import { offlineDiscovery } from '../js/growth.js?v=188';
import { mergeGrowthLab, ensureDevelopment } from '../js/heartbeat.js?v=188';
import { project, computeFraming } from '../js/render.js?v=188';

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
