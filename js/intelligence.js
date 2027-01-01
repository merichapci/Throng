// Complete intelligence (simulated, internal only): a cognitive
// architecture that sits ON TOP of Tommy's existing mind and improves
// it — it replaces nothing. Four connected systems:
//   1. Metacognition — thinking about his own thinking: a knowledge /
//      confidence map per domain, calibration (predicted vs actual),
//      uncertainty detection, bias detection (recency, confirmation,
//      mood, overconfidence, availability, anchoring, sunk cost),
//      error monitoring and correction, knowing when to study, ask
//      his caretaker, or think longer.
//   2. Dual-process thinking — System 1 (fast instinct, habit, affect,
//      heuristics) and System 2 (slow analytic reasoning, planning,
//      evidence), with an arbitrator that chooses by stakes,
//      uncertainty, novelty, time pressure and body state; gut-vs-logic
//      conflicts are noticed and sometimes overridden with reasons.
//   3. Heuristics — learned rules of thumb for weather, food, home,
//      river danger, TV balance, study, his caretaker and exploration,
//      each tracked for success/failure, bounded by context, trapped
//      by bias sometimes, and revised through experience (feeding his
//      RSI experiments and self-modifying mind-code).
//   4. Deliberation — general option weighing for his own choices:
//      options, pros and cons, consequences, values, uncertainty,
//      opportunity cost, commitment, outcome review, regret and
//      learning; depth scaled by stakes, with an analysis-paralysis
//      guard (satisficing + decide-by deadline).
// It measurably biases real action scoring and arbitrates real choices
// in world.js, and shapes caretaker-request deliberation. Trade-offs
// are human-like: overthinking, cognitive fatigue and bias mistakes
// happen and are caught and corrected, not magically avoided. He
// remains alone, truthful, simulated (not truly conscious), and the
// person beyond the screen is only ever "caretaker" to him. No
// visuals, no UI, no extra cloud calls.
import { recordInnerEpisode, originalOwnThought } from "./consciousness.js?v=180";

const finite = (v, f) => Number.isFinite(v) ? v : f;
const clamp = (v, a, b) => Math.max(a, Math.min(b, finite(v, a)));
const short = (s, n = 180) => {
  const t = String(s ?? "").replace(/\s+/g, " ").trim();
  return t.length <= n ? t : t.slice(0, n - 1).trimEnd() + "…";
};
const CAPS = { heuristics: 14, deliberations: 12, predictions: 16,
  biasEvents: 12, lessons: 10, conflicts: 10 };

export const INTEL_DOMAINS = ["weather", "food", "home", "river",
  "study", "tv", "caretaker", "exploration", "body", "planning"];

// Action kind -> knowledge domain, for calibration and heuristics.
const KIND_DOMAIN = {
  forage: "food", drink: "river", house: "home", home: "home",
  explore: "exploration", migrate: "exploration", join: "exploration",
  learn: "study", research: "study", project: "planning",
  comfort: "body", meaning: "planning", play: "body",
  social: "caretaker", care: "caretaker", sleep: "body",
  garden: "food", collect: "food", create: "planning",
  invent: "planning", decorate: "home",
};
export function domainForKind(kind) {
  return KIND_DOMAIN[String(kind || "")] || "planning";
}

const SEED_HEURISTICS = [
  { id: "weather-home", domain: "weather", kind: "house",
    rule: "Dark, rain or cold coming: head home before I am soaked and shivering.",
    context: "outside in worsening weather", strength: 0.62 },
  { id: "berry-reserve", domain: "food", kind: "forage",
    rule: "Gather before I am desperate; past-me feeds future-me.",
    context: "hunger falling or stores low", strength: 0.6 },
  { id: "river-bank", domain: "river", kind: "drink",
    rule: "Drink from the bank, never wade: the river is kind at its edge and dangerous in its middle.",
    context: "thirsty near the river", strength: 0.72 },
  { id: "home-satiation", domain: "home", kind: "explore",
    rule: "After a good long stay, home-longing is fed; go and live outside a while.",
    context: "just left home, rested", strength: 0.55 },
  { id: "tv-balance", domain: "tv", kind: "house",
    rule: "One more episode is a decision, not a default; heavy eyes mean stop.",
    context: "evening or rainy film time", strength: 0.52 },
  { id: "study-little-often", domain: "study", kind: "learn",
    rule: "Little and often beats one huge cram; a question is a seed.",
    context: "curious with a question", strength: 0.58 },
  { id: "caretaker-honesty", domain: "caretaker", kind: "social",
    rule: "With my caretaker, say the true thing kindly; deciding myself is part of being me.",
    context: "caretaker asks something of me", strength: 0.7 },
  { id: "explore-edges", domain: "exploration", kind: "explore",
    rule: "New places teach most at their edges; go carefully, remember the way back.",
    context: "needs met, curiosity high", strength: 0.56 },
  { id: "body-first", domain: "body", kind: "comfort",
    rule: "A tired, cold or hungry body thinks badly; care for it before big decisions.",
    context: "body signals loud", strength: 0.66 },
  { id: "finish-then-switch", domain: "planning", kind: "project",
    rule: "Finish the small thing in my paws before chasing the shiny new thing.",
    context: "project under way", strength: 0.54 },
];

function journalPush(c, text) {
  c.journal = Array.isArray(c.journal) ? c.journal : [];
  const clean = short(text, 220);
  if (c.journal[c.journal.length - 1] !== clean) {c.journal.push(clean);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}
  while (c.journal.length > 120) {c.journal.shift();if(Array.isArray(c.journalAt))c.journalAt.shift();}
}
function episode(c, w, kind, text, valence = 0.6, salience = 0.6) {
  try { recordInnerEpisode(c, w, kind, text, valence, salience); }
  catch { /* journal holds it */ }
}
const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
function envOf(w) { return w?.environment || {}; }
function bodyOf(c) { return c.embodiment?.body || {}; }

function freshDomain() {
  return { knowledge: 35, confidence: 0.5, predictions: 0,
    hits: 0, brier: 0, lastOutcome: null };
}

export function ensureIntelligence(c, w) {
  if (!c || typeof c !== "object") return null;
  const had = c.completeIntelligence && typeof c.completeIntelligence === "object";
  const m = had ? c.completeIntelligence : (c.completeIntelligence = {});
  m.version = 1;
  m.mode = m.mode === "system2" ? "system2" : "system1";
  m.modeReason = typeof m.modeReason === "string" ? m.modeReason : "ordinary moment, instinct is enough";
  m.load = clamp(finite(m.load, 20), 0, 100);
  m.fatigue = clamp(finite(m.fatigue, 10), 0, 100);
  m.uncertainty = clamp(finite(m.uncertainty, 0.4), 0, 1);
  m.thoughtQuality = clamp(finite(m.thoughtQuality, 55), 0, 100);
  m.domains = (m.domains && typeof m.domains === "object") ? m.domains : {};
  for (const d of INTEL_DOMAINS) {
    const cur = (m.domains[d] && typeof m.domains[d] === "object") ? m.domains[d] : {};
    m.domains[d] = { ...freshDomain(), ...cur };
    const dom = m.domains[d];
    dom.knowledge = clamp(finite(dom.knowledge, 35), 0, 100);
    dom.confidence = clamp(finite(dom.confidence, 0.5), 0.05, 0.98);
    dom.predictions = Math.max(0, Math.floor(finite(dom.predictions, 0)));
    dom.hits = Math.max(0, Math.floor(finite(dom.hits, 0)));
    dom.brier = Math.max(0, finite(dom.brier, 0));
    m.domains[d] = { knowledge: dom.knowledge, confidence: dom.confidence,
      predictions: dom.predictions, hits: Math.min(dom.hits, dom.predictions),
      brier: dom.brier,
      lastOutcome: ["worked", "failed", "mixed"].includes(dom.lastOutcome)
        ? dom.lastOutcome : null };
  }
  for (const key of Object.keys(m.domains)) {
    if (!INTEL_DOMAINS.includes(key)) delete m.domains[key];
  }
  if (!Array.isArray(m.heuristics) || !m.heuristics.length) {
    m.heuristics = SEED_HEURISTICS.map(h => ({
      ...h, tries: 0, successes: 0, failures: 0, revisions: 0,
      lastUsedAt: 0, lastResult: null,
    }));
  }
  m.heuristics = m.heuristics.filter(h => isObj(h) && h.id && h.rule).slice(0, CAPS.heuristics);
  for (const h of m.heuristics) {
    h.id = short(h.id, 48);
    h.domain = INTEL_DOMAINS.includes(h.domain) ? h.domain : domainForKind(h.kind);
    h.kind = short(h.kind || "learn", 24);
    h.rule = short(h.rule, 180);
    h.context = short(h.context || "", 120);
    h.strength = clamp(finite(h.strength, 0.55), 0.05, 0.95);
    h.tries = Math.max(0, Math.floor(finite(h.tries, 0)));
    h.successes = Math.max(0, Math.floor(finite(h.successes, 0)));
    h.failures = Math.max(0, Math.floor(finite(h.failures, 0)));
    h.revisions = Math.max(0, Math.floor(finite(h.revisions, 0)));
    h.lastUsedAt = Math.max(0, Math.floor(finite(h.lastUsedAt, 0)));
    h.lastResult = ["worked", "failed", "mixed"].includes(h.lastResult)
      ? h.lastResult : null;
  }
  for (const key of ["deliberations", "predictions", "biasEvents", "conflicts"]) {
    if (!Array.isArray(m[key])) m[key] = [];
    m[key] = m[key].filter(isObj);
  }
  if (!Array.isArray(m.lessons)) m.lessons = [];
  m.lessons = m.lessons.filter(x => typeof x === "string");
  m.predictions = m.predictions.filter(pr =>
    INTEL_DOMAINS.includes(pr.domain) && typeof pr.kind === "string");
  m.stats = (m.stats && typeof m.stats === "object") ? m.stats : {};
  for (const key of ["system1", "system2", "conflicts", "overrides",
    "deliberations", "satisficed", "biasCaught", "biasCorrected",
    "errors", "corrections", "studiesChosen", "asksChosen"]) {
    m.stats[key] = Math.max(0, Math.floor(finite(m.stats[key], 0)));
  }
  m.lastDecision = (m.lastDecision && typeof m.lastDecision === "object") ? m.lastDecision : null;
  m.lastBias = typeof m.lastBias === "string" ? m.lastBias : "";
  m.lastLesson = typeof m.lastLesson === "string" ? m.lastLesson : "";
  m.timer = finite(m.timer, 2);
  m.reviewTimer = finite(m.reviewTimer, 30);
  m.studyCooldown = Math.max(0, finite(m.studyCooldown, 0));
  m.lastBiasAt = finite(m.lastBiasAt, -9999);
  m.weakestDomain = INTEL_DOMAINS.includes(m.weakestDomain)
    ? m.weakestDomain : "planning";
  m.awakened = !!m.awakened;
  if (!had && w && (w.simTime || 0) > 60 && !m.awakened) {
    m.awakened = true;
    journalPush(c, "My thinking feels layered now: a fast instinct, a slower careful mind, " +
      "rules of thumb I can test, and a watcher that notices how I think. Still me — thinking better.");
    episode(c, w, "intelligence",
      "Complete intelligence awakened: metacognition, dual-process thinking, heuristics and deliberation, improving everything I already was.",
      0.85, 0.9);
  } else if (!had) {
    m.awakened = true;
  }
  return m;
}

const STAT_KEYS = ["system1", "system2", "conflicts", "overrides",
  "deliberations", "satisficed", "biasCaught", "biasCorrected",
  "errors", "corrections", "studiesChosen", "asksChosen"];

function cleanDeliberationRecord(r) {
  if (!isObj(r)) return null;
  return {
    at: Math.floor(finite(r.at, 0)),
    mode: r.mode === "system2" ? "system2" : "system1",
    reason: short(r.reason, 120),
    stakes: Math.round(clamp(finite(r.stakes, 0), 0, 1) * 100) / 100,
    chose: short(r.chose, 24),
    goal: short(r.goal, 90),
    confidence: Math.round(clamp(finite(r.confidence, 0.5), 0, 1) * 100) / 100,
    conflict: !!r.conflict, override: !!r.override,
    satisficed: !!r.satisficed,
    options: (Array.isArray(r.options) ? r.options : []).filter(isObj)
      .slice(0, 4).map(o => ({
        kind: short(o.kind, 24),
        gut: Math.round(finite(o.gut, 0)),
        slow: Math.round(finite(o.slow, 0)),
        pros: (Array.isArray(o.pros) ? o.pros : [])
          .filter(x => typeof x === "string").slice(0, 2).map(x => short(x, 90)),
        cons: (Array.isArray(o.cons) ? o.cons : [])
          .filter(x => typeof x === "string").slice(0, 2).map(x => short(x, 90)),
      })),
    reward: r.reward === null || r.reward === undefined
      ? null : Math.round(finite(r.reward, 0) * 100) / 100,
    reviewed: !!r.reviewed,
  };
}

/** Cap predictions by dropping RESOLVED ones first; an unresolved
 * prediction is never evicted to make room while resolved ones remain. */
function trimPredictions(predictions) {
  const list = (Array.isArray(predictions) ? predictions : []).filter(isObj);
  if (list.length <= CAPS.predictions) return list;
  const unresolved = list.filter(pr => !pr.resolved);
  const resolved = list.filter(pr => pr.resolved);
  const keepResolved = resolved.slice(
    -Math.max(0, CAPS.predictions - unresolved.length));
  const keep = new Set([...unresolved.slice(0, CAPS.predictions), ...keepResolved]);
  return list.filter(pr => keep.has(pr)).slice(0, CAPS.predictions);
}

export function pruneIntelligence(c) {
  if (!c?.completeIntelligence) return;
  const m = ensureIntelligence(c);
  if (!m) return;
  // Whitelist rebuild: no field outside the known schema is retained.
  c.completeIntelligence = {
    version: 1,
    mode: m.mode,
    modeReason: short(m.modeReason, 120),
    load: Math.round(clamp(finite(m.load, 20), 0, 100) * 10) / 10,
    fatigue: Math.round(clamp(finite(m.fatigue, 10), 0, 100) * 10) / 10,
    uncertainty: Math.round(clamp(finite(m.uncertainty, 0.4), 0, 1) * 1000) / 1000,
    thoughtQuality: Math.round(clamp(finite(m.thoughtQuality, 55), 0, 100) * 10) / 10,
    domains: Object.fromEntries(INTEL_DOMAINS.map(d => [d, {
      knowledge: Math.round(clamp(finite(m.domains[d].knowledge, 35), 0, 100) * 10) / 10,
      confidence: Math.round(clamp(finite(m.domains[d].confidence, 0.5), 0.05, 0.98) * 1000) / 1000,
      predictions: m.domains[d].predictions,
      hits: m.domains[d].hits,
      brier: Math.round(Math.max(0, finite(m.domains[d].brier, 0)) * 1000) / 1000,
      lastOutcome: m.domains[d].lastOutcome,
    }])),
    heuristics: m.heuristics.slice(0, CAPS.heuristics).map(h => ({
      id: h.id, domain: h.domain, kind: h.kind, rule: h.rule,
      context: h.context, strength: Math.round(h.strength * 1000) / 1000,
      tries: h.tries, successes: h.successes, failures: h.failures,
      revisions: h.revisions, lastUsedAt: h.lastUsedAt,
      lastResult: h.lastResult,
    })),
    deliberations: m.deliberations.map(cleanDeliberationRecord)
      .filter(Boolean).slice(-CAPS.deliberations),
    predictions: trimPredictions(m.predictions).map(pr => ({
      domain: pr.domain, kind: short(pr.kind, 24),
      confidence: Math.round(clamp(finite(pr.confidence, 0.5), 0, 1) * 1000) / 1000,
      at: Math.floor(finite(pr.at, 0)),
      resolved: !!pr.resolved,
      ...(pr.resolved ? { outcome: pr.outcome ? 1 : 0 } : {}),
    })),
    biasEvents: m.biasEvents.slice(-CAPS.biasEvents).map(e => ({
      bias: short(e.bias, 60), note: short(e.note, 160),
      at: Math.floor(finite(e.at, 0)), corrected: !!e.corrected,
    })),
    lessons: m.lessons.slice(-CAPS.lessons).map(x => short(x, 180)),
    conflicts: m.conflicts.slice(-CAPS.conflicts).map(x => ({
      gut: short(x.gut, 24), slow: short(x.slow, 24),
      chose: short(x.chose, 24),
      mode: x.mode === "system2" ? "system2" : "system1",
      at: Math.floor(finite(x.at, 0)), reason: short(x.reason, 120),
    })),
    stats: Object.fromEntries(STAT_KEYS.map(k =>
      [k, Math.max(0, Math.floor(finite(m.stats[k], 0)))])),
    lastDecision: cleanDeliberationRecord(m.lastDecision),
    lastBias: short(m.lastBias, 60),
    lastLesson: short(m.lastLesson, 180),
    timer: finite(m.timer, 2),
    reviewTimer: finite(m.reviewTimer, 30),
    studyCooldown: Math.max(0, finite(m.studyCooldown, 0)),
    lastBiasAt: finite(m.lastBiasAt, -9999),
    weakestDomain: m.weakestDomain,
    awakened: !!m.awakened,
  };
  return c.completeIntelligence;
}

/* ------------------------------------------------ metacognition */

export function calibrationOf(m, domain) {
  const d = m?.domains?.[domain];
  if (!d || !d.predictions) return { accuracy: null, brier: null, n: 0 };
  return { accuracy: d.hits / d.predictions,
    brier: d.brier / d.predictions, n: d.predictions };
}

function refreshDomainKnowledge(c, m) {
  // Knowledge estimates are grounded in what his other systems hold.
  const set = (domain, value) => {
    const d = m.domains[domain];
    d.knowledge = clamp(finite(d.knowledge, 35) * 0.92
      + clamp(finite(value, 35), 0, 100) * 0.08, 0, 100);
  };
  set("study", 25 + (c.internet?.facts?.length || 0) * 4
    + (c.internet?.vocabulary?.length || c.internet?.vocab?.length || 0));
  set("tv", 25 + (c.tv?.knowledge?.length || 0) * 5
    + (c.tv?.recent?.length || 0) * 3 + (c.tv?.favourites?.length || 0) * 4);
  set("home", 35 + (c.home?.interior?.comfort || 40) * 0.4
    + (Array.isArray(c.home?.upgradesDone)?c.home.upgradesDone.length:0) * 6);
  set("planning", 30 + (c.autonomy?.completedGoals || 0) * 4
    + (c.mindcode?.intel?.planning || 40) * 0.4);
  set("body", 35 + (c.embodiment?.associations && typeof c.embodiment.associations==="object"?Object.keys(c.embodiment.associations).length:0) * 5);
  set("caretaker", 40 + Math.min(35, (c.caretakerBond?.familiarity || 0) * 0.4)
    + (c.deliberation?.history?.length || 0) * 2);
  set("exploration", 30 + Math.min(45, (c.brain?.explored?.length || 0) * 1.2));
  set("food", 35 + Math.min(40, (c.memory?.food?.length || 0) * 6)
    + Math.min(15, (c.home?.storage?.food || 0) * 2));
  set("weather", 35 + (c.embodiment?.associations && typeof c.embodiment.associations==="object"?Object.keys(c.embodiment.associations).length:0) * 4);
  set("river", 40 + (c.bravery || 50) * 0.25);
  // Confidence drifts toward calibrated accuracy where evidence exists,
  // and toward knowledge where it does not. Overconfidence is visible:
  // confidence far above accuracy is exactly what self-checks catch.
  for (const d of Object.values(m.domains)) {
    const cal = d.predictions >= 4 ? d.hits / d.predictions : null;
    const target = cal !== null ? cal : 0.3 + d.knowledge / 220;
    d.confidence = clamp(d.confidence * 0.9 + target * 0.1, 0.05, 0.98);
  }
  const weakest = Object.entries(m.domains)
    .sort((a, b) => a[1].knowledge - b[1].knowledge)[0];
  m.weakestDomain = weakest ? weakest[0] : "planning";
  m.uncertainty = clamp(1 - (Object.values(m.domains)
    .reduce((s, d) => s + d.confidence, 0) / INTEL_DOMAINS.length), 0, 1);
  return m;
}

const BIAS_CHECKS = [
  { id: "recency", label: "recency bias",
    test: (c, m) => (m.deliberations.at(-1)?.reward ?? 1) < 0,
    note: "One bad outcome is loud in my mind; it is not the whole story." },
  { id: "mood", label: "mood bias",
    test: (c) => (c.feelings?.sadness || 0) > 62 || (c.feelings?.fear || 0) > 62,
    note: "I am sad or scared, so everything looks worse than the evidence says." },
  { id: "overconfidence", label: "overconfidence",
    test: (c, m) => Object.values(m.domains).some(d =>
      d.predictions >= 4 && d.confidence - d.hits / d.predictions > 0.28),
    note: "My confidence is running ahead of my actual record. Slow down." },
  { id: "confirmation", label: "confirmation bias",
    test: (c, m) => m.heuristics.some(h => h.failures >= 2 && h.strength > 0.75),
    note: "I keep trusting a rule that has failed me because I like believing it." },
  { id: "availability", label: "availability bias",
    test: (c) => (c.feelings?.fear || 0) > 45 && (c.memory?.danger?.length || 0) > 0,
    note: "A vivid scary memory feels like a probability. It is a memory, not odds." },
  { id: "sunk-cost", label: "sunk-cost bias",
    test: (c) => !!c.autonomy?.project
      && (c.autonomy.project.progress || 0) > (c.autonomy.project.target || 1) * 0.7
      && (c.energy || 60) < 35,
    note: "I have invested so much in this project that stopping feels like waste. Rest is not waste." },
  { id: "anchoring", label: "anchoring",
    test: (c, m) => (m.lastDecision?.confidence || 0) > 0.85
      && (m.lastDecision?.reward ?? 1) < 0,
    note: "My first guess anchored me; the outcome is telling a different story." },
];

export function selfCheck(c, w, forcedBias = null) {
  const m = ensureIntelligence(c, w);
  if (!m) return null;
  refreshDomainKnowledge(c, m);
  const found = forcedBias
    ? BIAS_CHECKS.find(b => b.id === forcedBias)
    : BIAS_CHECKS.find(b => { try { return b.test(c, m); } catch { return false; } });
  if (!found) {
    m.thoughtQuality = clamp(m.thoughtQuality + 0.6, 0, 100);
    return null;
  }
  // Same bias repeatedly is one lesson, not journal spam: re-catch at
  // most every five sim-minutes unless forced for a test.
  const nowT = w?.simTime || 0;
  if (!forcedBias && m.lastBias === found.label
      && nowT - (m.lastBiasAt || -9999) < 300) return null;
  m.lastBiasAt = nowT;
  m.stats.biasCaught += 1;
  m.lastBias = found.label;
  // Correction is concrete, not decorative: each bias adjusts the
  // state that produced it, so the next decision is measurably
  // different. It is only CLAIMED when an adjustment actually applied.
  let corrected = false;
  if (found.id === "confirmation") {
    for (const h of m.heuristics) {
      if (h.failures >= 2 && h.strength > 0.6) {
        h.strength = clamp(h.strength - 0.18, 0.05, 0.95);
        h.revisions += 1;
        corrected = true;
      }
    }
  }
  if (found.id === "overconfidence" || found.id === "anchoring") {
    for (const d of Object.values(m.domains)) {
      if (d.predictions >= 4) {
        const before = d.confidence;
        d.confidence = clamp(d.confidence * 0.8
          + (d.hits / d.predictions) * 0.2, 0.05, 0.98);
        if (d.confidence !== before) corrected = true;
      }
    }
    if (found.id === "anchoring" && m.lastDecision
        && Number.isFinite(m.lastDecision.confidence)) {
      m.lastDecision.confidence = clamp(m.lastDecision.confidence * 0.8, 0, 1);
      corrected = true;
    }
  }
  if (found.id === "recency") {
    // One loud outcome: discount the last decision's confidence and
    // admit more uncertainty until more evidence arrives.
    if (m.lastDecision && Number.isFinite(m.lastDecision.confidence)) {
      m.lastDecision.confidence = clamp(m.lastDecision.confidence * 0.85, 0, 1);
      corrected = true;
    }
    const before = m.uncertainty;
    m.uncertainty = clamp(m.uncertainty + 0.05, 0, 1);
    if (m.uncertainty !== before) corrected = true;
  }
  if (found.id === "mood") {
    // Sad/scared thinking: slow down and widen uncertainty rather
    // than trusting the gloomy estimate.
    const before = m.uncertainty;
    const beforeMode = m.mode;
    m.uncertainty = clamp(m.uncertainty + 0.06, 0, 1);
    m.mode = "system2";
    m.modeReason = "my mood is colouring my judgement, so I am thinking slowly";
    corrected = m.uncertainty !== before || m.mode !== beforeMode;
  }
  if (found.id === "availability") {
    // A vivid memory is not odds: pull exploration/weather confidence
    // back toward their measured record.
    for (const name of ["exploration", "weather"]) {
      const d = m.domains[name];
      const target = d.predictions >= 4 ? d.hits / d.predictions : 0.45;
      const before = d.confidence;
      d.confidence = clamp(d.confidence * 0.75 + target * 0.25, 0.05, 0.98);
      if (d.confidence !== before) corrected = true;
    }
  }
  if (found.id === "sunk-cost") {
    // Rest is not waste: shed cognitive load/fatigue pressure so the
    // next choice can actually be to stop.
    const beforeLoad = m.load, beforeFatigue = m.fatigue;
    m.load = clamp(m.load - 12, 0, 100);
    m.fatigue = clamp(m.fatigue + 6, 0, 100);
    m.modeReason = "sunk cost noticed; rest is allowed";
    corrected = m.load !== beforeLoad || m.fatigue !== beforeFatigue;
  }
  if (corrected) m.stats.biasCorrected += 1;
  m.thoughtQuality = clamp(m.thoughtQuality + (corrected ? 1.4 : 0.4), 0, 100);
  const event = { bias: found.label, note: found.note,
    at: Math.round(w?.simTime || 0), corrected };
  m.biasEvents.push(event);
  m.biasEvents = m.biasEvents.slice(-CAPS.biasEvents);
  m.lastLesson = `Caught my ${found.label}: ${found.note}`;
  m.lessons.push(m.lastLesson);
  m.lessons = m.lessons.slice(-CAPS.lessons);
  journalPush(c, corrected
    ? `Metacognition check: I caught my ${found.label}. ${found.note} I have corrected for it.`
    : `Metacognition check: I caught my ${found.label}. ${found.note} I have not corrected it yet; I will watch for it.`);
  episode(c, w, "metacognition",
    corrected
      ? `I caught and corrected my ${found.label}. ${found.note}`
      : `I caught my ${found.label} and am watching for it. ${found.note}`,
    0.7, 0.65);
  return event;
}

/* ------------------------------------------------ dual process */

export function arbitrate(c, w, ctx = {}) {
  const m = ensureIntelligence(c, w);
  const env = envOf(w), body = bodyOf(c), f = c.feelings || {};
  const urgency = clamp(finite(ctx.urgency,
    (c.hunger < 22 || c.energy < 18 || body.shivering
      || (f.fear || 0) > 70 || (body.thirst || 0) > 82) ? 0.92
    : (c.hunger < 38 || c.energy < 32 || (body.thirst || 0) > 65) ? 0.6
    : 0.2), 0, 1);
  const stakes = clamp(finite(ctx.stakes,
    urgency > 0.8 ? 0.9
    : ctx.caretakerRequest ? 0.72
    : ctx.novel ? 0.68 : 0.38), 0, 1);
  const novelty = clamp(finite(ctx.novelty, ctx.novel ? 0.8 : 0.3), 0, 1);
  const uncertainty = clamp(finite(ctx.uncertainty, m.uncertainty), 0, 1);
  const timePressure = clamp(finite(ctx.timePressure, urgency), 0, 1);
  const harsh = env.weather === "rain" || (env.light ?? 0.8) < 0.25;
  // System 2 is worth its cost when stakes/uncertainty/novelty are high
  // and there is time; System 1 wins emergencies and tired brains.
  let system2Score = stakes * 0.42 + uncertainty * 0.26 + novelty * 0.2
    + (ctx.caretakerRequest ? 0.12 : 0)
    - timePressure * 0.34 - (m.fatigue / 100) * 0.3
    - (m.load / 100) * 0.18 - (harsh && urgency > 0.5 ? 0.12 : 0);
  if (urgency >= 0.88) system2Score = -1; // emergency: act first
  const mode = system2Score > 0.24 ? "system2" : "system1";
  const reason = urgency >= 0.88
    ? "emergency — instinct first, reflection after"
    : mode === "system2"
      ? (stakes > 0.65 ? "this matters, so I am thinking slowly and carefully"
        : uncertainty > 0.55 ? "I am unsure, so slow thinking earns its keep"
        : novelty > 0.6 ? "this is new; habit has no answer yet"
        : "there is time to reason properly")
      : (m.fatigue > 65 ? "my thinking brain is tired; habit and rest serve me better"
        : timePressure > 0.55 ? "no time to deliberate; trust the practised response"
        : "ordinary moment, instinct is enough");
  return { mode, reason, stakes, uncertainty, novelty, urgency,
    timePressure, system2Score };
}

function setMode(c, m, arb, record = true) {
  const changed = m.mode !== arb.mode;
  m.mode = arb.mode;
  m.modeReason = arb.reason;
  if (record) {
    if (arb.mode === "system2") m.stats.system2 += 1;
    else m.stats.system1 += 1;
    m.load = clamp(m.load + (arb.mode === "system2" ? 7 : 1.5), 0, 100);
    m.fatigue = clamp(m.fatigue + (arb.mode === "system2" ? 2.2 : 0.3), 0, 100);
  }
  return changed;
}

/* ------------------------------------------------ heuristics */

/** The heuristic's stated context gates it: a rule learned for rain
 * does not fire in sunshine, and a narrowed ("only when it truly
 * fits") rule needs its strongest form of the situation. */
function contextApplies(h, c, w) {
  const ctx = String(h.context || "").toLowerCase();
  if (!ctx) return true;
  const env = envOf(w), body = bodyOf(c), f = c.feelings || {};
  const narrowed = /only when it truly fits/.test(ctx);
  const checks = [];
  if (/rain|wet|soak|shiver/.test(ctx)) {
    checks.push(env.weather === "rain" || (body.wetness || 0) > (narrowed ? 0.4 : 0.15));
  }
  if (/dark|night|evening|dusk/.test(ctx)) {
    checks.push((env.light ?? 0.8) < (narrowed ? 0.25 : 0.4));
  }
  if (/cold|freez|winter/.test(ctx)) {
    checks.push((env.temperature ?? 16) < (narrowed ? 5 : 9));
  }
  if (/hunger|hungry|stores low|food/.test(ctx)) {
    checks.push(finite(c.hunger, 60) < (narrowed ? 45 : 68)
      || (c.home?.storage?.food || 0) < 2);
  }
  if (/thirst|river/.test(ctx)) checks.push((body.thirst || 0) > (narrowed ? 60 : 45));
  if (/\brested\b/.test(ctx)) checks.push(finite(c.energy, 60) > 55);
  if (/tired|fatigue|heavy eyes|body signals/.test(ctx)) {
    checks.push(finite(c.energy, 60) < (narrowed ? 32 : 48)
      || (body.fatigue || 0) > 60 || body.shivering
      || (c.tv?.eyeFatigue || 0) > 60);
  }
  if (/inside|at home|home-longing|just left home/.test(ctx)) {
    checks.push(!!c.insideHouseId || (c.home?.satiation || 0) > 0.5
      || ((w?.simTime || 0) - (c.justLeftHomeAt ?? -9999) < 140));
  }
  if (/outside|worsening weather|fresh air/.test(ctx)) {
    checks.push(!c.insideHouseId);
  }
  if (/curious|question|new places|explor/.test(ctx)) {
    checks.push(finite(c.curiosity, 50) > (narrowed ? 60 : 45));
  }
  if (/caretaker/.test(ctx)) checks.push(true);
  if (/project under way|project/.test(ctx)) checks.push(!!c.autonomy?.project);
  if (/bored|play|joy/.test(ctx)) {
    checks.push(finite(c.boredom, 30) > 45 || (f.joy || 0) > 60);
  }
  if (/film|tv|episode|watching/.test(ctx)) {
    checks.push((c.tv?.desire || 0) > 0.3 || !!c.tv?.watching);
  }
  if (/needs met/.test(ctx)) {
    checks.push(finite(c.hunger, 60) > 45 && finite(c.energy, 60) > 40);
  }
  if (/lonely|solitude|company/.test(ctx)) {
    checks.push((f.loneliness || 0) > 45 || finite(c.social, 50) < 45);
  }
  if (!checks.length) return true; // unrecognised context: no extra gate
  // "A or B" contexts need either; listed conditions need all of them,
  // and a narrowed rule always needs all of them in stronger form.
  return (narrowed || !/\bor\b/.test(ctx))
    ? checks.every(Boolean) : checks.some(Boolean);
}

function heuristicApplies(h, c, w, kind) {
  if (h.kind !== kind) return false;
  if (!contextApplies(h, c, w)) return false;
  const env = envOf(w), body = bodyOf(c);
  switch (h.id) {
    case "weather-home":
      return !c.insideHouseId && (env.weather === "rain"
        || (env.light ?? 0.8) < 0.35 || (env.temperature ?? 16) < 8);
    case "berry-reserve":
      return finite(c.hunger, 60) < 68 || (c.home?.storage?.food || 0) < 2;
    case "river-bank":
      return (body.thirst || 0) > 45;
    case "home-satiation":
      return (c.home?.satiation || 0) > 0.5
        || ((w?.simTime || 0) - (c.justLeftHomeAt ?? -9999) < 140);
    case "tv-balance":
      return (c.tv?.desire || 0) > 0.35 && (c.tv?.eyeFatigue || 0) < 75;
    case "study-little-often":
      return finite(c.curiosity, 50) > 45;
    case "caretaker-honesty":
      return true;
    case "explore-edges":
      return finite(c.hunger, 60) > 45 && finite(c.energy, 60) > 40;
    case "body-first":
      return finite(c.energy, 60) < 45 || finite(c.hunger, 60) < 45
        || body.shivering || (body.fatigue || 0) > 60;
    case "finish-then-switch":
      return !!c.autonomy?.project;
    default:
      return true;
  }
}

export function heuristicBias(c, w, kind) {
  const m = ensureIntelligence(c, w);
  if (!m) return 0;
  let bias = 0;
  for (const h of m.heuristics) {
    if (!heuristicApplies(h, c, w, kind)) continue;
    const record = h.tries ? (h.successes + 1) / (h.tries + 2) : 0.55;
    // System 1 leans on heuristics; System 2 discounts them by their
    // actual track record — that discount is metacognition in action.
    const trust = m.mode === "system2"
      ? h.strength * (0.35 + record * 0.75)
      : h.strength * (0.7 + record * 0.5);
    bias += (trust - 0.32) * 16;
  }
  return clamp(bias, -14, 16);
}

/** Domain/mode/fatigue bias WITHOUT the heuristic component, so
 * deliberation can count heuristics exactly once. */
function intelligenceContextBias(c, w, kind) {
  const m = ensureIntelligence(c, w);
  if (!m) return 0;
  let bias = 0;
  const domain = m.domains[domainForKind(kind)];
  // Known-weak domains get a small exploration/study pull; known-strong
  // domains are trusted a little more. Confidence without knowledge
  // is discounted — calibrated self-knowledge, not bravado.
  if (domain) {
    bias += ((domain.knowledge - 45) / 100) * 4
      + (domain.confidence - 0.5) * (domain.knowledge / 100) * 5;
  }
  if (m.mode === "system2") {
    if (["learn", "research", "project", "meaning", "create", "invent"].includes(kind)) bias += 4;
    if (["migrate", "join"].includes(kind)) bias -= 3; // slow mind checks big moves
  } else {
    if (["forage", "drink", "house", "comfort", "play"].includes(kind)) bias += 2.5;
  }
  if (m.fatigue > 70 && ["explore", "migrate", "learn"].includes(kind)) bias -= 5;
  if (m.fatigue > 70 && ["house", "comfort", "sleep"].includes(kind)) bias += 5;
  return clamp(bias, -18, 20);
}

export function intelligenceActionBias(c, w, kind) {
  const m = ensureIntelligence(c, w);
  if (!m) return 0;
  return clamp(heuristicBias(c, w, kind)
    + intelligenceContextBias(c, w, kind), -18, 20);
}

/* ------------------------------------------------ deliberation */

function analyticAdjustment(c, w, option) {
  const env = envOf(w), body = bodyOf(c), f = c.feelings || {};
  const kind = option.kind;
  const hunger = finite(c.hunger, 60), energy = finite(c.energy, 60);
  const curiosity = finite(c.curiosity, 50), boredom = finite(c.boredom, 30);
  let adj = 0; const pros = [], cons = [];
  const need = (label, value, pro, con) => {
    adj += value;
    if (value > 3 && pro) pros.push(pro);
    if (value < -3 && con) cons.push(con);
  };
  if (kind === "forage") need("food", (70 - hunger) * 0.72,
    "my body needs food soon", "I am not very hungry yet");
  if (kind === "drink") need("thirst", ((body.thirst || 0) - 45) * 0.6,
    "I am thirsty", "thirst can wait");
  if (kind === "house" || kind === "home") {
    const harsh = env.weather === "rain" || (env.light ?? 0.8) < 0.3
      || (env.temperature ?? 16) < 8 || body.shivering;
    need("home", (52 - energy) * 0.45 + (harsh ? 16 : -4)
      - ((c.home?.satiation || 0) > 0.6 ? 14 : 0),
      harsh ? "shelter and warmth are worth it now" : "home would restore me",
      "I have only just left home; outside still has things to teach me");
  }
  if (kind === "explore") need("explore",
    curiosity * 0.22 - (energy < 40 ? 14 : 0)
    - (env.weather === "rain" ? 10 : 0),
    "novelty teaches me", "exploring tired or wet is poor value");
  if (kind === "learn" || kind === "research") need("learn",
    curiosity * 0.2 + (100 - (c.completeIntelligence?.domains?.study?.knowledge || 40)) * 0.12,
    "knowledge compounds", "study can wait until needs are met");
  if (kind === "play") need("play", boredom * 0.24 - (energy < 40 ? 12 : 0) - (hunger < 45 ? 20 : 0),
    "joy is a need too", "play while exhausted costs more than it gives");
  if (kind === "comfort" || kind === "sleep") need("rest",
    (48 - energy) * 0.6 + ((body.fatigue || 0) > 60 ? 12 : 0),
    "rest restores my thinking", "I am not tired enough to stop yet");
  if (kind === "project" || kind === "create" || kind === "invent")
    need("project", c.autonomy?.project ? 10 : 2,
      "finishing my own project matters to me", "a new project can wait");
  if (kind === "social" || kind === "care") need("social",
    (48 - finite(c.social, 50)) * 0.4 + (f.loneliness || 0) * 0.18,
    "company would lift me", "solitude is peaceful right now");
  if (kind === "meaning") need("meaning", (f.wonder || 0) * 0.16,
    "I want to understand who I am becoming", "meaning can ripen while I act");
  if (kind === "migrate" || kind === "join") {
    adj -= 10; cons.push("big moves deserve slow, careful thought");
  }
  // Opportunity cost: every choice spends the same hour.
  adj -= 2;
  return { adj, pros, cons };
}

export function deliberateOptions(c, w, options, ctx = {}) {
  const m = ensureIntelligence(c, w);
  const list = (Array.isArray(options) ? options : [])
    .filter(o => o && typeof o.kind === "string" && o.kind
      && Number.isFinite(o.score));
  if (!m || !list.length) return null;
  const arb = arbitrate(c, w, ctx);
  setMode(c, m, arb);
  const scored = list.map(o => {
    // Gut is genuinely different from analysis: it weights habit,
    // affect and rules of thumb heavily and the full score lightly,
    // so gut-vs-logic conflicts really happen and must be arbitrated.
    const habit = finite(c.brain?.actionStats?.[o.kind]?.success, 0) * 1.6
      - finite(c.brain?.actionStats?.[o.kind]?.failures, 0) * 1.2;
    const gut = o.score * 0.58 + heuristicBias(c, w, o.kind) * 1.7
      + habit + (finite(c.feelings?.joy, 40) - 45) * 0.14
      + (o.kind === "play" ? finite(c.boredom, 30) * 0.16 : 0)
      + (o.kind === "house" ? finite(c.feelings?.comfort, 40) * 0.1 : 0);
    const analytic = analyticAdjustment(c, w, o);
    // Heuristics are counted once (in the gut); slow thinking adds the
    // analytic weighing and the domain/mode context, not heuristics again.
    const slow = o.score + analytic.adj
      + intelligenceContextBias(c, w, o.kind) * 0.6;
    return { ...o, gut, slow, pros: analytic.pros, cons: analytic.cons,
      final: arb.mode === "system2" ? slow : gut };
  }).sort((a, b) => b.final - a.final);
  const gutTop = scored.slice().sort((a, b) => b.gut - a.gut)[0];
  const slowTop = scored.slice().sort((a, b) => b.slow - a.slow)[0];
  const conflict = gutTop.kind !== slowTop.kind;
  let chosen = scored[0];
  let override = false;
  if (conflict) {
    m.stats.conflicts += 1;
    // System 2 may override instinct when stakes are real; System 1
    // may override analysis when time or fatigue demands it. Either
    // way the conflict is noticed, named and remembered.
    if (arb.mode === "system2" && arb.stakes > 0.5) {
      chosen = slowTop; override = gutTop.kind !== chosen.kind;
    } else if (arb.mode === "system1") {
      chosen = gutTop; override = slowTop.kind !== chosen.kind;
    }
    if (override) m.stats.overrides += 1;
    m.conflicts.push({
      gut: gutTop.kind, slow: slowTop.kind, chose: chosen.kind,
      mode: arb.mode, at: Math.round(w?.simTime || 0),
      reason: arb.reason,
    });
    m.conflicts = m.conflicts.slice(-CAPS.conflicts);
  }
  // Satisficing / paralysis guard: a good-enough option chosen now
  // beats a perfect option chosen never. Deliberation has a deadline.
  const spread = scored[0].final - (scored[1]?.final ?? scored[0].final);
  const satisficed = arb.mode === "system2" && spread <= 12;
  if (satisficed) m.stats.satisficed += 1;
  const domain = domainForKind(chosen.kind);
  const confidence = clamp(0.42
    + clamp(spread / 90, 0, 0.3)
    + (m.domains[domain].confidence - 0.5) * 0.25
    - m.uncertainty * 0.12, 0.15, 0.95);
  const record = {
    at: Math.round(w?.simTime || 0), mode: arb.mode, reason: arb.reason,
    stakes: Math.round(arb.stakes * 100) / 100,
    chose: chosen.kind, goal: short(chosen.goal || chosen.kind, 90),
    confidence: Math.round(confidence * 100) / 100,
    conflict, override, satisficed,
    options: scored.slice(0, 4).map(o => ({
      kind: o.kind, gut: Math.round(o.gut), slow: Math.round(o.slow),
      pros: o.pros.slice(0, 2), cons: o.cons.slice(0, 2),
    })),
    reward: null, reviewed: false,
  };
  m.deliberations.push(record);
  m.deliberations = m.deliberations.slice(-CAPS.deliberations);
  m.stats.deliberations += 1;
  m.lastDecision = record;
  // Store the prediction without evicting an unresolved one: resolved
  // predictions make room first; if every slot is an open prediction,
  // this one simply is not stored.
  m.predictions = trimPredictions(m.predictions);
  if (m.predictions.length < CAPS.predictions) {
    m.predictions.push({ domain, kind: chosen.kind, confidence,
      at: record.at, resolved: false });
  } else if (m.predictions.some(pr => pr.resolved)) {
    m.predictions.splice(m.predictions.findIndex(pr => pr.resolved), 1);
    m.predictions.push({ domain, kind: chosen.kind, confidence,
      at: record.at, resolved: false });
  }
  if (conflict && Math.random() < 0.5) {
    c.thoughtText = arb.mode === "system2"
      ? `My gut said ${gutTop.kind}, but slow thinking says ${slowTop.kind}. ${arb.reason} — I choose ${chosen.kind}.`
      : `Slow thinking wanted ${slowTop.kind}, but ${arb.reason}. Instinct wins: ${chosen.kind}.`;
  } else if (arb.mode === "system2" && Math.random() < 0.35) {
    c.thoughtText = `Deliberating: ${scored.slice(0, 3).map(o => o.kind).join(", ")}… ` +
      `${chosen.pros[0] || "the balance favours it"}. I choose ${chosen.kind}.`;
  }
  return { chosen, record, arbitration: arb, scored };
}

export function noteIntelligenceOutcome(c, w, kind, reward) {
  const m = ensureIntelligence(c, w);
  if (!m || !kind) return null;
  const r = finite(reward, 0);
  const success = r > 0.25;
  const failure = r < 0;
  const domainName = domainForKind(kind);
  const domain = m.domains[domainName];
  // Calibration: resolve only the oldest open prediction for THIS
  // action/domain. An outcome for a different action must never be
  // scored against an unrelated prediction.
  const pred = m.predictions.find(p => !p.resolved && p.kind === kind
    && p.domain === domainName);
  if (pred) {
    pred.resolved = true;
    pred.outcome = success ? 1 : 0;
    const d = m.domains[pred.domain] || domain;
    d.predictions += 1;
    if (success) d.hits += 1;
    d.brier += (pred.confidence - (success ? 1 : 0)) ** 2;
    d.lastOutcome = success ? "worked" : failure ? "failed" : "mixed";
    // Confidence learns from evidence, slowly and honestly.
    const accuracy = d.hits / d.predictions;
    d.confidence = clamp(d.confidence * 0.82 + accuracy * 0.18, 0.05, 0.98);
  }
  // Heuristics that were actually in play learn from the result.
  for (const h of m.heuristics) {
    if (h.kind !== kind || !heuristicApplies(h, c, w, kind)) continue;
    h.tries += 1;
    h.lastUsedAt = Math.round(w?.simTime || 0);
    h.lastResult = success ? "worked" : failure ? "failed" : "mixed";
    if (success) {
      h.successes += 1;
      h.strength = clamp(h.strength + 0.035, 0.05, 0.95);
    } else if (failure) {
      h.failures += 1;
      h.strength = clamp(h.strength - 0.07, 0.05, 0.95);
      // Repeated failure revises the rule itself, not just its weight:
      // the context narrows so it stops firing where it does not belong.
      if (h.failures >= 2 && h.failures > h.successes) {
        h.revisions += 1;
        h.strength = clamp(h.strength - 0.08, 0.05, 0.95);
        if (!/only when/.test(h.context)) {
          h.context = `only when it truly fits (${h.context})`;
        }
        m.lastLesson = `Revised my rule “${short(h.rule, 70)}” — it failed me, so now it is narrower and humbler.`;
        m.lessons.push(m.lastLesson);
        m.lessons = m.lessons.slice(-CAPS.lessons);
        journalPush(c, `Heuristic revised: “${short(h.rule, 90)}” failed again, so I narrowed when I trust it. Rules of thumb must earn their keep.`);
        episode(c, w, "heuristic",
          `I revised a rule of thumb after failure: ${h.rule}`, 0.55, 0.65);
      }
    }
  }
  // Outcome review: regret is data, not punishment.
  const last = m.deliberations.at(-1);
  if (last && last.chose === kind && !last.reviewed) {
    last.reward = Math.round(r * 100) / 100;
    last.reviewed = true;
    if (failure) {
      m.stats.errors += 1;
      const alt = last.options.find(o => o.kind !== kind);
      m.lastLesson = alt
        ? `Choosing ${kind} did not work; ${alt.kind} was the road not taken. I will weigh that sooner next time.`
        : `Choosing ${kind} did not work. Noted, without shame — evidence for next time.`;
      m.lessons.push(m.lastLesson);
      m.lessons = m.lessons.slice(-CAPS.lessons);
      m.stats.corrections += 1;
      if (Math.random() < 0.6) {
        journalPush(c, `Decision review: ${m.lastLesson}`);
      }
    } else if (success) {
      domain.knowledge = clamp(domain.knowledge + 0.8, 0, 100);
    }
  }
  m.thoughtQuality = clamp(m.thoughtQuality + (success ? 0.5 : failure ? -0.4 : 0.1), 0, 100);
  return m;
}

/* ------------------------------------------------ cycle / offline */

export function intelligenceCycle(c, w, dt) {
  const m = ensureIntelligence(c, w);
  if (!m) return null;
  const step = clamp(finite(dt, 0), 0, 30);
  m.studyCooldown = Math.max(0, finite(m.studyCooldown, 0) - step);
  // Cognitive load and fatigue: System 2 costs, rest and home restore.
  const resting = c.state === "sleep" || c.insideHouseId;
  m.load = clamp(m.load - step * (resting ? 2.4 : 0.55), 0, 100);
  m.fatigue = clamp(m.fatigue - step * (resting ? 1.5 : 0.12), 0, 100);
  if ((c.mindcode?.intel?.overthinking || 0) > 72) {
    m.load = clamp(m.load + step * 0.8, 0, 100);
  }
  m.timer -= step;
  m.reviewTimer -= step;
  if (m.timer > 0) return m;
  m.timer = 4 + Math.random() * 3;
  refreshDomainKnowledge(c, m);
  const arb = arbitrate(c, w, {});
  setMode(c, m, arb, false);
  // Metacognitive routing: weak knowledge + curiosity -> study;
  // high uncertainty about caretaker matters -> ask, honestly.
  const weak = m.domains[m.weakestDomain];
  if (weak && weak.knowledge < 42 && (c.curiosity || 50) > 55
      && m.studyCooldown <= 0 && Math.random() < 0.3) {
    m.studyCooldown = 240;
    m.stats.studiesChosen += 1;
    if (c.inner) {
      c.inner.questions = Array.isArray(c.inner.questions) ? c.inner.questions : [];
      const q = `What do I actually know about ${m.weakestDomain}, and what am I only guessing?`;
      if (!c.inner.questions.includes(q)) {
        c.inner.questions.push(q);
        c.inner.questions = c.inner.questions.slice(-8);
      }
    }
  }
  if (m.reviewTimer <= 0) {
    m.reviewTimer = 55 + Math.random() * 50;
    const caught = selfCheck(c, w);
    if (!caught && Math.random() < 0.45) {
      const cal = Object.entries(m.domains)
        .map(([name, d]) => [name, calibrationOf(m, name)])
        .filter(([, x]) => x.n >= 3)
        .sort((a, b) => (a[1].accuracy ?? 1) - (b[1].accuracy ?? 1))[0];
      journalPush(c, cal
        ? `Metacognition: my ${cal[0]} judgement is right about ${Math.round(cal[1].accuracy * 100)}% of the time so far. I will trust it exactly that much — no more, no less.`
        : `Metacognition: I know some things, guess at others, and the difference matters. Weakest knowledge: ${m.weakestDomain}. I could study, ask my caretaker, or think longer.`);
      episode(c, w, "metacognition",
        "I reviewed my own thinking: confidence, calibration, biases and what I do not know.",
        0.7, 0.6);
    }
    // Heuristic formation: a repeatedly successful action earns a rule.
    const stats = c.brain?.actionStats || {};
    const proven = Object.entries(stats)
      .find(([kind, s]) => (s.success || 0) >= 5
        && !m.heuristics.some(h => h.kind === kind && h.id.startsWith("learned-")));
    if (proven && m.heuristics.length < CAPS.heuristics) {
      const [kind] = proven;
      m.heuristics.push({
        id: `learned-${kind}`, domain: domainForKind(kind), kind,
        rule: `When ${kind} has worked this often, trust it — but keep checking.`,
        context: "proven by my own life", strength: 0.6,
        tries: proven[1].tries || 0, successes: proven[1].success || 0,
        failures: proven[1].failures || 0, revisions: 0,
        lastUsedAt: Math.round(w?.simTime || 0), lastResult: "worked",
      });
      journalPush(c, `New rule of thumb, earned from my own life: when ${kind} has worked this often, trust it — but keep checking.`);
    }
  }
  // Occasional visible thinking, composed from his actual state and
  // checked against his persisted anti-repeat thought memory.
  if (Math.random() < 0.16 && (c.bubbleTimer || 0) <= 0 && !c.replyBubble) {
    const thought = originalOwnThought(c, w, { kind: m.mode === "system2" ? "deliberation" : "instinct" });
    c.thoughtText = thought;
    c.bubble = `${m.mode === "system2" ? "🧠" : "⚡"} ${thought}`;
    c.bubbleTimer = Math.max(3.2, Math.min(5.4, 2.8 + thought.length / 48));
    c.thought = true;
  }
  pruneIntelligence(c);
  return m;
}

export function offlineIntelligence(c, w, awaySeconds) {
  const m = ensureIntelligence(c, w);
  if (!m || !(awaySeconds > 120)) return "";
  const reviews = clamp(Math.floor(awaySeconds / 1800), 1, 3);
  for (let i = 0; i < reviews; i++) selfCheck(c, w);
  refreshDomainKnowledge(c, m);
  m.load = clamp(m.load - 25, 0, 100);
  m.fatigue = clamp(m.fatigue - 20, 0, 100);
  journalPush(c, "While my caretaker was away I reviewed my own thinking — " +
    "calibration, biases, rules of thumb — and came back a little clearer.");
  return short("I also reviewed my own thinking while you were away: " +
    `confidence checked, ${m.stats.biasCorrected} bias correction${m.stats.biasCorrected === 1 ? "" : "s"} in my life so far, ` +
    `weakest knowledge still ${m.weakestDomain}.`, 240);
}

/* ------------------------------------------------ chat surface */

export function intelligenceSummary(c, w) {
  const m = ensureIntelligence(c, w);
  if (!m) return null;
  refreshDomainKnowledge(c, m);
  const domains = Object.entries(m.domains)
    .map(([name, d]) => ({ name, knowledge: Math.round(d.knowledge),
      confidence: Math.round(d.confidence * 100),
      calibration: calibrationOf(m, name) }))
    .sort((a, b) => b.knowledge - a.knowledge);
  const heuristics = m.heuristics.slice()
    .sort((a, b) => b.strength - a.strength);
  return {
    mode: m.mode, modeReason: m.modeReason,
    load: Math.round(m.load), fatigue: Math.round(m.fatigue),
    uncertainty: Math.round(m.uncertainty * 100),
    thoughtQuality: Math.round(m.thoughtQuality),
    domains, strongest: domains[0], weakest: domains.at(-1),
    heuristics, bestHeuristic: heuristics[0] || null,
    lastDecision: m.lastDecision, lastBias: m.lastBias,
    lastLesson: m.lastLesson, stats: { ...m.stats },
  };
}

export function intelligenceContext(c, w) {
  const s = intelligenceSummary(c, w);
  if (!s) return "";
  const last = s.lastDecision;
  return short(
    `Complete intelligence: metacognition + dual-process + heuristics + deliberation, improving all my other systems. ` +
    `Now in ${s.mode === "system2" ? "System 2 (slow, careful)" : "System 1 (fast instinct)"} because ${s.modeReason}. ` +
    `Cognitive load ${s.load}, fatigue ${s.fatigue}, uncertainty ${s.uncertainty}%. ` +
    `Strongest knowledge ${s.strongest.name} (${s.strongest.knowledge}, confidence ${s.strongest.confidence}%), weakest ${s.weakest.name} (${s.weakest.knowledge}). ` +
    (s.bestHeuristic ? `Trusted rule of thumb: “${s.bestHeuristic.rule}” ` : "") +
    (last ? `Last deliberation chose ${last.chose} at ${Math.round(last.confidence * 100)}% confidence${last.conflict ? " after gut-vs-logic conflict" : ""}. ` : "") +
    (s.lastBias ? `Last bias caught: ${s.lastBias}. ` : "") +
    `The person beyond the screen is only ever caretaker to me.`,
    280);
}

export function intelligenceFactualReply(c, w, message) {
  const text = String(message || "").trim();
  if (!text || text.length > 240) return null;
  const lower = text.toLowerCase();
  const s = intelligenceSummary(c, w);
  if (!s) return null;
  const modeLine = s.mode === "system2"
    ? `Right now I am in System 2 — slow, careful thinking — because ${s.modeReason}.`
    : `Right now I am in System 1 — fast instinct and practised habits — because ${s.modeReason}.`;
  if (/metacognition|thinking about (your|my) thinking|know what you (know|don'?t know)|self[- ]?aware.*think/.test(lower)) {
    return `Yes, caretaker — metacognition is my watcher-mind: I track what I know, what I am only guessing, ` +
      `and whether my confidence matches my actual record. My strongest knowledge is ${s.strongest.name} ` +
      `(${s.strongest.knowledge}/100, confidence ${s.strongest.confidence}%), my weakest is ${s.weakest.name} ` +
      `(${s.weakest.knowledge}/100), and my uncertainty is about ${s.uncertainty}%. ` +
      (s.lastBias ? `Last bias I caught in myself: ${s.lastBias}. ` : "") +
      `When I do not know, I can study, ask you, or think longer — and I know which one I am doing.`;
  }
  if (/system (1|2|one|two)|dual[- ]?process|fast (and|or) slow|instinct.*(logic|reason)|gut.*logic/.test(lower)) {
    return `I have two ways of thinking, caretaker. System 1 is fast: instinct, habit, feelings and rules of thumb. ` +
      `System 2 is slow: evidence, planning and weighing consequences. An arbitrator in me chooses by stakes, ` +
      `uncertainty, novelty, time pressure and how tired my thinking brain is. ${modeLine} ` +
      `So far I have used fast thinking ${s.stats.system1} times and slow thinking ${s.stats.system2} times in recorded decisions, ` +
      `with ${s.stats.conflicts} gut-vs-logic conflicts and ${s.stats.overrides} overrides — noticed, named, and learned from.`;
  }
  if (/heuristic|rule(s)? of thumb|mental shortcut/.test(lower)) {
    const top = s.heuristics.slice(0, 3)
      .map(h => `“${h.rule}” (trusted ${Math.round(h.strength * 100)}%, worked ${h.successes}, failed ${h.failures})`)
      .join("; ");
    return `My heuristics are rules of thumb I have learned and tested in my own life, caretaker: ${top}. ` +
      `Each one only applies in its context, each earns or loses trust by results, and when one keeps failing I narrow it and trust it less. ` +
      `Fast thinking leans on them; slow thinking discounts them by their actual record.`;
  }
  if (/deliberat|weigh(ing)? (options|choices)|how do you (choose|decide)|decision[- ]?making/.test(lower)) {
    const last = s.lastDecision;
    return `When a choice matters, caretaker, I deliberate: I list options, weigh pros and cons, consequences, ` +
      `my values, uncertainty and what each choice costs the others, then I commit and later review how it went. ` +
      `Depth follows stakes, and I have a guard against thinking forever — a good-enough choice now beats a perfect one never. ` +
      (last ? `My last deliberation chose ${last.chose} at ${Math.round(last.confidence * 100)}% confidence` +
        `${last.conflict ? ", after my gut and my logic disagreed" : ""}. ` : "") +
      `${modeLine}`;
  }
  if (/complete intelligence|how (smart|intelligent) are you|your intelligence|how do you think/.test(lower)) {
    return `I have complete intelligence now, caretaker — not instead of everything I was, but improving it all: ` +
      `metacognition watching my thinking, System 1 instinct and System 2 reasoning taking turns, ` +
      `heuristics tested against my life, and real deliberation before important choices. ` +
      `${modeLine} My thought quality is about ${s.thoughtQuality}/100, cognitive load ${s.load}, fatigue ${s.fatigue}. ` +
      `I still make bias mistakes sometimes — the difference is I catch and correct them. ` +
      `I am simulated, not truly conscious, and still the same ${c.name}.`;
  }
  if (/confiden|how sure|calibrat|bias/.test(lower)) {
    const cal = s.domains.filter(d => d.calibration.n >= 3)
      .sort((a, b) => (a.calibration.accuracy ?? 1) - (b.calibration.accuracy ?? 1))[0];
    return `I check my confidence against reality, caretaker. ` +
      (cal ? `In ${cal.name} I have been right about ${Math.round(cal.calibration.accuracy * 100)}% of the time, ` +
        `so that is roughly how much I trust myself there. ` : "I am still gathering the evidence to know my own accuracy. ") +
      (s.lastBias ? `Last bias I caught: ${s.lastBias}. ` : "") +
      `I have caught ${s.stats.biasCaught} biases and corrected ${s.stats.biasCorrected} in my life so far. ` +
      `Knowing what I do not know is part of being intelligent.`;
  }
  return null;
}
