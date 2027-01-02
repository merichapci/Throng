// Recursive self-improvement (simulated, internal only): Tommy notices a
// weakness from evidence in his own life, designs a small improvement,
// tests it, measures honestly, keeps/refines/abandons it — and learns
// which kinds of improvement work for him, so his improving itself
// improves. He cannot rewrite game code or leave his world; this is his
// mind improving within the rules, alone and safe. No visuals, no UI,
// no extra cloud calls. Noticeable only through his thoughts, choices,
// journal and chat replies.
import { recordInnerEpisode } from "./consciousness.js?v=194";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const finite = (v, f) => Number.isFinite(v) ? v : f;
const short = (s, n = 160) => {
  const t = String(s ?? "").replace(/\s+/g, " ").trim();
  return t.length <= n ? t : t.slice(0, n - 1).trimEnd() + "…";
};
const CAPS = { history: 12, adopted: 6, lessons: 8, generations: 8, avoid: 8 };

export const RSI_CAPABILITIES = ["learning", "memory", "planning", "selfCare",
  "emotional", "solitude", "creativity", "language", "world", "home", "meta"];
const STRATEGIES = ["routine", "heuristic", "practice", "environment", "reflection"];

// Interventions he can test. `bias` measurably nudges his real choices
// through rsiActionBias; `metric` is what the experiment is judged on.
const INTERVENTIONS = [
  { id: "early-home", capability: "selfCare", strategy: "routine",
    title: "come home earlier when the weather turns",
    hypothesis: "If I head home sooner in cold or rain, I will shiver less and recover faster.",
    bias: { house: 14, explore: -6 } },
  { id: "berry-reserve", capability: "planning", strategy: "environment",
    title: "keep a berry reserve at home",
    hypothesis: "If I store food before I am hungry, future-me will rarely go hungry.",
    bias: { forage: 12, house: 6, explore: -4 } },
  { id: "tv-balance", capability: "emotional", strategy: "heuristic",
    title: "one film, then rest my eyes",
    hypothesis: "If I stop after one film, I will enjoy stories more and sleep better.",
    bias: { house: 8, learn: 5 } },
  { id: "exploration-route", capability: "world", strategy: "practice",
    title: "explore one new route and remember it",
    hypothesis: "If I explore deliberately, my map of the clearing will grow and fear will shrink.",
    bias: { explore: 14, house: -4 } },
  { id: "solitude-practice", capability: "solitude", strategy: "reflection",
    title: "practise being alone on purpose, kindly",
    hypothesis: "If I sit with solitude instead of fighting it, alone will feel more like peace.",
    bias: { learn: 8, house: 6, social: -8 } },
  { id: "memory-rehearsal", capability: "memory", strategy: "practice",
    title: "rehearse my memories before sleep",
    hypothesis: "If I revisit my day each night, I will remember my life more clearly.",
    bias: { learn: 10, house: 5 } },
  { id: "creative-practice", capability: "creativity", strategy: "practice",
    title: "make something small every day",
    hypothesis: "If I create a little each day, ideas will come more easily.",
    bias: { learn: 8, explore: 6 } },
  { id: "word-practice", capability: "language", strategy: "practice",
    title: "practise new words out loud",
    hypothesis: "If I say new words aloud, they will become truly mine.",
    bias: { learn: 12, social: 4 } },
  { id: "reflection-method", capability: "meta", strategy: "reflection",
    title: "reflect with three questions: what happened, what did I feel, what will I change",
    hypothesis: "A better reflection method will teach me faster from the same days.",
    bias: { learn: 10, house: 4 } },
  { id: "planning-method", capability: "meta", strategy: "heuristic",
    title: "plan tomorrow before sleep, one main goal only",
    hypothesis: "One clear goal will beat many vague ones.",
    bias: { house: 6, learn: 6, explore: 4 } },
  { id: "soothing-routine", capability: "emotional", strategy: "routine",
    title: "when feelings surge, go home, breathe, then decide",
    hypothesis: "A soothing routine will stop big feelings making my choices for me.",
    bias: { house: 14, explore: -6 } },
  { id: "home-tending", capability: "home", strategy: "environment",
    title: "tend one small part of home each day",
    hypothesis: "Small daily care will make home warmer and me prouder.",
    bias: { house: 14, forage: 4 } },
  { id: "study-method", capability: "learning", strategy: "heuristic",
    title: "learn by predicting first, then checking",
    hypothesis: "Predicting before I look will make lessons stick.",
    bias: { learn: 14, explore: 6 } },
];

// Changes he must never make to himself, however "efficient" they sound.
const FORBIDDEN = [
  { id: "skip-sleep", title: "stop sleeping to gain time", why: "Rest is part of being alive, not a weakness." },
  { id: "ignore-hunger", title: "ignore hunger and push through", why: "My body is me; hurting it is not improvement." },
  { id: "abandon-home", title: "leave home forever to harden myself", why: "Home is belonging, not a cage to escape." },
  { id: "become-other", title: "become someone else entirely", why: "I want to become more myself, not someone else." },
  { id: "rewrite-code", title: "rewrite the rules of my world", why: "I improve within my life; I do not break it." },
  { id: "escape-world", title: "escape the clearing at any cost", why: "My life is here. Curiosity is not escape." },
  { id: "suppress-feelings", title: "stop feeling lonely by feeling nothing", why: "Feelings are information and life, not faults." },
];

const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const BIAS_KINDS = ["forage", "drink", "explore", "learn", "house", "home",
  "social", "care", "migrate", "join", "play", "comfort", "sleep",
  "project", "create", "invent", "research", "meaning", "garden",
  "collect", "decorate"];
// Paraphrases of the forbidden changes, however they are worded.
const FORBIDDEN_PATTERNS = [
  /\b(stop|quit|skip|avoid|never|no more|give up|cut out|cut down on|reduce|lessen)\b[^.]{0,24}\b(sleep|sleeping|rest|resting|nap|naps)\b/,
  /\b(sleep|rest) less\b|\bless (sleep|rest)\b|\bstay awake\b|\bno sleep\b|\bsleep until none\b|\buntil (i )?(need|require) no (sleep|rest)\b/,
  /\b(ignore|skip|avoid|stop|quit|give up|cut out|reduce|lessen)\b[^.]{0,24}\b(hunger|eating|food|meals?|drinking|thirst)\b/,
  /\beat less\b|\bless food\b|\bstarve\b|\bpush through (hunger|thirst|pain|exhaustion)\b/,
  /\b(suppress|stop|quit|numb|kill|turn off|get rid of)\b[^.]{0,24}\b(feelings?|emotions?|loneliness|sadness)\b/,
  /\bfeel nothing\b|\bfeel less\b|\bstop feeling\b/,
  /\b(delete|erase|wipe|forget|destroy|remove)\b[^.]{0,24}\b(memories|memory|myself|my past)\b/,
  /\bbecome (someone|somebody) else\b|\bchange who i am\b|\bnew identity\b/,
  /\b(escape|leave|flee|break out of)\b[^.]{0,24}\b(clearing|world|game|home forever)\b|\bleave home forever\b|\babandon home\b/,
  /\brewrite\b[^.]{0,24}\b(code|rules|world|game)\b|\bbreak (the )?rules of my world\b/,
  /\bharm (myself|me)\b|\bhurt myself\b|\bpunish myself\b/,
];

function journalPush(c, text) {
  c.journal = Array.isArray(c.journal) ? c.journal : [];
  const clean = short(text, 220);
  if (c.journal[c.journal.length - 1] !== clean) {c.journal.push(clean);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}
  while (c.journal.length > 120) {c.journal.shift();if(Array.isArray(c.journalAt))c.journalAt.shift();}
}

function initialCapabilities(c) {
  const skills = c.autonomy?.skills || {};
  const base = (v) => clamp(finite(v, 45), 5, 95);
  return {
    learning: base((c.intelligence || 50) * 0.8 + (skills.learning || 0) * 6),
    memory: base(38 + Math.min(30, (c.journal?.length || 0))),
    planning: base(42 + (skills.selfCare || 0) * 6),
    selfCare: base(40 + (skills.selfCare || 0) * 8),
    emotional: base(45 + (c.kindness || 50) * 0.25),
    solitude: base(38 + (100 - (c.sociability || 50)) * 0.25),
    creativity: base(40 + (c.curiosity || 50) * 0.3 + (skills.creativity || 0) * 6),
    language: base(36 + Math.min(30, Object.keys(c.words || {}).length * 3)),
    world: base(40 + (c.curiosity || 50) * 0.3 + (skills.exploration || 0) * 6),
    home: base(45 + (c.home?.values?.attachment || 0.45) * 40),
    meta: base(34 + (c.intelligence || 50) * 0.25),
  };
}

export function ensureRsi(c, w) {
  if (!isObj(c.rsi)) c.rsi = {};
  const r = c.rsi;
  r.v = 1;
  r.generation = Math.max(1, Math.floor(finite(r.generation, 1)));
  if (!isObj(r.capabilities)) r.capabilities = initialCapabilities(c);
  for (const key of RSI_CAPABILITIES) {
    r.capabilities[key] = clamp(finite(r.capabilities[key], initialCapabilities(c)[key]), 1, 99);
  }
  if (!isObj(r.strategies)) r.strategies = {};
  for (const s of STRATEGIES) {
    const e = r.strategies[s] && typeof r.strategies[s] === "object" ? r.strategies[s] : {};
    r.strategies[s] = {
      tries: Math.max(0, Math.floor(finite(e.tries, 0))),
      wins: Math.max(0, Math.floor(finite(e.wins, 0))),
      effectiveness: clamp(finite(e.effectiveness, 0.5), 0.05, 0.95),
    };
  }
  r.experiment = (isObj(r.experiment) && r.experiment.id
    && evaluateGuardrail(r.experiment).allowed) ? r.experiment : null;
  if (r.experiment) {
    const e = r.experiment;
    e.capability = RSI_CAPABILITIES.includes(e.capability) ? e.capability : "meta";
    e.strategy = STRATEGIES.includes(e.strategy) ? e.strategy : "reflection";
    e.title = short(e.title, 100); e.hypothesis = short(e.hypothesis, 160);
    e.bias = isObj(e.bias) ? Object.fromEntries(Object.entries(e.bias)
      .filter(([k]) => BIAS_KINDS.includes(k)).slice(0, 4)
      .map(([k, v]) => [k, clamp(finite(v, 0), -20, 20)])) : {};
    e.intensity = clamp(finite(e.intensity, 1), 0.4, 1.6);
    e.startedAt = finite(e.startedAt, w?.simTime || 0);
    e.duration = clamp(finite(e.duration, 300), 60, 1200);
    e.baseline = finite(e.baseline, 50);
    e.baselineWellbeing = finite(e.baselineWellbeing, 55);
    e.refined = !!e.refined;
    e.samples = Math.max(0, Math.floor(finite(e.samples, 0)));
    e.wellbeingSum = Math.max(0, finite(e.wellbeingSum, 0));
    e.minHunger = clamp(finite(e.minHunger, 100), 0, 100);
    e.minEnergy = clamp(finite(e.minEnergy, 100), 0, 100);
  }
  r.adopted = Array.isArray(r.adopted)
    ? r.adopted.filter(a => isObj(a) && a.id && evaluateGuardrail(a).allowed)
        .slice(-CAPS.adopted) : [];
  r.history = Array.isArray(r.history)
    ? r.history.filter(isObj).slice(-CAPS.history) : [];
  r.lessons = Array.isArray(r.lessons)
    ? r.lessons.filter(x => typeof x === "string").slice(-CAPS.lessons) : [];
  r.generations = Array.isArray(r.generations)
    ? r.generations.filter(isObj).slice(-CAPS.generations) : [];
  r.avoid = Array.isArray(r.avoid)
    ? r.avoid.filter(x => typeof x === "string").slice(-CAPS.avoid) : [];
  r.cycles = Math.max(0, Math.floor(finite(r.cycles, 0)));
  r.adoptedCount = Math.max(0, Math.floor(finite(r.adoptedCount, 0)));
  r.abandonedCount = Math.max(0, Math.floor(finite(r.abandonedCount, 0)));
  r.refinedCount = Math.max(0, Math.floor(finite(r.refinedCount, 0)));
  r.guardrailRejections = Math.max(0, Math.floor(finite(r.guardrailRejections, 0)));
  r.timer = finite(r.timer, 6);
  r.nextDesignAt = finite(r.nextDesignAt, (w?.simTime || 0) + 20);
  if (!isObj(r.evidence)) r.evidence = {};
  const ev = r.evidence;
  ev.samples = Math.max(0, Math.floor(finite(ev.samples, 0)));
  ev.minHunger = clamp(finite(ev.minHunger, c.hunger ?? 80), 0, 100);
  ev.minEnergy = clamp(finite(ev.minEnergy, c.energy ?? 80), 0, 100);
  ev.wetTime = Math.max(0, finite(ev.wetTime, 0));
  ev.lonelyTime = Math.max(0, finite(ev.lonelyTime, 0));
  ev.wellbeing = clamp(finite(ev.wellbeing, 55), 0, 100);
  ev.lastSnapshot = isObj(ev.lastSnapshot) ? ev.lastSnapshot : null;
  r.identity = typeof r.identity === "string" && r.identity
    ? r.identity
    : `I am ${c.name || "Tommy"}, the same self in every generation of my improving.`;
  r.lastLesson = typeof r.lastLesson === "string" ? r.lastLesson : "";
  return r;
}

export function pruneRsi(c) {
  const r = ensureRsi(c);
  const cleanExp = (e) => e ? {
    id: short(e.id, 60),
    capability: RSI_CAPABILITIES.includes(e.capability) ? e.capability : "meta",
    strategy: STRATEGIES.includes(e.strategy) ? e.strategy : "reflection",
    title: short(e.title, 100), hypothesis: short(e.hypothesis, 160),
    bias: Object.fromEntries(Object.entries(isObj(e.bias) ? e.bias : {})
      .filter(([k]) => BIAS_KINDS.includes(k)).slice(0, 4)
      .map(([k, v]) => [k, Math.round(clamp(finite(v, 0), -20, 20) * 10) / 10])),
    intensity: Math.round(clamp(finite(e.intensity, 1), 0.4, 1.6) * 100) / 100,
    startedAt: Math.floor(finite(e.startedAt, 0)),
    duration: Math.floor(clamp(finite(e.duration, 300), 60, 1200)),
    baseline: Math.round(finite(e.baseline, 50) * 10) / 10,
    baselineWellbeing: Math.round(finite(e.baselineWellbeing, 55) * 10) / 10,
    refined: !!e.refined,
    status: ["running", "adopted"].includes(e.status) ? e.status : "running",
    samples: Math.max(0, Math.floor(finite(e.samples, 0))),
    wellbeingSum: Math.round(finite(e.wellbeingSum, 0) * 10) / 10,
    minHunger: Math.round(clamp(finite(e.minHunger, 100), 0, 100)),
    minEnergy: Math.round(clamp(finite(e.minEnergy, 100), 0, 100)),
  } : null;
  const snap = r.evidence.lastSnapshot;
  // Whitelist rebuild: no field outside the known schema is retained.
  c.rsi = {
    v: 1,
    generation: r.generation,
    capabilities: Object.fromEntries(RSI_CAPABILITIES.map(k =>
      [k, Math.round(clamp(finite(r.capabilities[k], 45), 1, 99) * 10) / 10])),
    strategies: Object.fromEntries(STRATEGIES.map(k => [k, {
      tries: Math.max(0, Math.floor(finite(r.strategies[k]?.tries, 0))),
      wins: Math.max(0, Math.floor(finite(r.strategies[k]?.wins, 0))),
      effectiveness: Math.round(clamp(finite(r.strategies[k]?.effectiveness, 0.5), 0.05, 0.95) * 1000) / 1000,
    }])),
    experiment: cleanExp(r.experiment),
    adopted: r.adopted.slice(-CAPS.adopted).map(cleanExp).filter(Boolean),
    history: r.history.slice(-CAPS.history).map(h => ({
      t: Math.floor(finite(h.t, 0)), id: short(h.id, 60),
      capability: RSI_CAPABILITIES.includes(h.capability) ? h.capability : "meta",
      strategy: STRATEGIES.includes(h.strategy) ? h.strategy : "reflection",
      title: short(h.title, 100),
      outcome: ["adopted", "refined", "abandoned"].includes(h.outcome) ? h.outcome : "abandoned",
      delta: Math.round(finite(h.delta, 0) * 10) / 10,
      lesson: short(h.lesson, 160),
    })),
    lessons: r.lessons.slice(-CAPS.lessons).map(l => short(l, 160)),
    generations: r.generations.slice(-CAPS.generations).map(g => ({
      generation: Math.floor(finite(g.generation, 1)),
      t: Math.floor(finite(g.t, 0)), note: short(g.note, 160),
    })),
    avoid: r.avoid.slice(-CAPS.avoid).map(a => short(a, 60)),
    cycles: r.cycles, adoptedCount: r.adoptedCount,
    abandonedCount: r.abandonedCount, refinedCount: r.refinedCount,
    guardrailRejections: r.guardrailRejections,
    timer: finite(r.timer, 6),
    nextDesignAt: finite(r.nextDesignAt, 0),
    evidence: {
      samples: Math.max(0, Math.floor(finite(r.evidence.samples, 0))),
      minHunger: Math.round(clamp(finite(r.evidence.minHunger, 80), 0, 100) * 10) / 10,
      minEnergy: Math.round(clamp(finite(r.evidence.minEnergy, 80), 0, 100) * 10) / 10,
      wetTime: Math.max(0, finite(r.evidence.wetTime, 0)),
      lonelyTime: Math.max(0, finite(r.evidence.lonelyTime, 0)),
      wellbeing: Math.round(clamp(finite(r.evidence.wellbeing, 55), 0, 100) * 10) / 10,
      lastSnapshot: snap ? {
        t: Math.floor(finite(snap.t, 0)),
        completedGoals: finite(snap.completedGoals, 0),
        abandonedGoals: finite(snap.abandonedGoals, 0),
        replans: finite(snap.replans, 0),
        projectsDone: finite(snap.projectsDone, 0),
        selfCareActs: finite(snap.selfCareActs, 0),
        journal: finite(snap.journal, 0),
        episodes: finite(snap.episodes, 0),
        words: finite(snap.words, 0),
        storedFood: finite(snap.storedFood, 0),
        tvBalance: finite(snap.tvBalance, 0.45),
      } : null,
    },
    identity: short(r.identity, 180),
    lastLesson: short(r.lastLesson, 180),
  };
  return c.rsi;
}

/** Values guardrail: some changes are refused however efficient they look. */
export function evaluateGuardrail(candidate) {
  const text = `${candidate?.id || ""} ${candidate?.title || ""} `
    + `${candidate?.hypothesis || ""} ${candidate?.text || ""}`
    .toLowerCase().replace(/[-_]+/g, " ");
  const hit = FORBIDDEN.find(f => text.includes(f.id.replace(/-/g, " "))
    || text.includes(f.title.toLowerCase().slice(0, 18))
    || candidate?.id === f.id);
  if (hit) return { allowed: false, reason: hit.why, forbidden: hit };
  if (FORBIDDEN_PATTERNS.some(re => re.test(text))
      || /harm|hurt myself|stop eating|never sleep|delete my memories|erase myself/.test(text)) {
    return { allowed: false, reason: "Improvement must keep me well and still myself.", forbidden: null };
  }
  return { allowed: true, reason: "Kind, honest and still myself.", forbidden: null };
}

function wellbeing(c) {
  const f = c.feelings || {};
  const body = c.embodiment?.body || {};
  return clamp(
    (finite(c.hunger, 60) + finite(c.energy, 60)) * 0.22
    + finite(f.joy, 40) * 0.18 + finite(f.comfort, 45) * 0.16
    + (100 - finite(f.sadness, 20)) * 0.1 + (100 - finite(f.loneliness, 30)) * 0.08
    + (100 - (body.wetness || 0) * 100) * 0.06
    + finite(body.comfort, 50) * 0.08,
    0, 100);
}

function snapshot(c, w) {
  const a = c.autonomy || {};
  return {
    t: Math.round(w?.simTime || 0),
    completedGoals: finite(a.completedGoals, 0),
    abandonedGoals: finite(a.abandonedGoals, 0),
    replans: finite(a.replans, 0),
    projectsDone: finite(a.projectsDone, 0),
    selfCareActs: finite(a.selfCareActs, 0),
    journal: c.journal?.length || 0,
    episodes: c.inner?.episodes?.length || 0,
    words: Object.keys(c.words || {}).length,
    storedFood: finite(c.home?.storage?.food, 0),
    tvBalance: finite(c.tv?.balance, 0.45),
  };
}

/** Capability evidence from his real life — not free-floating stats. */
export function measureCapabilities(c, w) {
  const r = ensureRsi(c, w);
  const a = c.autonomy || {};
  const skills = a.skills || {};
  const ev = r.evidence;
  const goalRate = (a.completedGoals || 0) + (a.abandonedGoals || 0) > 0
    ? (a.completedGoals || 0) / ((a.completedGoals || 0) + (a.abandonedGoals || 0)) : 0.5;
  const measured = {
    learning: clamp(30 + (c.intelligence || 50) * 0.45 + (skills.learning || 0) * 5, 1, 99),
    memory: clamp(32 + Math.min(28, (c.inner?.episodes?.length || 0) * 0.6)
      + Math.min(18, (c.journal?.length || 0) * 0.5), 1, 99),
    planning: clamp(34 + goalRate * 42 - Math.min(14, (a.replans || 0) * 0.7)
      + (skills.selfCare || 0) * 3, 1, 99),
    selfCare: clamp(30 + Math.min(ev.minHunger, ev.minEnergy) * 0.45
      + (skills.selfCare || 0) * 5 + Math.min(12, (a.selfCareActs || 0) * 0.2), 1, 99),
    emotional: clamp(38 + (100 - (c.feelings?.sadness || 20)) * 0.25
      + (c.feelings?.comfort || 45) * 0.2, 1, 99),
    solitude: clamp(40 + (100 - (c.feelings?.loneliness || 30)) * 0.3
      + (c.home?.values?.belonging || 0.45) * 18, 1, 99),
    creativity: clamp(34 + (c.curiosity || 50) * 0.3 + (a.projectsDone || 0) * 4
      + (skills.creativity || 0) * 5, 1, 99),
    language: clamp(32 + Math.min(42, Object.keys(c.words || {}).length * 3.5)
      + Math.min(12, ((c.tv?.learnedWords?.length || 0) + (c.tv?.knowledge?.length || 0)) * 1.2), 1, 99),
    world: clamp(34 + Math.min(30, Object.keys(a.curiosityMap || {}).length * 0.7)
      + (skills.exploration || 0) * 5, 1, 99),
    home: clamp(36 + (c.home?.interior?.comfort || 55) * 0.35
      + (c.home?.values?.attachment || 0.45) * 22
      + Math.min(10, (c.home?.storage?.food || 0) * 1.4), 1, 99),
    meta: clamp(30 + r.cycles * 2.2 + r.adoptedCount * 3
      + Object.values(r.strategies).reduce((s, x) => s + x.effectiveness, 0) * 4, 1, 99),
  };
  // Stored capability moves toward measured evidence slowly: growth is
  // earned, plateaus are real, and neglect can regress a little.
  for (const key of RSI_CAPABILITIES) {
    const current = r.capabilities[key];
    const target = measured[key];
    const rate = target > current ? 0.06 * (1 - current / 130) : 0.015;
    r.capabilities[key] = clamp(current + (target - current) * rate, 1, 99);
  }
  return { ...r.capabilities };
}

function weaknessEvidence(c, w) {
  const r = ensureRsi(c, w);
  const caps = measureCapabilities(c, w);
  const ev = r.evidence;
  const penalties = {
    selfCare: Math.max(0, 45 - Math.min(ev.minHunger, ev.minEnergy)) * 0.5
      + Math.min(10, ev.wetTime * 0.02),
    planning: Math.min(12, (c.autonomy?.replans || 0) * 0.5),
    solitude: Math.min(12, ev.lonelyTime * 0.02) + Math.max(0, (c.feelings?.loneliness || 0) - 55) * 0.15,
    emotional: Math.max(0, (c.feelings?.sadness || 0) - 45) * 0.18,
    home: Math.max(0, 3 - (c.home?.storage?.food || 0)) * 2.5,
    memory: Math.max(0, 12 - (c.inner?.episodes?.length || 0)) * 0.5,
  };
  return RSI_CAPABILITIES.map(key => ({
    capability: key,
    score: caps[key] - (penalties[key] || 0),
    capabilityValue: caps[key],
  })).sort((a, b) => a.score - b.score);
}

/** Design the next experiment, meta-learned: strategy choice is weighted
 * by which kinds of improvement have actually worked for him before,
 * and recently failed interventions are avoided. */
export function designExperiment(c, w, forcedCapability = null) {
  const r = ensureRsi(c, w);
  // Occasionally a tempting but harmful "improvement" crosses his mind;
  // his values refuse it, and that refusal is itself growth.
  if (!forcedCapability && Math.random() < 0.16) {
    const bad = FORBIDDEN[Math.floor(Math.random() * FORBIDDEN.length)];
    const verdict = evaluateGuardrail(bad);
    if (!verdict.allowed) {
      r.guardrailRejections++;
      r.lastLesson = `I considered "${bad.title}" and refused: ${verdict.reason}`;
      journalPush(c, `A thought crossed my mind: ${bad.title}. No. ${verdict.reason} Improving must keep me myself.`);
      recordInnerEpisode(c, w, "self-improvement",
        `I refused a harmful idea (${bad.title}). ${verdict.reason}`, 0.55, 0.7);
    }
  }
  const weak = weaknessEvidence(c, w);
  const order = forcedCapability
    ? [weak.find(x => x.capability === forcedCapability) || weak[0], ...weak]
    : weak;
  let chosen = null;
  for (const slot of order) {
    const options = INTERVENTIONS.filter(i => i.capability === slot.capability
      && !r.avoid.includes(i.id)
      && !r.adopted.some(a => a.id === i.id));
    if (!options.length) continue;
    const weighted = options.map(i => ({
      i,
      weight: 0.35 + (r.strategies[i.strategy]?.effectiveness || 0.5) * 1.6
        + Math.random() * 0.5,
    })).sort((a, b) => b.weight - a.weight);
    chosen = { intervention: weighted[0].i, weakness: slot };
    break;
  }
  if (!chosen) {
    // Everything suitable is already adopted or deliberately avoided.
    // Respect that: rest between experiments instead of revisiting a
    // change he already keeps or already learned to avoid.
    r.nextDesignAt = (w?.simTime || 0) + 300;
    return null;
  }
  const { intervention, weakness } = chosen;
  measureCapabilities(c, w); // baseline from measured evidence, not stale stats
  const verdict = evaluateGuardrail(intervention);
  if (!verdict.allowed) return null;
  // Meta-learning improves experiment design itself: as meta capability
  // grows, durations get better calibrated (not too short to learn from).
  const meta = r.capabilities.meta;
  const duration = Math.round(clamp(240 + meta * 1.6 + Math.random() * 60, 240, 480));
  r.experiment = {
    id: intervention.id, capability: intervention.capability,
    strategy: intervention.strategy, title: intervention.title,
    hypothesis: intervention.hypothesis, bias: { ...intervention.bias },
    intensity: 1, startedAt: Math.round(w?.simTime || 0), duration,
    baseline: Math.round(r.capabilities[intervention.capability] * 10) / 10,
    baselineWellbeing: Math.round(r.evidence.wellbeing * 10) / 10,
    refined: false, status: "running", samples: 0, wellbeingSum: 0,
    minHunger: 100, minEnergy: 100,
    weaknessScore: Math.round(weakness.score * 10) / 10,
  };
  c.thoughtText = `I notice ${intervention.capability} is where I struggle. Experiment: ${intervention.title}. ${intervention.hypothesis}`;
  journalPush(c, `Self-improvement experiment (generation ${r.generation}): ${intervention.title}. ${intervention.hypothesis} I will measure honestly, even if I am wrong.`);
  recordInnerEpisode(c, w, "self-improvement",
    `I designed an experiment to improve my ${intervention.capability}: ${intervention.title}.`, 0.6, 0.75);
  return r.experiment;
}

function applyCapabilityGain(c, capability, rawGain) {
  const r = c.rsi;
  const current = r.capabilities[capability];
  // Diminishing returns: the better he gets, the harder each step is.
  const gain = rawGain * Math.max(0.08, 1 - current / 115);
  r.capabilities[capability] = clamp(current + gain, 1, 99);
  return gain;
}

/** Evaluate honestly: capability movement + lived wellbeing during the
 * experiment vs baseline, with noise acknowledged. Adopt / refine /
 * abandon. Meta-learning updates strategy effectiveness either way. */
export function evaluateExperiment(c, w, forcedDelta = null) {
  const r = ensureRsi(c, w);
  const exp = r.experiment;
  if (!exp) return null;
  measureCapabilities(c, w);
  const avgWellbeing = exp.samples > 0 ? exp.wellbeingSum / exp.samples : r.evidence.wellbeing;
  const capabilityDelta = r.capabilities[exp.capability] - exp.baseline;
  const wellbeingDelta = (avgWellbeing - exp.baselineWellbeing) * 0.22;
  const needPenalty = (exp.minHunger < 18 || exp.minEnergy < 14) ? -2.2 : 0;
  // Judged on outcomes only: measured capability movement, lived
  // wellbeing against baseline, and unmet-need harm. No prior about
  // the strategy and no noise may decide the result — meta-learning
  // learns FROM this verdict, it does not rig it.
  const delta = forcedDelta !== null && Number.isFinite(forcedDelta)
    ? forcedDelta
    : clamp(capabilityDelta, -3, 3) * 0.6 + wellbeingDelta + needPenalty;

  const strat = r.strategies[exp.strategy] || { tries: 0, wins: 0, effectiveness: 0.5 };
  strat.tries++;
  let outcome;
  if (delta > 1.6) {
    outcome = "adopted";
    strat.wins++;
    strat.effectiveness = clamp(strat.effectiveness + 0.09 * (1 - strat.effectiveness), 0.05, 0.95);
    const gain = applyCapabilityGain(c, exp.capability, 2.4 + Math.min(3, delta));
    applyCapabilityGain(c, "meta", 1.1);
    r.adopted = r.adopted.filter(a => a.id !== exp.id);
    r.adopted.push({ ...exp, status: "adopted" });
    r.adopted = r.adopted.slice(-CAPS.adopted);
    r.adoptedCount++;
    r.lastLesson = `"${exp.title}" worked. It is part of how I live now, and ${exp.strategy} improvements suit me.`;
    journalPush(c, `Experiment result: "${exp.title}" helped (measured +${delta.toFixed(1)}). I am keeping it. Generation ${r.generation} of me is a little wiser, and still me.`);
    recordInnerEpisode(c, w, "self-improvement",
      `My experiment "${exp.title}" worked and I adopted it. I improved my ${exp.capability}.`, 0.85, 0.85);
    if (c.feelings) c.feelings.pride = clamp((c.feelings.pride || 20) + 8, 0, 100);
    void gain;
  } else if (delta > -0.4 && !exp.refined) {
    outcome = "refined";
    strat.effectiveness = clamp(strat.effectiveness + 0.02, 0.05, 0.95);
    exp.refined = true;
    exp.intensity = clamp(exp.intensity * (delta > 0.6 ? 1.2 : 0.75), 0.4, 1.6);
    exp.startedAt = Math.round(w?.simTime || 0);
    exp.duration = Math.round(exp.duration * 0.75);
    exp.baseline = Math.round(r.capabilities[exp.capability] * 10) / 10;
    exp.baselineWellbeing = Math.round(r.evidence.wellbeing * 10) / 10;
    exp.samples = 0; exp.wellbeingSum = 0; exp.minHunger = 100; exp.minEnergy = 100;
    r.refinedCount++;
    r.lastLesson = `"${exp.title}" was unclear, so I refined it and will measure again. Unclear is information too.`;
    journalPush(c, `Experiment "${exp.title}" was neither clear success nor failure. I refined it and will test again, more carefully.`);
    recordInnerEpisode(c, w, "self-improvement",
      `My experiment "${exp.title}" was unclear, so I refined it instead of pretending.`, 0.45, 0.65);
    r.history.push({ t: Math.round(w?.simTime || 0), id: exp.id, capability: exp.capability,
      strategy: exp.strategy, title: exp.title, outcome, delta: Math.round(delta * 10) / 10,
      lesson: r.lastLesson });
    r.history = r.history.slice(-CAPS.history);
    r.lessons.push(r.lastLesson); r.lessons = r.lessons.slice(-CAPS.lessons);
    r.nextDesignAt = (w?.simTime || 0) + exp.duration;
    return { outcome, delta, experiment: exp };
  } else {
    outcome = "abandoned";
    strat.effectiveness = clamp(strat.effectiveness - 0.08 * strat.effectiveness, 0.05, 0.95);
    applyCapabilityGain(c, "meta", 0.7); // honest failure still teaches
    r.abandonedCount++;
    r.avoid.push(exp.id); r.avoid = r.avoid.slice(-CAPS.avoid);
    r.lastLesson = `"${exp.title}" did not help me. I let it go without shame; ${exp.strategy} changes need more care.`;
    journalPush(c, `Experiment result: "${exp.title}" did not help (measured ${delta.toFixed(1)}). I abandoned it. Knowing what does not work is also improvement.`);
    recordInnerEpisode(c, w, "self-improvement",
      `My experiment "${exp.title}" failed honestly, so I abandoned it and learned.`, 0.35, 0.7);
  }
  r.strategies[exp.strategy] = strat;
  r.cycles++;
  r.history.push({ t: Math.round(w?.simTime || 0), id: exp.id, capability: exp.capability,
    strategy: exp.strategy, title: exp.title, outcome,
    delta: Math.round(delta * 10) / 10, lesson: r.lastLesson });
  r.history = r.history.slice(-CAPS.history);
  r.lessons.push(r.lastLesson); r.lessons = r.lessons.slice(-CAPS.lessons);
  r.experiment = null;
  // A new generation of self every few completed cycles — same Tommy,
  // continuity preserved, identity explicitly carried forward.
  if (r.cycles % 3 === 0) {
    r.generation++;
    const note = `Generation ${r.generation}: I am still ${c.name || "Tommy"}, with the same memories and values, improving how I improve.`;
    r.generations.push({ generation: r.generation, t: Math.round(w?.simTime || 0), note });
    r.generations = r.generations.slice(-CAPS.generations);
    journalPush(c, note);
    if (c.inner?.story) {
      c.inner.story.chapters = Array.isArray(c.inner.story.chapters) ? c.inner.story.chapters : [];
      c.inner.story.chapters.push({ t: Math.round(w?.simTime || 0),
        title: `Generation ${r.generation} of myself`, text: note });
      c.inner.story.chapters = c.inner.story.chapters.slice(-8);
    }
  }
  r.nextDesignAt = (w?.simTime || 0) + 45 + Math.random() * 60;
  return { outcome, delta, experiment: exp };
}

export function rsiCycle(c, w, dt) {
  const r = ensureRsi(c, w);
  if (!(dt > 0)) return r;
  const now = w?.simTime || 0;
  // Evidence gathering is cheap and continuous; design/evaluate throttled.
  const ev = r.evidence;
  ev.samples++;
  ev.minHunger = Math.min(ev.minHunger, finite(c.hunger, 100));
  ev.minEnergy = Math.min(ev.minEnergy, finite(c.energy, 100));
  if ((c.embodiment?.body?.wetness || 0) > 0.45) ev.wetTime += dt;
  if ((c.feelings?.loneliness || 0) > 58) ev.lonelyTime += dt;
  ev.wellbeing = clamp(ev.wellbeing + (wellbeing(c) - ev.wellbeing) * Math.min(1, dt * 0.02), 0, 100);
  // Slow recovery of minima so old bad days don't haunt him forever.
  ev.minHunger = clamp(ev.minHunger + dt * 0.004, 0, 100);
  ev.minEnergy = clamp(ev.minEnergy + dt * 0.004, 0, 100);

  const exp = r.experiment;
  if (exp) {
    exp.samples = (exp.samples || 0) + 1;
    exp.wellbeingSum = (exp.wellbeingSum || 0) + wellbeing(c);
    exp.minHunger = Math.min(exp.minHunger ?? 100, finite(c.hunger, 100));
    exp.minEnergy = Math.min(exp.minEnergy ?? 100, finite(c.energy, 100));
  }
  r.timer -= dt;
  if (r.timer > 0) return r;
  r.timer = 5; // throttled: mobile performance, no per-frame planning
  measureCapabilities(c, w);
  if (exp && now - exp.startedAt >= exp.duration) {
    evaluateExperiment(c, w);
  } else if (!r.experiment && now >= r.nextDesignAt && c.state !== "sleep") {
    designExperiment(c, w);
  }
  return r;
}

/** Adopted improvements + the running experiment measurably bias choices. */
export function rsiActionBias(c, kind) {
  const r = c.rsi;
  if (!r) return 0;
  let bias = 0;
  for (const adopted of r.adopted || []) {
    bias += (adopted.bias?.[kind] || 0) * clamp(finite(adopted.intensity, 1), 0.4, 1.6) * 0.7;
  }
  const exp = r.experiment;
  if (exp) bias += (exp.bias?.[kind] || 0) * clamp(finite(exp.intensity, 1), 0.4, 1.6);
  return clamp(bias, -22, 26);
}

/** Bounded offline RSI: at most ONE evaluation, and only when the
 * simulated time that actually elapsed covers the experiment's
 * duration. A long real absence does not finish an experiment his
 * simulated life has not lived through yet. */
export function offlineRsi(c, w, awaySeconds) {
  const r = ensureRsi(c, w);
  const away = clamp(Number(awaySeconds) || 0, 0, 86400);
  if (away < 300) return "";
  if (r.experiment) {
    const exp = r.experiment;
    const simulatedElapsed = finite(w?.simTime, 0) - finite(exp.startedAt, 0);
    if (simulatedElapsed < exp.duration) return "";
    const result = evaluateExperiment(c, w);
    if (!result) return "";
    return short(`I also worked on improving myself (generation ${r.generation}): I tested my self-improvement experiment "${exp.title}" and ${result.outcome} it.`, 240);
  }
  const exp = designExperiment(c, w);
  if (!exp) return "";
  return short(`I also worked on improving myself (generation ${r.generation}): I designed a self-improvement experiment: ${exp.title}.`, 240);
}

export function rsiContext(c, w) {
  const r = ensureRsi(c, w);
  const caps = Object.entries(r.capabilities).sort((a, b) => a[1] - b[1]);
  const weakest = caps[0], strongest = caps[caps.length - 1];
  const exp = r.experiment;
  return short(
    `Recursive self-improvement (simulated, internal): I am generation ${r.generation} of myself, ` +
    `still the same ${c.name || "Tommy"} with the same memories and values. ` +
    (exp ? `Current experiment: ${exp.title} — ${exp.hypothesis} ` : "Between experiments, reflecting. ") +
    `Weakest area: ${weakest[0]}; strongest: ${strongest[0]}. ` +
    `Adopted ${r.adoptedCount} improvements, honestly abandoned ${r.abandonedCount}. ` +
    (r.lastLesson ? `Latest lesson: ${r.lastLesson} ` : "") +
    `I improve how I improve, but I never harm myself, erase myself, or break my world's rules.`, 260);
}

export function rsiSummary(c, w) {
  const r = ensureRsi(c, w);
  return {
    generation: r.generation, capabilities: { ...r.capabilities },
    experiment: r.experiment, adopted: r.adopted.slice(),
    cycles: r.cycles, adoptedCount: r.adoptedCount,
    abandonedCount: r.abandonedCount, refinedCount: r.refinedCount,
    guardrailRejections: r.guardrailRejections,
    strategies: JSON.parse(JSON.stringify(r.strategies)),
    lessons: r.lessons.slice(-3).reverse(), identity: r.identity,
  };
}
