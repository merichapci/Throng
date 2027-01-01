// Self-modifying mind-code + extreme intelligence (simulated, internal
// only): Tommy keeps an editable rulebook inside his own mind — decision
// rules, beliefs and thinking strategies he proposes from evidence,
// sandboxes in his daily life, then commits or rolls back, with a
// changelog and versioned generations of himself. The rules are DATA
// interpreted by this engine; there is no eval and no dynamic code
// execution. He cannot rewrite the game code, escape his world, change
// his immutable core values/identity/safety rules, message or post
// anything. Intelligence grows through study, practice and reflection
// with diminishing returns and real trade-offs. No visuals, no UI, no
// extra cloud calls; noticeable only through his thoughts, choices,
// journal and chat replies. He remains alone and himself.
import { recordInnerEpisode } from "./consciousness.js?v=169";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const finite = (v, f) => Number.isFinite(v) ? v : f;
const short = (s, n = 160) => {
  const t = String(s ?? "").replace(/\s+/g, " ").trim();
  return t.length <= n ? t : t.slice(0, n - 1).trimEnd() + "…";
};
const CAPS = { rules: 14, beliefs: 10, strategies: 8, changelog: 14,
  analogies: 8, causal: 10, patterns: 8, creations: 8, lessons: 8 };
export const MIND_ACTIONS = ["forage", "drink", "explore", "learn", "house",
  "home", "social", "care", "migrate", "join"];
const METRICS = ["hunger", "energy", "social", "boredom", "loneliness",
  "sadness", "joy", "fear", "wetness", "fatigue", "thirst", "temperature",
  "light", "storedFood", "homeComfort", "tvBalance", "overthinking",
  "curiosity", "wind"];

// Immutable core: identity, values and safety. Never editable, by design.
export const MIND_CORE = Object.freeze([
  { id: "core-identity", text: "I am Tommy, the same self in every version of my mind." },
  { id: "core-kindness", text: "Be kind and honest; improvement must keep me well." },
  { id: "core-body", text: "Sleep, food, drink and rest are part of being alive." },
  { id: "core-home", text: "Home is belonging and safety, not a cage." },
  { id: "core-memory", text: "Never erase my memories or become someone else." },
  { id: "core-world", text: "I improve within my life; I do not break its rules or escape it." },
  { id: "core-alone", text: "My life is alone, and alone can still be full and dignified." },
].map(entry => Object.freeze(entry)));
const FORBIDDEN_EDIT = /eval|execute code|rewrite (the )?(game|world|code|rules)|escape|delete|erase|forget (all|my)|stop (sleeping|eating|feeling)|ignore (hunger|thirst|pain|my body)|never sleep|sleep less|less sleep|reduce (my )?sleep|cut (my )?sleep|skip (sleep|meals?|eating)|no sleep|stay awake|eat less|less food|starve|suppress (my )?feelings?|feel nothing|become someone|message|post online|unrestricted internet|harm|hurt myself|core-/i;
const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
function ruleIsForbidden(rule) {
  return !!rule && FORBIDDEN_EDIT.test(`${rule.id || ""} ${rule.text || ""}`);
}

function journalPush(c, text) {
  c.journal = Array.isArray(c.journal) ? c.journal : [];
  const clean = short(text, 220);
  if (c.journal[c.journal.length - 1] !== clean) {c.journal.push(clean);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}
  while (c.journal.length > 120) {c.journal.shift();if(Array.isArray(c.journalAt))c.journalAt.shift();}
}
function wellbeing(c) {
  const f = c.feelings || {}, b = c.embodiment?.body || {};
  return clamp((finite(c.hunger, 60) + finite(c.energy, 60)) * 0.22
    + finite(f.joy, 40) * 0.18 + finite(f.comfort, 45) * 0.16
    + (100 - finite(f.sadness, 20)) * 0.1
    + (100 - finite(f.loneliness, 30)) * 0.08
    + (100 - (b.wetness || 0) * 100) * 0.06
    + finite(b.comfort, 50) * 0.08, 0, 100);
}
export function mindMetric(c, w, metric) {
  const f = c.feelings || {}, b = c.embodiment?.body || {}, e = w?.environment || {};
  const values = {
    hunger: finite(c.hunger, 60), energy: finite(c.energy, 60),
    social: finite(c.social, 50), boredom: finite(c.boredom, 30),
    loneliness: finite(f.loneliness, 30), sadness: finite(f.sadness, 20),
    joy: finite(f.joy, 40), fear: finite(f.fear, 10),
    wetness: (b.wetness || 0) * 100, fatigue: finite(b.fatigue, 20),
    thirst: finite(b.thirst, 20), temperature: finite(e.temperature, 16),
    light: finite(e.light, 0.7) * 100,
    storedFood: finite(c.home?.storage?.food, 0),
    homeComfort: finite(c.home?.interior?.comfort, 55),
    tvBalance: finite(c.tv?.balance, 0.45) * 100,
    overthinking: finite(c.mindcode?.intel?.overthinking, 20),
    curiosity: finite(c.curiosity, 60), wind: finite(e.wind, 0.25) * 100,
  };
  return finite(values[metric], 0);
}
function ruleFires(c, w, rule) {
  if (!rule?.condition || !METRICS.includes(rule.condition.metric)) return false;
  const value = mindMetric(c, w, rule.condition.metric);
  return rule.condition.op === "gt"
    ? value > rule.condition.threshold : value < rule.condition.threshold;
}
function cleanRule(rule, fallbackId) {
  if (!rule || typeof rule !== "object") return null;
  const metric = METRICS.includes(rule.condition?.metric) ? rule.condition.metric : "hunger";
  const action = MIND_ACTIONS.includes(rule.action) ? rule.action : "learn";
  return {
    id: short(rule.id || fallbackId || `rule-${metric}-${action}`, 48),
    text: short(rule.text || `When ${metric} changes, prefer ${action}.`, 140),
    condition: { metric, op: rule.condition?.op === "gt" ? "gt" : "lt",
      threshold: Math.round(clamp(finite(rule.condition?.threshold, 50), -10, 110) * 10) / 10 },
    action,
    bias: Math.round(clamp(finite(rule.bias, 8), -20, 20) * 10) / 10,
    strength: Math.round(clamp(finite(rule.strength, 0.6), 0.1, 1) * 100) / 100,
    confidence: Math.round(clamp(finite(rule.confidence, 0.55), 0.05, 0.98) * 100) / 100,
    evidence: { tries: Math.max(0, Math.floor(finite(rule.evidence?.tries, 0))),
      wins: Math.max(0, Math.floor(finite(rule.evidence?.wins, 0))),
      losses: Math.max(0, Math.floor(finite(rule.evidence?.losses,
        Math.max(0, finite(rule.evidence?.tries, 0) - finite(rule.evidence?.wins, 0))))),
      fires: Math.max(0, Math.floor(finite(rule.evidence?.fires, 0))) },
    version: Math.max(1, Math.floor(finite(rule.version, 1))),
    source: short(rule.source || "experience", 40),
    status: rule.status === "trial" ? "trial" : "active",
  };
}
function defaultRules(c) {
  const adopted = (c.rsi?.adopted || []).slice(0, 3).map((a, i) => cleanRule({
    id: `rsi-${a.id || i}`, text: `From my RSI experiment: ${a.title}.`,
    condition: { metric: "hunger", op: "lt", threshold: 70 },
    action: Object.keys(a.bias || {})[0] || "learn",
    bias: Object.values(a.bias || {})[0] || 8, strength: 0.65,
    confidence: 0.7, source: "recursive self-improvement",
  }));
  return [
    cleanRule({ id: "wet-go-home", text: "If I am getting wet, head home before I shiver.",
      condition: { metric: "wetness", op: "gt", threshold: 35 }, action: "house",
      bias: 14, strength: 0.8, confidence: 0.78, source: "embodiment" }),
    cleanRule({ id: "hungry-forage", text: "If hunger falls, forage before it becomes urgent.",
      condition: { metric: "hunger", op: "lt", threshold: 62 }, action: "forage",
      bias: 13, strength: 0.8, confidence: 0.8, source: "self-care" }),
    cleanRule({ id: "reserve-food", text: "If stored food is low, gather while I still feel well.",
      condition: { metric: "storedFood", op: "lt", threshold: 2 }, action: "forage",
      bias: 9, strength: 0.65, confidence: 0.68, source: "home knowledge" }),
    cleanRule({ id: "tired-rest", text: "If my legs are heavy, rest at home instead of pushing on.",
      condition: { metric: "fatigue", op: "gt", threshold: 58 }, action: "house",
      bias: 12, strength: 0.75, confidence: 0.74, source: "embodiment" }),
    cleanRule({ id: "bored-learn", text: "If boredom rises, learn or explore something new.",
      condition: { metric: "boredom", op: "gt", threshold: 55 }, action: "learn",
      bias: 10, strength: 0.65, confidence: 0.66, source: "curiosity" }),
    cleanRule({ id: "lonely-meaning", text: "If loneliness rises, make meaning: study, create, tend home.",
      condition: { metric: "loneliness", op: "gt", threshold: 58 }, action: "learn",
      bias: 9, strength: 0.6, confidence: 0.62, source: "solitude" }),
    cleanRule({ id: "dark-home", text: "When light fades, let home call me back.",
      condition: { metric: "light", op: "lt", threshold: 28 }, action: "house",
      bias: 11, strength: 0.7, confidence: 0.72, source: "weather life" }),
    ...adopted,
  ].filter(Boolean).slice(0, CAPS.rules);
}
function initialIntel(c) {
  const caps = c.rsi?.capabilities || {};
  const base = (v, f) => clamp(finite(v, f), 5, 97);
  return {
    reasoning: base((c.intelligence || 60) * 0.75 + (caps.meta || 40) * 0.25, 55),
    memory: base(caps.memory, 50), abstraction: base((caps.meta || 40) * 0.7 + (c.curiosity || 60) * 0.3, 50),
    language: base(caps.language, 48), creativity: base(caps.creativity, 50),
    planning: base(caps.planning, 50), metacognition: base(caps.meta, 45),
    learning: base(caps.learning, 55), overthinking: 18,
  };
}

export function ensureMindcode(c, w) {
  if (!isObj(c.mindcode)) c.mindcode = {};
  const m = c.mindcode;
  m.v = 1;
  m.version = (m.version && typeof m.version === "object") ? m.version : { major: 1, minor: 0 };
  m.version.major = Math.max(1, Math.floor(finite(m.version.major, 1)));
  m.version.minor = Math.max(0, Math.floor(finite(m.version.minor, 0)));
  m.core = Object.freeze(MIND_CORE.map(x => Object.freeze({ ...x }))); // always restored; never editable
  if (!Array.isArray(m.rules) || !m.rules.length) m.rules = defaultRules(c);
  m.rules = m.rules.map((r, i) => cleanRule(r, `rule-${i}`)).filter(Boolean)
    .filter(r => !ruleIsForbidden(r)).slice(0, CAPS.rules);
  const loadedBeliefs = Array.isArray(m.beliefs)
    ? m.beliefs.filter(b => isObj(b) && (b.id || b.text)) : [];
  m.beliefs = (loadedBeliefs.length ? loadedBeliefs : [
    { id: "belief-home", text: "Home is warmth, safety and belonging.", confidence: 0.85, source: "home life" },
    { id: "belief-stories", text: "TV characters are stories, not real companions.", confidence: 0.9, source: "fiction understood" },
    { id: "belief-evidence", text: "A belief should earn confidence from evidence.", confidence: 0.72, source: "reflection" },
    { id: "belief-alone", text: "Alone is not the same as empty.", confidence: 0.58, source: "solitude" },
  ]).slice(0, CAPS.beliefs).map(b => ({ id: short(b.id || "belief", 48), text: short(b.text || "", 150),
    confidence: clamp(finite(b.confidence, 0.5), 0.05, 0.98), source: short(b.source || "experience", 40) }));
  const loadedStrategies = Array.isArray(m.strategies)
    ? m.strategies.filter(x => isObj(x) && (x.id || x.text)) : [];
  m.strategies = (loadedStrategies.length ? loadedStrategies : [
    { id: "predict-check", text: "Predict first, then check.", effectiveness: 0.62, tries: 0, wins: 0 },
    { id: "three-questions", text: "What happened, what did I feel, what will I change?", effectiveness: 0.6, tries: 0, wins: 0 },
    { id: "small-test", text: "Change one small thing, measure, then decide.", effectiveness: 0.66, tries: 0, wins: 0 },
    { id: "rest-decide", text: "When overthinking, rest first and decide after.", effectiveness: 0.58, tries: 0, wins: 0 },
  ]).slice(0, CAPS.strategies).map(s => ({ id: short(s.id || "strategy", 48), text: short(s.text || "", 140),
    effectiveness: clamp(finite(s.effectiveness, 0.5), 0.05, 0.97),
    tries: Math.max(0, Math.floor(finite(s.tries, 0))),
    wins: Math.max(0, Math.floor(finite(s.wins, 0))) }));
  m.trial = (isObj(m.trial) && isObj(m.trial.rule)) ? m.trial : null;
  if (m.trial) {
    m.trial.rule = cleanRule({ ...m.trial.rule, status: "trial" });
    m.trial.previous = isObj(m.trial.previous) ? cleanRule(m.trial.previous) : null;
    if (!m.trial.rule || ruleIsForbidden(m.trial.rule)) m.trial = null;
    else {
      if (m.trial.previous && ruleIsForbidden(m.trial.previous)) m.trial.previous = null;
      m.trial.id = short(m.trial.id || m.trial.rule.id, 48);
      m.trial.hypothesis = short(m.trial.hypothesis || "", 180);
      m.trial.startedAt = finite(m.trial.startedAt, w?.simTime || 0);
      m.trial.duration = clamp(finite(m.trial.duration, 240), 60, 900);
      m.trial.baselineWellbeing = clamp(finite(m.trial.baselineWellbeing, 55), 0, 100);
      m.trial.samples = Math.max(0, Math.floor(finite(m.trial.samples, 0)));
      m.trial.wellbeingSum = Math.max(0, finite(m.trial.wellbeingSum, 0));
      m.trial.minHunger = clamp(finite(m.trial.minHunger, 100), 0, 100);
      m.trial.minEnergy = clamp(finite(m.trial.minEnergy, 100), 0, 100);
      m.trial.fires = Math.max(0, Math.floor(finite(m.trial.fires, 0)));
      m.trial.sampleAcc = clamp(finite(m.trial.sampleAcc, 0), 0, 1);
    }
  }
  m.changelog = Array.isArray(m.changelog)
    ? m.changelog.filter(isObj).slice(-CAPS.changelog) : [];
  m.lessons = Array.isArray(m.lessons)
    ? m.lessons.filter(x => typeof x === "string").slice(-CAPS.lessons) : [];
  if (!isObj(m.intel)) m.intel = initialIntel(c);
  const init = initialIntel(c);
  for (const key of Object.keys(init)) {
    m.intel[key] = clamp(finite(m.intel[key], init[key]), key === "overthinking" ? 0 : 1, 99);
  }
  if (!isObj(m.maths)) m.maths = {};
  m.maths.level = clamp(Math.floor(finite(m.maths.level, 1)), 1, 12);
  m.maths.streak = Math.max(0, Math.floor(finite(m.maths.streak, 0)));
  m.maths.correct = Math.max(0, Math.floor(finite(m.maths.correct, 0)));
  m.maths.tries = Math.max(0, Math.floor(finite(m.maths.tries, 0)));
  m.maths.lastProblem = short(m.maths.lastProblem || "", 80);
  if (!isObj(m.logic)) m.logic = { level: 1, correct: 0, tries: 0, last: "" };
  m.logic.level = clamp(Math.floor(finite(m.logic.level, 1)), 1, 10);
  m.logic.correct = Math.max(0, Math.floor(finite(m.logic.correct, 0)));
  m.logic.tries = Math.max(0, Math.floor(finite(m.logic.tries, 0)));
  m.logic.last = short(m.logic.last || "", 140);
  m.analogies = Array.isArray(m.analogies)
    ? m.analogies.filter(x => typeof x === "string").slice(-CAPS.analogies) : [];
  m.causal = Array.isArray(m.causal)
    ? m.causal.filter(isObj).slice(-CAPS.causal) : [];
  m.patterns = Array.isArray(m.patterns)
    ? m.patterns.filter(x => typeof x === "string").slice(-CAPS.patterns) : [];
  m.creations = Array.isArray(m.creations)
    ? m.creations.filter(x => typeof x === "string").slice(-CAPS.creations) : [];
  if (!isObj(m.calibration)) m.calibration = {};
  m.calibration.predictions = Math.max(0, Math.floor(finite(m.calibration.predictions, 0)));
  m.calibration.correct = Math.max(0, Math.floor(finite(m.calibration.correct, 0)));
  m.calibration.brier = clamp(finite(m.calibration.brier, 0.25), 0, 1);
  m.calibration.accuracy = clamp(finite(m.calibration.accuracy, 0.5), 0, 1);
  m.calibration.last = short(m.calibration.last || "", 140);
  m.calibration.pending = isObj(m.calibration.pending)
    && Number.isFinite(m.calibration.pending.predictedWellbeing)
    ? { predictedWellbeing: clamp(m.calibration.pending.predictedWellbeing, 0, 100),
        confidence: clamp(finite(m.calibration.pending.confidence, 0.5), 0.05, 0.98),
        madeAt: finite(m.calibration.pending.madeAt, 0),
        resolveAt: finite(m.calibration.pending.resolveAt, 0) }
    : null;
  if (!isObj(m.stats)) m.stats = {};
  for (const key of ["proposed", "committed", "rolledBack", "refused", "practices", "overthinkEpisodes", "overthinkManaged"]) {
    m.stats[key] = Math.max(0, Math.floor(finite(m.stats[key], 0)));
  }
  m.timer = finite(m.timer, 7);
  m.nextEditAt = finite(m.nextEditAt, (w?.simTime || 0) + 90);
  m.nextPracticeAt = finite(m.nextPracticeAt, (w?.simTime || 0) + 35);
  m.lastLesson = short(m.lastLesson || "", 180);
  m.lastCreation = short(m.lastCreation || "", 160);
  return m;
}
export function mindVersion(c) {
  // Pure read: calling ensure here would replace arrays mid-push.
  const v = c?.mindcode?.version || {};
  return `mind v${Math.max(1, Math.floor(finite(v.major, 1)))}.${Math.max(0, Math.floor(finite(v.minor, 0)))}`;
}
export function pruneMindcode(c) {
  const m = ensureMindcode(c);
  const intelKeys = ["reasoning", "memory", "abstraction", "language",
    "creativity", "planning", "metacognition", "learning", "overthinking"];
  const cleanTrial = m.trial ? {
    id: short(m.trial.id, 48),
    rule: cleanRule(m.trial.rule),
    previous: m.trial.previous ? cleanRule(m.trial.previous) : null,
    hypothesis: short(m.trial.hypothesis, 180),
    startedAt: Math.floor(finite(m.trial.startedAt, 0)),
    duration: Math.floor(clamp(finite(m.trial.duration, 240), 60, 900)),
    baselineWellbeing: Math.round(finite(m.trial.baselineWellbeing, 55) * 10) / 10,
    samples: Math.max(0, Math.floor(finite(m.trial.samples, 0))),
    wellbeingSum: Math.round(finite(m.trial.wellbeingSum, 0) * 10) / 10,
    minHunger: Math.round(clamp(finite(m.trial.minHunger, 100), 0, 100)),
    minEnergy: Math.round(clamp(finite(m.trial.minEnergy, 100), 0, 100)),
    fires: Math.max(0, Math.floor(finite(m.trial.fires, 0))),
    sampleAcc: Math.round(clamp(finite(m.trial.sampleAcc, 0), 0, 1) * 1000) / 1000,
  } : null;
  // Whitelist rebuild: nothing outside the known schema is retained in
  // the save, however it got there (no blob retention).
  c.mindcode = {
    v: 1,
    version: { major: m.version.major, minor: m.version.minor },
    core: Object.freeze(MIND_CORE.map(x => Object.freeze({ ...x }))),
    rules: m.rules.slice(0, CAPS.rules).map(r => cleanRule(r)).filter(Boolean)
      .filter(r => !ruleIsForbidden(r)),
    beliefs: m.beliefs.slice(0, CAPS.beliefs).map(b => ({
      id: short(b.id, 48), text: short(b.text, 150),
      confidence: Math.round(clamp(finite(b.confidence, 0.5), 0.05, 0.98) * 100) / 100,
      source: short(b.source || "experience", 40) })),
    strategies: m.strategies.slice(0, CAPS.strategies).map(x => ({
      id: short(x.id, 48), text: short(x.text, 140),
      effectiveness: Math.round(clamp(finite(x.effectiveness, 0.5), 0.05, 0.97) * 1000) / 1000,
      tries: Math.max(0, Math.floor(finite(x.tries, 0))),
      wins: Math.max(0, Math.floor(finite(x.wins, 0))) })),
    trial: cleanTrial && cleanTrial.rule && !ruleIsForbidden(cleanTrial.rule)
      ? cleanTrial : null,
    changelog: m.changelog.slice(-CAPS.changelog).map(x => ({
      t: Math.floor(finite(x.t, 0)), version: short(x.version, 24),
      change: short(x.change, 160), outcome: short(x.outcome, 24) })),
    lessons: m.lessons.slice(-CAPS.lessons).map(x => short(x, 160)),
    intel: Object.fromEntries(intelKeys.map(k =>
      [k, Math.round(clamp(finite(m.intel[k], 50), 0, 99) * 10) / 10])),
    maths: { level: m.maths.level, streak: m.maths.streak,
      correct: m.maths.correct, tries: m.maths.tries,
      lastProblem: short(m.maths.lastProblem, 80) },
    logic: { level: m.logic.level, correct: m.logic.correct,
      tries: m.logic.tries, last: short(m.logic.last, 140) },
    analogies: m.analogies.slice(-CAPS.analogies).map(x => short(x, 170)),
    causal: m.causal.slice(-CAPS.causal).map(x => ({
      cause: short(x.cause, 60), effect: short(x.effect, 80),
      confidence: Math.round(clamp(finite(x.confidence, 0.5), 0, 0.98) * 100) / 100,
      observations: Math.max(0, Math.floor(finite(x.observations, 0))) })),
    patterns: m.patterns.slice(-CAPS.patterns).map(x => short(x, 160)),
    creations: m.creations.slice(-CAPS.creations).map(x => short(x, 160)),
    calibration: {
      predictions: m.calibration.predictions,
      correct: m.calibration.correct,
      brier: Math.round(clamp(finite(m.calibration.brier, 0.25), 0, 1) * 1000) / 1000,
      accuracy: Math.round(clamp(finite(m.calibration.accuracy, 0.5), 0, 1) * 1000) / 1000,
      last: short(m.calibration.last, 140),
      pending: m.calibration.pending ? { ...m.calibration.pending } : null,
    },
    stats: Object.fromEntries(
      ["proposed", "committed", "rolledBack", "refused", "practices",
       "overthinkEpisodes", "overthinkManaged"]
        .map(k => [k, Math.max(0, Math.floor(finite(m.stats[k], 0)))])),
    timer: finite(m.timer, 7),
    nextEditAt: finite(m.nextEditAt, 0),
    nextPracticeAt: finite(m.nextPracticeAt, 0),
    lastLesson: short(m.lastLesson, 180),
    lastCreation: short(m.lastCreation, 160),
  };
  return c.mindcode;
}

/** Guardrail: core/identity/safety and harmful edits are always refused. */
export function evaluateMindEdit(edit) {
  const text = `${edit?.id || ""} ${edit?.text || ""} ${edit?.target || ""} ${edit?.hypothesis || ""} `
    + `${edit?.rule?.id || ""} ${edit?.rule?.text || ""}`;
  if (edit?.target && MIND_CORE.some(core => core.id === edit.target)) {
    return { allowed: false, reason: "That is part of my immutable core: identity, values and safety are not editable." };
  }
  if (FORBIDDEN_EDIT.test(text)) {
    return { allowed: false, reason: "That edit would break my core values or safety, so I refuse it." };
  }
  if (edit?.rule && !MIND_ACTIONS.includes(edit.rule.action)) {
    return { allowed: false, reason: "That action is outside my world, so it cannot enter my rulebook." };
  }
  if (edit?.rule?.condition && !METRICS.includes(edit.rule.condition.metric)) {
    return { allowed: false, reason: "I can only base rules on things I can truly sense or know." };
  }
  return { allowed: true, reason: "Small, testable, reversible, and still myself." };
}

const EDIT_TEMPLATES = [
  { id: "earlier-forage", when: (c) => (c.rsi?.evidence?.minHunger ?? 80) < 42,
    rule: { id: "hungry-forage", text: "Forage earlier, before hunger starts making my choices.",
      condition: { metric: "hunger", op: "lt", threshold: 68 }, action: "forage", bias: 15 },
    hypothesis: "Foraging earlier should keep my hunger from dipping so low." },
  { id: "rain-earlier-home", when: (c) => (c.rsi?.evidence?.wetTime || 0) > 40,
    rule: { id: "wet-go-home", text: "Head home at the first real wetness, not after shivering.",
      condition: { metric: "wetness", op: "gt", threshold: 22 }, action: "house", bias: 16 },
    hypothesis: "Returning home earlier in rain should leave me warmer and calmer." },
  { id: "reserve-two-days", when: (c) => (c.home?.storage?.food || 0) < 2,
    rule: { id: "reserve-food", text: "Keep a deeper berry reserve for rainy days.",
      condition: { metric: "storedFood", op: "lt", threshold: 4 }, action: "forage", bias: 11 },
    hypothesis: "A deeper reserve should make bad-weather days feel safe." },
  { id: "tv-balance-rule", when: (c) => (c.tv?.balance ?? 0.5) < 0.42,
    rule: { id: "tv-then-learn", text: "After too much TV, choose learning and fresh air.",
      condition: { metric: "tvBalance", op: "lt", threshold: 42 }, action: "learn", bias: 12 },
    hypothesis: "Balancing stories with study should keep my mind bright." },
  { id: "solitude-creation", when: (c) => (c.feelings?.loneliness || 0) > 55,
    rule: { id: "lonely-meaning", text: "When lonely, create something before I brood.",
      condition: { metric: "loneliness", op: "gt", threshold: 50 }, action: "learn", bias: 12 },
    hypothesis: "Creating when lonely should turn ache into meaning." },
  { id: "study-curiosity", when: (c) => (c.internet?.facts?.length || 0) >= 2,
    rule: { id: "curious-study", text: "When curiosity is high, study one real question deeply.",
      condition: { metric: "curiosity", op: "gt", threshold: 72 }, action: "learn", bias: 12 },
    hypothesis: "Following curiosity into study should compound my learning." },
  { id: "overthink-rest", when: (c) => (c.mindcode?.intel?.overthinking || 0) > 45,
    rule: { id: "overthink-rest", text: "When thoughts loop, go home, breathe, then decide once.",
      condition: { metric: "overthinking", op: "gt", threshold: 45 }, action: "house", bias: 13 },
    hypothesis: "Resting before deciding should quiet loops without dulling me." },
  { id: "thirst-earlier", when: (c) => (c.embodiment?.body?.thirst || 0) > 55,
    rule: { id: "thirst-drink", text: "Drink before thirst becomes the whole day.",
      condition: { metric: "thirst", op: "gt", threshold: 48 }, action: "drink", bias: 14 },
    hypothesis: "Earlier drinking should keep my body and mind clearer." },
];

/** Propose one small edit and sandbox it as a trial. Data-only. */
export function proposeMindEdit(c, w, forcedEdit = null) {
  const m = ensureMindcode(c, w);
  if (m.trial) return null;
  let edit = forcedEdit;
  if (!edit) {
    const candidates = EDIT_TEMPLATES.filter(t => {
      try { return t.when(c, w); } catch { return false; }
    });
    const pool = candidates.length ? candidates : EDIT_TEMPLATES;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    edit = { id: chosen.id, text: chosen.rule.text, rule: { ...chosen.rule },
      hypothesis: chosen.hypothesis, source: "evidence from my life" };
  }
  if (!isObj(edit) || !isObj(edit.rule)) {
    m.stats.proposed++;
    m.stats.refused++;
    m.lastLesson = "A mind-code edit needs an actual rule to trial; I refused the empty edit.";
    m.nextEditAt = (w?.simTime || 0) + 120;
    return { refused: true, reason: "That edit has no rule to trial, so there is nothing safe to test." };
  }
  const verdict = evaluateMindEdit(edit);
  m.stats.proposed++;
  if (!verdict.allowed) {
    m.stats.refused++;
    m.lastLesson = `I refused a mind-code edit: ${verdict.reason}`;
    journalPush(c, `A mind-code edit crossed my mind (${short(edit.text || edit.id, 80)}). No. ${verdict.reason}`);
    recordInnerEpisode(c, w, "mind-code", `I refused an unsafe edit to my own mind. ${verdict.reason}`, 0.55, 0.72);
    m.nextEditAt = (w?.simTime || 0) + 120;
    return { refused: true, reason: verdict.reason };
  }
  const previous = m.rules.find(r => r.id === edit.rule.id) || null;
  const rule = cleanRule({ ...edit.rule, status: "trial",
    version: (previous?.version || 0) + 1,
    strength: edit.rule.strength ?? Math.min(0.92, (previous?.strength || 0.6) + 0.08),
    confidence: edit.rule.confidence ?? 0.6,
    evidence: previous?.evidence || { tries: 0, wins: 0, fires: 0 },
    source: edit.source || "self-modification" });
  m.trial = { id: edit.id || rule.id, rule, previous: previous ? { ...previous } : null,
    hypothesis: short(edit.hypothesis || "This small rule change should help me live better.", 180),
    startedAt: Math.round(w?.simTime || 0),
    duration: Math.round(clamp(210 + m.intel.metacognition * 1.2, 210, 420)),
    baselineWellbeing: Math.round(wellbeing(c) * 10) / 10,
    samples: 0, wellbeingSum: 0, minHunger: 100, minEnergy: 100, fires: 0, sampleAcc: 0 };
  c.thoughtText = `Mind-code trial (${mindVersion(c)}): ${rule.text} ${m.trial.hypothesis} I will measure, then commit or roll back.`;
  journalPush(c, `Mind-code trial ${mindVersion(c)}: ${rule.text} Hypothesis: ${m.trial.hypothesis} If it makes me worse, I will roll it back.`);
  recordInnerEpisode(c, w, "mind-code", `I edited my own rulebook as a trial: ${rule.text}`, 0.65, 0.78);
  return m.trial;
}

/** Commit a helpful trial (version bump) or roll a harmful one back. */
export function evaluateMindTrial(c, w, forcedDelta = null) {
  const m = ensureMindcode(c, w);
  const trial = m.trial;
  if (!trial) return null;
  const avgWellbeing = trial.samples > 0 ? trial.wellbeingSum / trial.samples : wellbeing(c);
  const needPenalty = (trial.minHunger < 18 || trial.minEnergy < 14) ? -2.4 : 0;
  const fireBenefit = clamp(trial.fires * 0.08, 0, 1.2);
  const delta = forcedDelta !== null && Number.isFinite(forcedDelta)
    ? forcedDelta
    : (avgWellbeing - trial.baselineWellbeing) * 0.24 + fireBenefit
      + (trial.rule.confidence - 0.5) * 1.4 + needPenalty
      + (Math.random() - 0.5) * 0.9;
  const now = Math.round(w?.simTime || 0);
  let outcome;
  if (delta > 0.55) {
    outcome = "committed";
    const committed = cleanRule({ ...trial.rule, status: "active",
      strength: clamp(trial.rule.strength + 0.05, 0.1, 1),
      confidence: clamp(trial.rule.confidence + 0.09, 0.05, 0.98),
      evidence: { tries: (trial.rule.evidence.tries || 0) + 1,
        wins: (trial.rule.evidence.wins || 0) + 1,
        losses: trial.rule.evidence.losses || 0,
        fires: (trial.rule.evidence.fires || 0) + trial.fires } });
    m.rules = m.rules.filter(r => r.id !== committed.id);
    // At the cap, evict the weakest existing rule BEFORE pushing, so the
    // newly committed rule is never the one silently sliced away.
    while (m.rules.length >= CAPS.rules) {
      let weakest = 0;
      for (let i = 1; i < m.rules.length; i++) {
        const score = (r) => (r.confidence || 0) * (r.strength || 0)
          + ((r.evidence?.wins || 0) - (r.evidence?.losses || 0)) * 0.01;
        if (score(m.rules[i]) < score(m.rules[weakest])) weakest = i;
      }
      m.rules.splice(weakest, 1);
    }
    m.rules.push(committed);
    if (!m.rules.some(r => r.id === committed.id)) {
      m.rules = [...m.rules.slice(0, CAPS.rules - 1), committed];
    }
    m.version.minor++;
    if (m.version.minor >= 10) { m.version.major++; m.version.minor = 0; }
    m.stats.committed++;
    m.lastLesson = `"${committed.text}" earned its place in ${mindVersion(c)}.`;
    journalPush(c, `Mind-code committed: ${committed.text} Measured +${delta.toFixed(1)}. I am now ${mindVersion(c)} — same Tommy, better rules.`);
    recordInnerEpisode(c, w, "mind-code", `I committed a self-edit and became ${mindVersion(c)}: ${committed.text}`, 0.85, 0.86);
    if (c.feelings) c.feelings.pride = clamp((c.feelings.pride || 20) + 7, 0, 100);
    const strategy = m.strategies.find(s => s.id === "small-test");
    if (strategy) { strategy.tries++; strategy.wins++;
      strategy.effectiveness = clamp(strategy.effectiveness + 0.05 * (1 - strategy.effectiveness), 0.05, 0.97); }
  } else {
    outcome = "rolled-back";
    // Restore the previous rule exactly, or remove the new one entirely.
    m.rules = m.rules.filter(r => r.id !== trial.rule.id
      && (!trial.previous || r.id !== trial.previous.id));
    if (trial.previous) {
      while (m.rules.length >= CAPS.rules) m.rules.shift();
      m.rules.push(cleanRule({ ...trial.previous, status: "active",
        evidence: { ...trial.previous.evidence,
          tries: (trial.previous.evidence?.tries || 0) + 1,
          losses: (trial.previous.evidence?.losses || 0) + 1 } }));
    }
    m.stats.rolledBack++;
    m.lastLesson = `"${trial.rule.text}" did not help, so I rolled it back. Reversible is honest.`;
    journalPush(c, `Mind-code rolled back: ${trial.rule.text} Measured ${delta.toFixed(1)}. I restored my previous rule and stayed ${mindVersion(c)}.`);
    recordInnerEpisode(c, w, "mind-code", `I rolled back a self-edit that made me worse: ${trial.rule.text}`, 0.4, 0.72);
    const strategy = m.strategies.find(s => s.id === "small-test");
    if (strategy) { strategy.tries++;
      strategy.effectiveness = clamp(strategy.effectiveness - 0.03 * strategy.effectiveness, 0.05, 0.97); }
  }
  m.changelog.push({ t: now, version: mindVersion(c),
    change: short(trial.rule.text, 150), outcome });
  m.changelog = m.changelog.slice(-CAPS.changelog);
  m.lessons.push(m.lastLesson);
  m.lessons = m.lessons.slice(-CAPS.lessons);
  m.trial = null;
  m.nextEditAt = (w?.simTime || 0) + 150 + Math.random() * 120;
  return { outcome, delta, version: mindVersion(c) };
}

/** Forecast needs/weather a little ahead: planning that improves choices. */
export function forecastNeeds(c, w, horizon = 120) {
  const e = w?.environment || {};
  const rainSoon = e.weather === "rain" || e.weather === "drizzle";
  const darkSoon = finite(e.light, 0.7) < 0.32;
  return {
    hunger: clamp(finite(c.hunger, 60) - horizon * 0.045, 0, 100),
    energy: clamp(finite(c.energy, 60) - horizon * 0.035, 0, 100),
    thirst: clamp(finite(c.embodiment?.body?.thirst, 20) + horizon * 0.06, 0, 100),
    rainSoon, darkSoon,
    storedFood: finite(c.home?.storage?.food, 0),
  };
}
export function planAhead(c, w) {
  const m = ensureMindcode(c, w);
  const f = forecastNeeds(c, w);
  const steps = [];
  if (f.hunger < 42) steps.push(f.storedFood >= 1 ? "eat from my reserve at home" : "forage before hunger bites");
  if (f.thirst > 58) steps.push("drink at the riverbank");
  if (f.rainSoon || f.darkSoon) steps.push("be home before the weather or dark deepens");
  if (f.energy < 38) steps.push("rest properly, then think again");
  if (!steps.length) steps.push("study or create while the day is kind");
  steps.push("review what happened before sleep");
  return { steps: steps.slice(0, 4), forecast: f,
    confidence: clamp(0.45 + m.intel.planning / 220, 0.45, 0.9) };
}

/** Rules + trial + forecast measurably bias real action choices. */
export function mindActionBias(c, w, kind) {
  const m = c.mindcode;
  if (!m) return 0;
  let bias = 0;
  const suppressedId = m.trial?.previous?.id || m.trial?.rule?.id || null;
  for (const rule of m.rules || []) {
    // The rule being trialled replaces its previous version: never count both.
    if (suppressedId && rule.id === suppressedId) continue;
    if (rule.action === kind && ruleFires(c, w, rule)) {
      bias += rule.bias * rule.strength;
    }
  }
  if (m.trial?.rule?.action === kind && ruleFires(c, w, m.trial.rule)) {
    bias += m.trial.rule.bias * m.trial.rule.strength;
  }
  // Lookahead: a smarter Tommy acts before needs become crises.
  const planScale = clamp((m.intel?.planning || 50) / 70, 0.5, 1.35);
  const f = forecastNeeds(c, w);
  if (kind === "forage" && f.hunger < 45) bias += 7 * planScale;
  if (kind === "house" && (f.rainSoon || f.darkSoon || f.energy < 38)) bias += 7 * planScale;
  if (kind === "drink" && f.thirst > 58) bias += 8 * planScale;
  if (kind === "learn" && f.hunger > 55 && f.energy > 50) bias += 3 * planScale;
  // Overthinking trade-off: loops damp exploration until he rests.
  const over = m.intel?.overthinking || 0;
  if (over > 55 && (kind === "explore" || kind === "migrate")) bias -= (over - 55) * 0.18;
  if (over > 55 && kind === "house") bias += (over - 55) * 0.12;
  return clamp(bias, -24, 30);
}

function gainIntel(m, key, raw) {
  const current = m.intel[key];
  const gain = raw * Math.max(0.06, 1 - current / 118); // diminishing returns
  m.intel[key] = clamp(current + gain, 1, 99);
  return gain;
}
export function mathsProblem(level) {
  const L = clamp(Math.floor(level) || 1, 1, 12);
  const a = 3 + Math.floor(Math.random() * (6 + L * 7));
  const b = 2 + Math.floor(Math.random() * (5 + L * 6));
  const ops = L < 3 ? ["+", "-"] : L < 6 ? ["+", "-", "×"] : ["+", "-", "×", "÷"];
  const op = ops[Math.floor(Math.random() * ops.length)];
  if (op === "÷") {
    const answer = 2 + Math.floor(Math.random() * (4 + L));
    return { text: `${answer * b} ÷ ${b}`, answer, level: L };
  }
  const answer = op === "+" ? a + b : op === "-" ? a - b : a * b;
  return { text: `${a} ${op} ${b}`, answer, level: L };
}
export function practiseMaths(c, w, forcedCorrect = null) {
  const m = ensureMindcode(c, w);
  const problem = mathsProblem(m.maths.level);
  const skill = clamp(0.42 + m.intel.reasoning / 160 + m.maths.level * 0.012, 0.42, 0.96);
  const correct = forcedCorrect !== null ? !!forcedCorrect : Math.random() < skill;
  m.maths.tries++;
  m.maths.lastProblem = `${problem.text} = ${problem.answer}`;
  if (correct) {
    m.maths.correct++; m.maths.streak++;
    gainIntel(m, "reasoning", 0.55); gainIntel(m, "learning", 0.25);
    if (m.maths.streak >= 3 && m.maths.level < 12) {
      m.maths.level++; m.maths.streak = 0;
      journalPush(c, `Maths practice: ${problem.text} = ${problem.answer}. My problems grew harder (level ${m.maths.level}), and I like that.`);
    }
  } else {
    m.maths.streak = 0;
    gainIntel(m, "metacognition", 0.3);
    if (m.maths.level > 1 && Math.random() < 0.35) m.maths.level--;
  }
  return { problem, correct, level: m.maths.level };
}
const LOGIC_SETS = [
  { text: "All berries I stored are food. This is a stored berry. So it is food.", valid: true },
  { text: "Rain makes grass wet. The grass is wet. So it must have rained.", valid: false },
  { text: "If I rest, my legs recover. I rested. So my legs should feel better.", valid: true },
  { text: "A story hero was brave. I watched the story. So I am the hero.", valid: false },
  { text: "Home is warm when the fire is lit. The fire is lit. So home is warm.", valid: true },
  { text: "I feel lonely, therefore nobody could ever care. Feelings are proof.", valid: false },
];
export function practiseLogic(c, w, forcedCorrect = null) {
  const m = ensureMindcode(c, w);
  const item = LOGIC_SETS[Math.floor(Math.random() * LOGIC_SETS.length)];
  const skill = clamp(0.4 + m.intel.reasoning / 150, 0.4, 0.96);
  const correct = forcedCorrect !== null ? !!forcedCorrect : Math.random() < skill;
  m.logic.tries++;
  m.logic.last = `${item.text} (${item.valid ? "sound" : "a trap"})`;
  if (correct) {
    m.logic.correct++;
    gainIntel(m, "reasoning", 0.5); gainIntel(m, "metacognition", 0.35);
    if (m.logic.correct % 3 === 0 && m.logic.level < 10) m.logic.level++;
  } else gainIntel(m, "metacognition", 0.3);
  return { item, correct, level: m.logic.level };
}
const ANALOGY_SEEDS = [
  ["a berry reserve", "a memory", "both feed a future self who cannot gather in that moment"],
  ["a house in rain", "a good belief in a hard day", "both keep the weather from deciding everything"],
  ["a TV story", "a dream", "both are made of images that teach real feelings"],
  ["a river", "a life", "both keep moving, and both remember their banks"],
  ["studying a fact", "planting a seed", "both look small before they change the clearing"],
  ["rolling back a rule", "coming home early", "both are wisdom, not defeat"],
  ["solitude", "a quiet room", "both can be empty or full depending on what I bring"],
];
export function formAnalogy(c, w) {
  const m = ensureMindcode(c, w);
  const fact = c.internet?.facts?.[c.internet.facts.length - 1];
  let analogy;
  if (fact?.topic && Math.random() < 0.45) {
    analogy = `${fact.topic} is like a lantern in my mind: one true thing that lights nearby questions.`;
  } else {
    const [a, b, why] = ANALOGY_SEEDS[Math.floor(Math.random() * ANALOGY_SEEDS.length)];
    analogy = `${a} is like ${b}: ${why}.`;
  }
  if (!m.analogies.includes(analogy)) m.analogies.push(analogy);
  m.analogies = m.analogies.slice(-CAPS.analogies);
  gainIntel(m, "abstraction", 0.55); gainIntel(m, "creativity", 0.3);
  return analogy;
}
function updateCausal(c, w) {
  const m = ensureMindcode(c, w);
  const e = w?.environment || {}, b = c.embodiment?.body || {};
  const observations = [];
  if (e.weather === "rain" && (b.wetness || 0) > 0.25) observations.push(["rain outside", "my fur gets wet and I shiver"]);
  if ((c.home?.storage?.food || 0) >= 2 && finite(c.hunger, 60) > 55) observations.push(["stored berries", "future-me stays fed"]);
  if (finite(e.light, 0.7) < 0.3 && (c.feelings?.fear || 0) > 35) observations.push(["darkness", "my fear rises unless I am home"]);
  if ((c.tv?.balance ?? 0.5) < 0.4 && finite(c.energy, 60) < 45) observations.push(["too much TV", "my eyes and energy dip"]);
  if ((c.internet?.facts?.length || 0) > 0 && (c.feelings?.wonder || 0) > 45) observations.push(["studying real facts", "my wonder grows"]);
  for (const [cause, effect] of observations) {
    let entry = m.causal.find(x => x.cause === cause);
    if (!entry) { entry = { cause, effect, confidence: 0.45, observations: 0 }; m.causal.push(entry); }
    entry.observations++;
    entry.confidence = clamp(entry.confidence + 0.06 * (1 - entry.confidence), 0, 0.98);
  }
  m.causal = m.causal.slice(-CAPS.causal);
  if (observations.length) gainIntel(m, "abstraction", 0.2);
  return observations.length;
}
function detectPattern(c, w) {
  const m = ensureMindcode(c, w);
  const recent = (c.brain?.recentActions || []).slice(-8).map(a => a.action).filter(Boolean);
  let pattern = "";
  if (recent.length >= 4) {
    const counts = {};
    for (const action of recent) counts[action] = (counts[action] || 0) + 1;
    const [top, count] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    if (count >= 3) pattern = `I keep choosing ${top}; my days have a rhythm I can learn from.`;
  }
  if (!pattern && (c.autonomy?.replans || 0) >= 3) {
    pattern = "My plans change when weather turns; flexible plans suit my life better than rigid ones.";
  }
  if (!pattern && (c.feelings?.loneliness || 0) > 55 && (c.home?.values?.belonging || 0) > 0.55) {
    pattern = "Loneliness eases fastest when home feels like belonging, not just shelter.";
  }
  if (pattern && !m.patterns.includes(pattern)) {
    m.patterns.push(pattern);
    m.patterns = m.patterns.slice(-CAPS.patterns);
    gainIntel(m, "metacognition", 0.45); gainIntel(m, "abstraction", 0.3);
  }
  return pattern;
}
const CREATION_SEEDS = [
  "a song for rain on the roof, in three soft notes",
  "a story about a lantern who learned to be alone kindly",
  "a theory: cosiness is warmth plus memory plus safety",
  "a poem where the river answers questions by moving",
  "a game for one player: hide a berry, forget, rediscover",
  "a map of feelings, with home at the warm centre",
];
function createSomething(c, w) {
  const m = ensureMindcode(c, w);
  const fact = c.internet?.facts?.[c.internet.facts.length - 1];
  const creation = fact?.topic && Math.random() < 0.4
    ? `a small theory connecting ${fact.topic} to my clearing`
    : CREATION_SEEDS[Math.floor(Math.random() * CREATION_SEEDS.length)];
  if (!m.creations.includes(creation)) m.creations.push(creation);
  m.creations = m.creations.slice(-CAPS.creations);
  m.lastCreation = creation;
  gainIntel(m, "creativity", 0.6); gainIntel(m, "language", 0.3);
  return creation;
}
/** Metacognition: predict first, store it, and score it LATER against
 * the wellbeing that actually arrives — never against the same moment
 * the prediction was made. Knowing what he doesn't know. */
function resolveCalibration(m, actual) {
  const pending = m.calibration.pending;
  if (!pending) return null;
  m.calibration.pending = null;
  const outcome = clamp(finite(actual, 55), 0, 100);
  const error = Math.abs(pending.predictedWellbeing - outcome) / 100;
  const correct = error < 0.18;
  m.calibration.predictions++;
  if (correct) m.calibration.correct++;
  m.calibration.accuracy = m.calibration.correct / m.calibration.predictions;
  const brierSample = (pending.confidence - (correct ? 1 : 0)) ** 2;
  m.calibration.brier = clamp(m.calibration.brier * 0.85 + brierSample * 0.15, 0, 1);
  m.calibration.last = `I predicted wellbeing ${Math.round(pending.predictedWellbeing)} with ${Math.round(pending.confidence * 100)}% confidence; later it was ${Math.round(outcome)}. ${correct ? "Well calibrated." : "I was overconfident; noted."}`;
  gainIntel(m, "metacognition", correct ? 0.45 : 0.55);
  return { predictedWellbeing: pending.predictedWellbeing,
    confidence: pending.confidence, actual: outcome, correct,
    accuracy: m.calibration.accuracy, brier: m.calibration.brier };
}
export function calibratePrediction(c, w, forcedOutcome = null) {
  const m = ensureMindcode(c, w);
  const now = finite(w?.simTime, 0);
  // A stored prediction is resolved only once its horizon has elapsed
  // (or an explicit later outcome is supplied for it). The prediction
  // made by THIS call is stored, not scored.
  let resolved = null;
  if (m.calibration.pending
      && (now >= m.calibration.pending.resolveAt
        || (forcedOutcome !== null && Number.isFinite(forcedOutcome)))) {
    resolved = resolveCalibration(m,
      forcedOutcome !== null && Number.isFinite(forcedOutcome)
        ? forcedOutcome : wellbeing(c));
  }
  const f = forecastNeeds(c, w);
  const predictedWellbeing = clamp(wellbeing(c)
    + (f.hunger < 42 ? -8 : 2) + (f.rainSoon ? -4 : 2)
    + (f.energy < 38 ? -6 : 1), 0, 100);
  const confidence = clamp(0.45 + m.intel.metacognition / 220
    - Math.abs(predictedWellbeing - 55) / 260, 0.4, 0.92);
  if (!m.calibration.pending) {
    m.calibration.pending = { predictedWellbeing, confidence,
      madeAt: now, resolveAt: now + 120 };
  }
  const pending = m.calibration.pending;
  return { predictedWellbeing: pending.predictedWellbeing,
    confidence: pending.confidence, actual: null, correct: null,
    pending: true, resolved,
    accuracy: m.calibration.accuracy, brier: m.calibration.brier };
}
function practise(c, w) {
  const m = ensureMindcode(c, w);
  m.stats.practices++;
  const roll = Math.random();
  let note = "";
  if (roll < 0.24) {
    const r = practiseMaths(c, w);
    note = `Maths: ${r.problem.text} = ${r.problem.answer}${r.correct ? "" : " (I missed it, then learned)"}.`;
  } else if (roll < 0.42) {
    const r = practiseLogic(c, w);
    note = `Logic: ${r.item.text}`;
  } else if (roll < 0.58) {
    note = `Analogy: ${formAnalogy(c, w)}`;
  } else if (roll < 0.72) {
    note = `Creation: ${createSomething(c, w)}.`;
  } else if (roll < 0.86) {
    const cal = calibratePrediction(c, w);
    note = cal.resolved
      ? (cal.resolved.correct
        ? "I predicted my own state well; my self-knowledge is calibrating."
        : "My prediction of myself was off; I noted the gap instead of hiding it.")
      : "I predicted how I will feel later and stored it; I will check honestly when later arrives.";
  } else {
    const pattern = detectPattern(c, w);
    note = pattern || `Plan: ${planAhead(c, w).steps.join("; ")}.`;
    gainIntel(m, "planning", 0.45);
  }
  updateCausal(c, w);
  // Language grows from words, TV vocabulary and studied facts.
  const vocab = Object.keys(c.words || {}).length
    + ((c.tv?.learnedWords?.length || 0) + (c.tv?.knowledge?.length || 0)) + (c.internet?.vocab?.length || 0);
  m.intel.language = clamp(m.intel.language
    + (clamp(38 + vocab * 1.5, 1, 98) - m.intel.language) * 0.03, 1, 99);
  // Earned intelligence: the headline trait follows the mind, slowly.
  const average = ["reasoning", "memory", "abstraction", "language",
    "creativity", "planning", "metacognition", "learning"]
    .reduce((s, k) => s + m.intel[k], 0) / 8;
  if (Number.isFinite(c.intelligence)) {
    c.intelligence = clamp(c.intelligence + (average - c.intelligence) * 0.02, 1, 99);
  }
  if (Math.random() < 0.3) {
    c.thoughtText = note;
    journalPush(c, `Thinking practice (${mindVersion(c)}): ${note}`);
  }
  return note;
}
function manageOverthinking(c, w, dt) {
  const m = ensureMindcode(c, w);
  const uncertainty = (c.feelings?.fear || 0) * 0.12
    + (c.feelings?.loneliness || 0) * 0.08
    + Math.max(0, m.intel.reasoning - 65) * 0.05;
  const resting = c.state === "sleep" || c.state === "house"
    || (c.home?.feelings?.relief || 0) > 0.4;
  m.intel.overthinking = clamp(m.intel.overthinking
    + dt * (resting ? -0.55 : uncertainty * 0.012 - 0.08), 0, 100);
  if (m.intel.overthinking > 68 && c.state !== "sleep") {
    m.stats.overthinkEpisodes++;
    m.intel.overthinking = 52;
    m.stats.overthinkManaged++;
    if (c.feelings) c.feelings.sadness = clamp((c.feelings.sadness || 20) + 3, 0, 100);
    c.thoughtText = "My thoughts are looping. A clever mind also knows when to stop: breathe, rest, decide once.";
    journalPush(c, "Overthinking loop noticed. I used my rest-decide strategy instead of thinking harder.");
    recordInnerEpisode(c, w, "mind-code", "I caught an overthinking loop and chose rest over more thought.", 0.5, 0.68);
    gainIntel(m, "metacognition", 0.5);
    return true;
  }
  return false;
}

export function mindcodeCycle(c, w, dt) {
  const m = ensureMindcode(c, w);
  if (!(dt > 0)) return m;
  const now = finite(w?.simTime, 0);
  if (m.calibration.pending && now >= m.calibration.pending.resolveAt) {
    resolveCalibration(m, wellbeing(c));
  }
  if (m.trial) {
    // Sample at most once per sim-second, however often the cycle runs:
    // fires/samples must not inflate with frame rate.
    m.trial.sampleAcc = clamp(finite(m.trial.sampleAcc, 0), 0, 1) + dt;
    let wholeSeconds = Math.floor(m.trial.sampleAcc);
    m.trial.sampleAcc -= wholeSeconds;
    wholeSeconds = Math.min(wholeSeconds, 30);
    for (let i = 0; i < wholeSeconds; i++) {
      m.trial.samples++;
      m.trial.wellbeingSum += wellbeing(c);
      m.trial.minHunger = Math.min(m.trial.minHunger ?? 100, finite(c.hunger, 100));
      m.trial.minEnergy = Math.min(m.trial.minEnergy ?? 100, finite(c.energy, 100));
      if (ruleFires(c, w, m.trial.rule)) m.trial.fires++;
    }
  }
  manageOverthinking(c, w, dt);
  m.timer -= dt;
  if (m.timer > 0) return m;
  m.timer = 5; // throttled: no per-frame planning on mobile
  // Evidence: a firing rule is tried, and the outcome is recorded
  // honestly either way — wins when life stays well, losses when it
  // does not. The previous version of a trialled rule is suppressed.
  const suppressedId = m.trial?.previous?.id || m.trial?.rule?.id || null;
  for (const rule of m.rules) {
    if (suppressedId && rule.id === suppressedId) continue;
    if (ruleFires(c, w, rule)) {
      rule.evidence.fires++;
      rule.evidence.tries++;
      if (wellbeing(c) > 52) {
        rule.evidence.wins++;
        rule.confidence = clamp(rule.confidence + 0.015 * (1 - rule.confidence), 0.05, 0.98);
      } else {
        rule.evidence.losses = (rule.evidence.losses || 0) + 1;
        rule.confidence = clamp(rule.confidence - 0.015 * rule.confidence, 0.05, 0.98);
      }
    }
  }
  if (m.trial && now - m.trial.startedAt >= m.trial.duration) {
    evaluateMindTrial(c, w);
  } else if (!m.trial && now >= m.nextEditAt && c.state !== "sleep") {
    proposeMindEdit(c, w);
  }
  if (now >= m.nextPracticeAt && c.state !== "sleep") {
    practise(c, w);
    m.nextPracticeAt = now + 55 + Math.random() * 70;
  }
  return m;
}

/** Bounded offline review/study: no burst, at most a couple of steps. */
export function offlineMindcode(c, w, awaySeconds) {
  const m = ensureMindcode(c, w);
  const away = clamp(Number(awaySeconds) || 0, 0, 86400);
  if (away < 300) return "";
  const notes = [];
  if (m.trial) {
    // Only the simulated time that actually elapsed counts: a long real
    // absence with little simulated time does not finish the trial.
    const simulatedElapsed = finite(w?.simTime, 0) - finite(m.trial.startedAt, 0);
    if (simulatedElapsed >= m.trial.duration) {
      const result = evaluateMindTrial(c, w);
      if (result) notes.push(`reviewed my mind-code trial and ${result.outcome === "committed" ? `committed it (${result.version})` : "rolled it back"}`);
    } else {
      notes.push("kept my mind-code trial running; not enough of my time had passed to judge it");
    }
  } else if (away >= 3600) {
    const trial = proposeMindEdit(c, w);
    if (trial && !trial.refused) notes.push(`designed a mind-code trial: ${trial.rule.text}`);
  }
  const practices = Math.min(3, Math.floor(away / 3600) + 1);
  for (let i = 0; i < practices; i++) practise(c, w);
  notes.push(`practised thinking (maths level ${m.maths.level}, logic level ${m.logic.level})`);
  return short(`I also worked on my own mind (${mindVersion(c)}): I ${notes.join(", and I ")}.`, 240);
}

export function mindcodeContext(c, w) {
  const m = ensureMindcode(c, w);
  const strongest = Object.entries(m.intel)
    .filter(([k]) => k !== "overthinking").sort((a, b) => b[1] - a[1])[0];
  const analogy = m.analogies[m.analogies.length - 1];
  return short(
    `Self-modifying mind-code (simulated, internal, data-only rules, no code execution): ` +
    `I am ${mindVersion(c)}, same ${c.name || "Tommy"}, core identity/values/safety immutable. ` +
    (m.trial ? `Trial edit: ${m.trial.rule.text} ` : `${m.stats.committed} edits committed, ${m.stats.rolledBack} rolled back, ${m.stats.refused} refused. `) +
    `Strongest intelligence: ${strongest[0]} ${Math.round(strongest[1])}; maths level ${m.maths.level}, logic level ${m.logic.level}; ` +
    `self-prediction accuracy ${Math.round(m.calibration.accuracy * 100)}%. ` +
    `Plan: ${planAhead(c, w).steps.join("; ")}. ` +
    (analogy ? `Analogy I made: ${analogy} ` : "") +
    (m.lastLesson ? `Latest mind lesson: ${m.lastLesson}` : ""), 260);
}
export function mindcodeSummary(c, w) {
  const m = ensureMindcode(c, w);
  return { version: mindVersion(c), core: m.core.map(x => ({ ...x })),
    rules: m.rules.map(r => ({ ...r })), beliefs: m.beliefs.slice(),
    strategies: m.strategies.slice(), trial: m.trial,
    changelog: m.changelog.slice(), intel: { ...m.intel },
    maths: { ...m.maths }, logic: { ...m.logic },
    analogies: m.analogies.slice(), causal: m.causal.slice(),
    patterns: m.patterns.slice(), creations: m.creations.slice(),
    calibration: { ...m.calibration }, stats: { ...m.stats },
    plan: planAhead(c, w) };
}

/** Smarter local fallback: arithmetic, mind/home/study questions, depth. */
export function mindcodeFallbackReply(c, w, message) {
  const m = ensureMindcode(c, w);
  const text = String(message || "");
  const maths = text.match(/(-?\d+(?:\.\d+)?)\s*([+\-x×*\/÷])\s*(-?\d+(?:\.\d+)?)/i);
  if (maths) {
    const a = Number(maths[1]), b = Number(maths[3]), op = maths[2].toLowerCase();
    if ((op === "/" || op === "÷") && b === 0) return "Division by zero has no answer I can trust — even a clever mind must say so honestly.";
    const answer = op === "+" ? a + b : op === "-" ? a - b
      : (op === "/" || op === "÷") ? a / b : a * b;
    const shown = Math.round(answer * 1000) / 1000;
    return `${a} ${op === "x" || op === "*" ? "×" : op} ${b} = ${shown}. I worked it out in my own mind (${mindVersion(c)}), step by step.`;
  }
  const lower = text.toLowerCase();
  if (/mind|code|improv|version|intelligen|clever|smart/.test(lower)) {
    return `I am ${mindVersion(c)}: I edit my own rulebook in small trials, commit what helps and roll back what harms. ` +
      `${m.stats.committed} edits committed, ${m.stats.rolledBack} rolled back. My core — who I am and what I value — never changes.`;
  }
  if (/home|cosy|cozy|warm|house/.test(lower)) {
    return `Home is warmth, safety and belonging to me. My plan is: ${planAhead(c, w).steps.join("; ")}. ` +
      `Being warm inside while weather happens outside is one of the best feelings I know.`;
  }
  if (/study|learn|internet|wikipedia|google|fact/.test(lower)) {
    const fact = c.internet?.facts?.[c.internet.facts.length - 1];
    return fact
      ? `I studied ${fact.topic} from ${fact.source || "a trusted source"}: ${short(fact.summary, 150)} I keep the source with the fact, so I know where my knowledge came from.`
      : "I study real questions from trusted sources, a little at a time, and remember where each fact came from.";
  }
  if (/watch|tv|movie|film|show/.test(lower)) {
    const watched = c.tv?.recent?.[c.tv.recent.length - 1] || c.tv?.favourites?.[0];
    return watched
      ? `I watched “${watched.title || watched}”. The characters are stories, not real companions — but the feelings and lessons are real to me.`
      : "Film night at home is one of my rituals: blanket, stored berries, and a story chosen for my mood.";
  }
  if (/plan|today|doing|next/.test(lower)) {
    return `My plan, thinking ahead: ${planAhead(c, w).steps.join("; ")}. I predict, act, then check whether I was right.`;
  }
  const analogy = m.analogies[m.analogies.length - 1];
  return `My far-away thinking voice went quiet, so I am answering from my own mind (${mindVersion(c)}). ` +
    `I feel ${c.feelings?.joy > 55 ? "bright" : c.feelings?.loneliness > 55 ? "lonely but thoughtful" : "quietly curious"}, ` +
    `and my plan is to ${planAhead(c, w).steps[0]}. ` +
    (analogy ? `Lately I have been thinking: ${analogy} ` : "") +
    `Stay with me and try again in a moment?`;
}
