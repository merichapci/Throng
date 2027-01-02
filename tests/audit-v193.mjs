import assert from 'node:assert/strict';
import { seedWorld } from '../js/world.js?v=194';
import { ensureGrowth, offlineGrowth, growthMetric } from '../js/growth.js?v=194';

function fresh(simTime = 1000) {
  const w = seedWorld(); const c = w.creatures[0];
  w.simTime = simTime; c.hunger = 90; c.energy = 90;
  if (c.embodiment?.body) c.embodiment.body.thirst = 10;
  if (c.feelings) c.feelings.fear = 0;
  ensureGrowth(c, w);
  return [w, c];
}
const exp = (metric, extra = {}) => ({
  id: metric, problem: 'test problem', hypothesis: 'h', metric,
  category: 'mastery', intervention: 'i', comparison: 'c',
  prediction: 'p', predictedEffect: 6, baseline: 50,
  phase: 'intervention', phaseStartedAt: 0, phaseLength: 900,
  observations: [], status: 'running', effect: null, confidence: .3,
  replications: 0, conclusion: '', strategy: '', startedAt: 0,
  endedAt: 0, confounders: '', ...extra });

// Clearing marker present on seed.
{ const [w] = fresh(); assert.equal(w.clearingVersion, 3); }

// House metric measures the repaired field (houses[0].condition),
// not the interior mirror.
{ const [w, c] = fresh();
  w.houses[0].condition = 40;
  c.home = { storage: { food: 5, materials: 5 }, interior: { condition: 90 } };
  assert.equal(growthMetric(c, w, 'house'), 40); }

// Phase starting at zero records its observation (not missed).
{ const [w, c] = fresh(1000);
  w.houses[0].condition = 40;
  c.growthLab.experiments = [exp('house')];
  offlineGrowth(c, w, 0);
  const e = c.growthLab.experiments.find(x => x.metric === 'house');
  assert.equal(e.observations.length, 1, 'zero-start phase observed');
  assert.equal(e.observations[0].at, 1000);
  assert.equal(e.observations[0].value, 40); }

// Duplicate phase boundary is not measured twice.
{ const [w, c] = fresh(1000);
  c.growthLab.experiments = [exp('house', { observations: [
    { phase: 'intervention', value: 41, at: 950, weather: 'clear',
      season: 'winter', hunger: 90, energy: 90 }] })];
  offlineGrowth(c, w, 0);
  const e = c.growthLab.experiments.find(x => x.metric === 'house');
  assert.equal(e.observations.length, 1, 'no duplicate measurement'); }

// Future phase start is repaired, progression not stalled.
{ const [w, c] = fresh(1000);
  c.growthLab.experiments = [exp('house', { phaseStartedAt: 99999 })];
  offlineGrowth(c, w, 0);
  const e = c.growthLab.experiments.find(x => x.metric === 'house');
  assert.equal(e.observations.length, 1, 'future phase start repaired'); }

// No robots: robots experiment abandoned, never redesigned.
{ const [w, c] = fresh(1000);
  w.technology = { robots: [] };
  c.growthLab.experiments = [exp('robots')];
  offlineGrowth(c, w, 0);
  const robots = c.growthLab.experiments.filter(x => x.metric === 'robots');
  assert.ok(robots.every(x => x.status !== 'running'),
    'no running robots experiment without robots'); }

console.log('audit-v193 game tests passed');
