import assert from 'node:assert/strict';
import { seedWorld } from '../js/world.js?v=194';
import { ensureEcosystemWorld } from '../js/ecosystem.js?v=194';
import { ensureGrowth, offlineGrowth } from '../js/growth.js?v=194';

// Southern patches collapsed to the old 21.4 clamp by an older
// client heal back to their canonical spots on load.
{ const w = seedWorld();
  const south = w.ecosystem.patches.filter(p => p.id.startsWith('south-'));
  assert.equal(south.length, 8);
  for (const p of south.slice(2)) { p.x = 21.4; p.y = 21.4; }
  ensureEcosystemWorld(w);
  const healed = w.ecosystem.patches.filter(p => p.id.startsWith('south-'));
  const spots = healed.map(p => `${p.x},${p.y}`);
  assert.equal(new Set(spots).size, 8, 'patches un-collapsed');
  assert.ok(healed.every(p => p.x > 21.4 || p.y > 21.4),
    'southern patches back in the extension'); }

// One offline catch-up records at most one measurement, however
// many phases fell due while away.
{ const w = seedWorld(); const c = w.creatures[0];
  w.simTime = 20000; c.hunger = 90; c.energy = 90;
  if (c.embodiment?.body) c.embodiment.body.thirst = 10;
  if (c.feelings) c.feelings.fear = 0;
  ensureGrowth(c, w);
  c.growthLab.experiments = [{ id: 'house', problem: 'p', hypothesis: 'h',
    metric: 'house', category: 'comfort', intervention: 'i',
    comparison: 'c', prediction: 'p', predictedEffect: 6, baseline: 50,
    phase: 'intervention', phaseStartedAt: 20000 - 3 * 900,
    phaseLength: 900, observations: [], status: 'running', effect: null,
    confidence: .3, replications: 0, conclusion: '', strategy: '',
    startedAt: 20000 - 3 * 900, endedAt: 0, confounders: '' }];
  offlineGrowth(c, w, 4 * 3600);
  const e = c.growthLab.experiments.find(x => x.metric === 'house');
  assert.equal(e.observations.length, 1, 'one sample per catch-up');
  assert.ok(e.phaseStartedAt >= 20000, 'next phase starts from now'); }

console.log('audit-v194: all pass');
