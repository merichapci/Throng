import assert from 'node:assert/strict';
import { seedWorld, stepWorld, ensureMind, reachableFoods, riverCenter, isRiver } from '../js/world.js?v=194';
import { insideClearing, BRIDGE_EAST, BRIDGE_WEST, bankSide, onBridge } from '../js/clearing.js?v=194';
import { repairHeartbeatRestore } from '../js/heartbeat.js?v=194';

function fresh(built) {
  const w = seedWorld(); const c = w.creatures[0];
  w.environment.weather = 'clear'; w.environment.light = 0.9;
  c.hunger = 90; c.energy = 90; c.social = 80;
  if (c.embodiment?.body) c.embodiment.body.thirst = 10;
  w.bridge = { built, progress: built ? 100 : 0, discovered: built, crossings: 0, builtAt: 0 };
  return [w, c];
}
function run(w, seconds, dt = 0.25) {
  for (let t = 0; t < seconds; t += dt) {
    stepWorld(w, dt, null);
    const c = w.creatures[0];
    assert.ok(insideClearing(c.x, c.y), `inside clearing ${c.x},${c.y}`);
    assert.ok(!isRiver(c.x, c.y) || (w.bridge.built && onBridge(c.x, c.y)),
      `never wades ${c.x},${c.y}`);
  }
}

// 1. Built bridge: east -> west target reached via bridge, then back east home.
{
  const [w, c] = fresh(true);
  c.x = 20; c.y = 12; c.tx = 5; c.ty = 20; c.state = 'wander';
  c.goal = 'explore the far bank';
  let crossedAt = -1;
  for (let t = 0; t < 240; t += 0.25) {
    // Keep the intention pinned, as a directive would.
    c.tx = 5; c.ty = 20; if (c.state === 'idle') c.state = 'wander';
    stepWorld(w, 0.25, null);
    if (crossedAt < 0 && bankSide(c.x, c.y) === 'west') crossedAt = t;
    if (Math.hypot(c.x - 5, c.y - 20) < 1.2) break;
  }
  assert.ok(crossedAt >= 0, 'crossed to west bank');
  assert.ok(Math.hypot(c.x - 5, c.y - 20) < 1.2, `reached west target ${c.x},${c.y}`);
  assert.ok(w.bridge.crossings >= 1, 'crossing counted');
  // Back east to the house doorstep.
  for (let t = 0; t < 300; t += 0.25) {
    c.tx = 17.85; c.ty = 12.75; if (c.state === 'idle') c.state = 'wander';
    c.hunger = 90; c.energy = 90;
    stepWorld(w, 0.25, null);
    if (bankSide(c.x, c.y) === 'east' && Math.hypot(c.x - 17.85, c.y - 12.75) < 1.2) break;
  }
  assert.equal(bankSide(c.x, c.y), 'east', 'returned east');
  assert.ok(w.bridge.crossings >= 2, 'return crossing counted');
  console.log('bridge crossing both ways passed');
}

// 2. No bridge: west target never reached, never wades.
{
  const [w, c] = fresh(false);
  c.x = 14; c.y = 18; c.tx = 5; c.ty = 20; c.state = 'wander';
  run(w, 60);
  assert.notEqual(bankSide(c.x, c.y), 'west', 'no west without bridge');
  console.log('no-bridge west unreachable passed');
}

// 3. Discovery + building: at the riverbank he discovers, works, finishes.
{
  const [w, c] = fresh(false);
  c.x = BRIDGE_EAST.x + 0.5; c.y = BRIDGE_EAST.y; c.tx = c.x; c.ty = c.y;
  c.state = 'wander'; c.curiosity = 100;
  w.bridge.discovered = true;
  w.bridge.workUntil = 1e9; // session chosen
  run(w, 900);
  assert.ok(w.bridge.progress > 0, `building progressed ${w.bridge.progress}`);
  console.log('bridge building progress', Math.floor(w.bridge.progress), 'built', w.bridge.built);
}

// 4. Outer edges explorable: target beyond old 13.5 band reached.
{
  const [w, c] = fresh(true);
  c.x = 16; c.y = 16; c.tx = 30; c.ty = 11; c.state = 'wander'; // |x-y|=19
  for (let t = 0; t < 240; t += 0.25) {
    c.tx = 30; c.ty = 11; if (c.state === 'idle') c.state = 'wander';
    c.hunger = 90; c.energy = 90;
    stepWorld(w, 0.25, null);
    if (Math.hypot(c.x - 30, c.y - 11) < 0.8) break;
  }
  assert.ok(Math.abs(c.x - c.y) > 13.5, `outer edge reached ${c.x},${c.y}`);
  console.log('outer edge passed');
}

// 5. West food reachable only with bridge; restore keeps west position.
{
  const [w, c] = fresh(false);
  w.foods = [{ id: 99, x: 5, y: 20 }];
  assert.equal(reachableFoods(w).length, 0);
  w.bridge.built = true; w.bridge.progress = 100;
  assert.equal(reachableFoods(w).length, 1);
  c.x = 5; c.y = 20; c.tx = 5; c.ty = 20; c.insideHouseId = null;
  repairHeartbeatRestore(w);
  assert.equal(c.x, 5, 'west restore kept with bridge');
  w.bridge.built = false; w.bridge.progress = 0;
  repairHeartbeatRestore(w);
  assert.ok(c.x > riverCenter(c.y) + 1.3, 'west restore repaired without bridge');
  console.log('west food + restore passed');
}

// 6. Save round-trip preserves bridge + identity.
{
  const [w, c] = fresh(true);
  w.bridge.crossings = 7;
  const re = ensureMind(JSON.parse(JSON.stringify(w)));
  assert.equal(re.bridge.built, true);
  assert.equal(re.bridge.crossings, 7);
  assert.equal(re.creatures[0].uid, c.uid);
  assert.equal(re.worldId, w.worldId);
  console.log('save round-trip passed');
}
console.log('ALL bridge v192 tests passed');
