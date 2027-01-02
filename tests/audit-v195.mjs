import assert from 'node:assert/strict';
import { seedWorld, sanitiseWorld } from '../js/world.js?v=195';

// Placed tree/rock clamped out of the expanded clearing by an older
// client, carrying originalPosition, heal back on load.
{ const w = seedWorld();
  w.placed = [
    { id: 501, kind: 'tree', seed: 42, plantedAt: 1700000000000,
      x: 21.4, y: 21.4, originalPosition: { x: 30, y: 29 } },
    { id: 502, kind: 'rock', seed: 7, plantedAt: 1700000001000,
      x: 21.4, y: 20, originalPosition: { x: 28, y: 18 } },
    { id: 503, kind: 'tree', seed: 9, plantedAt: 1700000002000,
      x: 17, y: 13 },
  ];
  const out = sanitiseWorld(w);
  const byId = new Map(out.placed.map(o => [o.id, o]));
  assert.equal(byId.get(501).x, 30); assert.equal(byId.get(501).y, 29);
  assert.equal(byId.get(502).x, 28); assert.equal(byId.get(502).y, 18);
  assert.equal(byId.get(503).x, 17); assert.equal(byId.get(503).y, 13);
  assert.ok(!byId.get(501).originalPosition, 'healed stamp cleared'); }

// West-bank placed thing stays west through sanitise (no east push).
{ const w = seedWorld();
  w.placed = [{ id: 601, kind: 'tree', seed: 3,
    plantedAt: 1700000000000, x: 5, y: 18 }];
  const out = sanitiseWorld(w);
  assert.equal(out.placed[0].x, 5);
  assert.equal(out.placed[0].y, 18); }

console.log('audit-v195: all pass');
