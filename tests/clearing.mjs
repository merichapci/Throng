import assert from 'node:assert/strict';
import {seedWorld,stepWorld,ensureMind,riverbankPoint,isRiver} from '../js/world.js?v=193';
import {computeFraming,project,unproject} from '../js/render.js?v=193';
import {insideClearing,SIZE} from '../js/clearing.js?v=193';
for(const [width,height] of [[320,568],[390,844],[430,932],[844,390]]){
 const v=computeFraming(width-16,height-20);
 let count=0;
 for(let x=.5;x<SIZE;x++) for(let y=.5;y<SIZE;y++){
  if(!insideClearing(x,y,.5))continue;
  const {sx,sy}=project(v,x,y),q=unproject(v,sx,sy);
  assert.ok(sx>=0 && sy>=0 && sx<=v.w && sy<=v.h);
  assert.ok(Math.hypot(q.x-x,q.y-y)<1e-8);
  count++;
 }
 assert.equal(count,1043);
}
const w=seedWorld(),c=w.creatures[0];
w.placed.push({kind:'tree',id:w.nextId++,x:31,y:30,seed:99});
c.x=30;c.y=29;c.tx=31;c.ty=30;
const reloaded=ensureMind(JSON.parse(JSON.stringify(w)));
assert.equal(reloaded.placed[0].x,31);
assert.equal(reloaded.creatures[0].x,30);
const bank=riverbankPoint(31);
assert.ok(bank.y>30&&!isRiver(bank.x,bank.y));
for(let i=0;i<300;i++){
 stepWorld(reloaded,.2,null);
 const t=reloaded.creatures[0];
 assert.ok(insideClearing(t.x,t.y));
}
assert.equal(reloaded.ecosystem.patches.filter(p=>p.id.startsWith('south-')).length,8);
console.log('Clearing bounds, touch projection, restore, drinking and movement passed');
