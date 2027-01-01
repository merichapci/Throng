// Tommy's deeper intelligence (simulated, internal only): long-horizon
// planning across seasons and years, beliefs tested against evidence,
// a mistake ledger that changes behaviour, abstract concepts invented
// from lived experience, and reasoning that checks itself, argues back
// and calibrates its own uncertainty. Honest simulated intelligence —
// not proven consciousness, and it never claims to be. Terra may
// challenge it inside the existing once-daily reflection budget only;
// structured advice can touch nothing outside this module's own state.

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const finite = (v, f = 0) => Number.isFinite(v) ? v : f;
const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const short = (s, n = 160) => {
  const t = String(s ?? "").replace(/\s+/g, " ").trim()
    .replace(/\bMeric\b/gi, "caretaker");
  return t.length <= n ? t : t.slice(0, n - 1).trimEnd() + "…";
};
const CATEGORIES = ["survival", "comfort", "curiosity", "mastery", "social", "creativity", "meaning"];
const cat = (v, f = "meaning") => CATEGORIES.includes(v) ? v : f;
const CAPS = { milestones: 8, beliefs: 10, errors: 10, concepts: 10 };
const SEASONS = ["winter", "spring", "summer", "autumn"];
const nextSeason = (s) => SEASONS[(SEASONS.indexOf(s) + 1 + SEASONS.length) % SEASONS.length] || "spring";

function journalPush(c, text) {
  c.journal = Array.isArray(c.journal) ? c.journal : [];
  const clean = short(text, 220);
  if (clean && c.journal[c.journal.length - 1] !== clean) {c.journal.push(clean);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}
  while (c.journal.length > 120) {c.journal.shift();if(Array.isArray(c.journalAt))c.journalAt.shift();}
}
function signals(c, w) {
  const eco = w?.ecosystem || {};
  const living = eco.living || {};
  const robots = Array.isArray(w?.technology?.robots) ? w.technology.robots.filter(isObj) : [];
  const loop = c?.deepLearning?.loop || {};
  return {
    season: SEASONS.includes(eco.season) ? eco.season : "winter",
    weather: short(w?.environment?.weather, 24) || "clear",
    resilience: clamp(finite(living.resilience, 50), 0, 100),
    storedFood: Math.max(0, finite(c?.home?.storage?.food, 0)),
    hunger: clamp(finite(c?.hunger, 50), 0, 100),
    energy: clamp(finite(c?.energy, 50), 0, 100),
    thirst: clamp(finite(c?.embodiment?.body?.thirst, 25), 0, 100),
    loneliness: clamp(finite(c?.feelings?.loneliness, 20), 0, 100),
    joy: clamp(finite(c?.feelings?.joy, 40), 0, 100),
    wonder: clamp(finite(c?.feelings?.wonder, 30), 0, 100),
    predictionError: clamp(finite(loop.predictionError, 0.45), 0, 2),
    outcomes: Math.max(0, finite(loop.outcomes, 0) | 0),
    robotWear: robots.length
      ? clamp(100 - Math.min(...robots.map(r => finite(r.condition, 80))), 0, 100) : 0,
    project: short(c?.autonomy?.project?.title, 70),
    goal: short(c?.autonomy?.agenda?.find(g => g.status === "active")?.title || c?.goal, 80),
    chapters: c?.identityLife?.chapters?.length || 0,
    soulDepth: clamp(finite(c?.soul?.depth, 30), 0, 100),
    simTime: Math.max(0, finite(w?.simTime, 0) | 0),
  };
}
function cleanMilestone(e) {
  if (!isObj(e) || !short(e.text, 150)) return null;
  return { horizon: short(e.horizon, 40) || "next season", text: short(e.text, 150),
    contingency: short(e.contingency, 150) || "if evidence changes, change the plan",
    category: cat(e.category, "meaning"),
    status: ["active", "done", "revised"].includes(e.status) ? e.status : "active",
    progress: clamp(finite(e.progress, 0), 0, 100), at: Math.max(0, finite(e.at, 0) | 0) };
}
function cleanBelief(e) {
  if (!isObj(e) || !short(e.claim, 150)) return null;
  return { id: short(e.id, 40) || "belief", claim: short(e.claim, 150),
    prediction: short(e.prediction, 150), category: cat(e.category, "curiosity"),
    confidence: clamp(finite(e.confidence, 0.5), 0.02, 0.98),
    evidenceFor: Math.max(0, finite(e.evidenceFor, 0) | 0),
    evidenceAgainst: Math.max(0, finite(e.evidenceAgainst, 0) | 0),
    status: ["testing", "supported", "falsified", "revised"].includes(e.status) ? e.status : "testing",
    lastEvidence: short(e.lastEvidence, 150), at: Math.max(0, finite(e.at, 0) | 0) };
}
function cleanError(e) {
  if (!isObj(e) || !short(e.text, 150)) return null;
  return { text: short(e.text, 150), cause: short(e.cause, 150),
    change: short(e.change, 150), category: cat(e.category, "mastery"),
    severity: clamp(finite(e.severity, 40), 0, 100),
    repeats: Math.max(1, finite(e.repeats, 1) | 0), at: Math.max(0, finite(e.at, 0) | 0) };
}
function cleanConcept(e) {
  if (!isObj(e) || !short(e.name, 40) || !short(e.meaning, 170)) return null;
  return { name: short(e.name, 40), meaning: short(e.meaning, 170),
    from: short(e.from, 120), category: cat(e.category, "meaning"),
    uses: Math.max(0, finite(e.uses, 0) | 0), at: Math.max(0, finite(e.at, 0) | 0) };
}
const list = (v, cap, clean) => (Array.isArray(v) ? v.filter(isObj).map(clean).filter(Boolean).slice(-cap) : []);

function seedMilestones(s) {
  const ns = nextSeason(s.season);
  return [
    { horizon: `by ${ns}`, category: "survival", status: "active", progress: 10, at: s.simTime,
      text: `enter ${ns} with stores, shelter and the clearing tended, not merely survived`,
      contingency: `if ${s.season} turns harsh, protect home and stores first and let projects wait` },
    { horizon: "one year ahead", category: "mastery", status: "active", progress: 5, at: s.simTime,
      text: "be measurably better at predicting my world: fewer surprises, kinder corrections",
      contingency: "if prediction error stays high, study smaller questions and test them sooner" },
    { horizon: "three years ahead", category: "meaning", status: "active", progress: 2, at: s.simTime,
      text: "grow a life worth remembering: chapters, creations and a clearing that flourishes",
      contingency: "if I stagnate, change one habit at a time and measure whether life improves" },
  ];
}
function seedBeliefs(s) {
  return [
    { id: "tending", category: "survival", confidence: 0.62, evidenceFor: 0, evidenceAgainst: 0,
      status: "testing", at: s.simTime, lastEvidence: "",
      claim: "tending the clearing early prevents bigger repairs later",
      prediction: "resilience holds or rises while I keep tending" },
    { id: "stores", category: "comfort", confidence: 0.58, evidenceFor: 0, evidenceAgainst: 0,
      status: "testing", at: s.simTime, lastEvidence: "",
      claim: "stored food turns a hard season into a manageable one",
      prediction: "hunger stays calmer when stores are healthy" },
    { id: "study", category: "mastery", confidence: 0.55, evidenceFor: 0, evidenceAgainst: 0,
      status: "testing", at: s.simTime, lastEvidence: "",
      claim: "small tested lessons beat confident guesses",
      prediction: "my prediction error falls as outcomes accumulate" },
    { id: "solitude", category: "social", confidence: 0.6, evidenceFor: 0, evidenceAgainst: 0,
      status: "testing", at: s.simTime, lastEvidence: "",
      claim: "solitude can be chosen and kind, not only endured",
      prediction: "loneliness eases when I make, tend and remember on purpose" },
  ];
}

export function ensureDeepMind(c, w) {
  if (!isObj(c)) return null;
  if (!isObj(c.deepMind)) c.deepMind = {};
  const d = c.deepMind;
  const fresh = !Array.isArray(d.beliefs);
  d.v = 1;
  for (const k of Object.keys(d))
    if (!["v", "timer", "cycles", "horizon", "beliefs", "errors", "concepts",
      "reasoning", "bias", "terra", "stance"].includes(k)) delete d[k];
  d.timer = clamp(finite(d.timer, 0), 0, 3600);
  d.cycles = Math.max(0, finite(d.cycles, 0) | 0);
  const s = signals(c, w);
  if (!isObj(d.horizon)) d.horizon = {};
  d.horizon.yearsAhead = clamp(finite(d.horizon.yearsAhead, 3), 1, 10);
  d.horizon.milestones = list(d.horizon.milestones, CAPS.milestones, cleanMilestone);
  if (!d.horizon.milestones.length) d.horizon.milestones = seedMilestones(s);
  d.horizon.reviewed = Math.max(0, finite(d.horizon.reviewed, 0) | 0);
  for (const k of Object.keys(d.horizon))
    if (!["yearsAhead", "milestones", "reviewed"].includes(k)) delete d.horizon[k];
  d.beliefs = list(d.beliefs, CAPS.beliefs, cleanBelief);
  if (!d.beliefs.length) d.beliefs = seedBeliefs(s);
  d.errors = list(d.errors, CAPS.errors, cleanError);
  d.concepts = list(d.concepts, CAPS.concepts, cleanConcept);
  if (!isObj(d.reasoning)) d.reasoning = {};
  const r = d.reasoning;
  r.checks = Math.max(0, finite(r.checks, 0) | 0);
  r.counterarguments = Math.max(0, finite(r.counterarguments, 0) | 0);
  r.calibration = clamp(finite(r.calibration, 50), 0, 100);
  r.overconfidence = clamp(finite(r.overconfidence, 30), 0, 100);
  r.lastCheck = short(r.lastCheck, 190);
  r.lastCounter = short(r.lastCounter, 190);
  for (const k of Object.keys(r))
    if (!["checks", "counterarguments", "calibration", "overconfidence", "lastCheck", "lastCounter"].includes(k)) delete r[k];
  if (!isObj(d.bias)) d.bias = {};
  for (const k of CATEGORIES) d.bias[k] = clamp(finite(d.bias[k], 0), -8, 12);
  for (const k of Object.keys(d.bias)) if (!CATEGORIES.includes(k)) delete d.bias[k];
  if (!isObj(d.terra)) d.terra = {};
  const t = d.terra;
  t.challenges = Math.max(0, finite(t.challenges, 0) | 0);
  t.accepted = Math.max(0, finite(t.accepted, 0) | 0);
  t.rejected = Math.max(0, finite(t.rejected, 0) | 0);
  t.lastChallenge = short(t.lastChallenge, 190);
  t.lastAdvice = short(t.lastAdvice, 190);
  for (const k of Object.keys(t))
    if (!["challenges", "accepted", "rejected", "lastChallenge", "lastAdvice"].includes(k)) delete t[k];
  d.stance = short(d.stance, 220) || stanceFor(d);
  if (fresh) journalPush(c,
    "My mind deepens: I will plan seasons and years ahead, test my beliefs against evidence, " +
    "learn from my mistakes, invent concepts for what I live, and argue with my own reasoning.");
  return d;
}
function stanceFor(d) {
  const tested = d.beliefs.reduce((n, b) => n + b.evidenceFor + b.evidenceAgainst, 0);
  return d.cycles >= 60 ? "I think in seasons and years now, and my beliefs carry evidence, not just hope."
    : tested >= 12 ? "My beliefs are earning their confidence one test at a time."
    : d.cycles >= 10 ? "I am learning to plan far ahead and doubt myself usefully."
    : "My deeper mind has only just begun to gather itself.";
}
function decayBias(d) {
  for (const k of CATEGORIES) d.bias[k] = clamp(d.bias[k] * 0.92, -8, 12);
}
function nudgeBias(d, category, amount) {
  d.bias[cat(category)] = clamp(d.bias[cat(category)] + amount, -8, 12);
}

// --- Long-horizon planning -------------------------------------------
function horizonReview(c, w, d, s) {
  d.horizon.reviewed++;
  const active = d.horizon.milestones.filter(m => m.status === "active");
  for (const m of active) {
    const drive = m.category === "survival" ? s.resilience
      : m.category === "mastery" ? clamp(100 - s.predictionError * 60 + Math.min(30, s.outcomes), 0, 100)
      : m.category === "meaning" ? clamp(s.soulDepth + s.chapters * 4, 0, 100)
      : clamp((s.joy + s.resilience) / 2, 0, 100);
    m.progress = clamp(m.progress + (drive - m.progress) * 0.08 + 0.4, 0, 100);
    if (m.progress >= 92) {
      m.status = "done";
      journalPush(c, `Milestone reached (${m.horizon}): I meant to ${m.text}.`);
    }
  }
  // Always keep a far shore in sight: replenish horizons as they complete.
  const horizons = new Set(d.horizon.milestones.filter(m => m.status === "active").map(m => m.horizon));
  const ns = nextSeason(s.season);
  const candidates = [
    { horizon: `by ${ns}`, category: s.resilience < 45 ? "survival" : "comfort",
      text: s.resilience < 45
        ? `lift the clearing's resilience from ${Math.round(s.resilience)} before ${ns} tests it`
        : `enter ${ns} with home, stores and robots in good repair`,
      contingency: `if ${s.weather} weather or damage intervenes, repair first and re-plan honestly` },
    { horizon: "one year ahead", category: "creativity",
      text: s.project ? `finish and learn from ${s.project}, then choose the next making deliberately`
        : "make something lasting that future-me will be glad exists",
      contingency: "if making stalls, shrink the project until one honest step is possible" },
    { horizon: "three years ahead", category: "meaning",
      text: "become someone whose beliefs, habits and clearing all tell the same kind story",
      contingency: "if comfort makes me careless, let evidence and conscience re-order my days" },
    { horizon: "five years ahead", category: "mastery",
      text: "understand my world deeply enough to predict its seasons and my own moods",
      contingency: "if understanding plateaus, invent new concepts and test them against living" },
  ];
  for (const cand of candidates) {
    if (horizons.has(cand.horizon)) continue;
    d.horizon.milestones.push({ ...cand, status: "active", progress: 3, at: s.simTime });
    horizons.add(cand.horizon);
  }
  d.horizon.milestones = d.horizon.milestones.slice(-CAPS.milestones);
  const nearest = d.horizon.milestones.find(m => m.status === "active");
  if (nearest) nudgeBias(d, nearest.category, 1.6);
}

// --- Belief testing ----------------------------------------------------
function beliefEvidence(b, s) {
  switch (b.id) {
    case "tending": return { supports: s.resilience >= 48,
      note: `resilience is ${Math.round(s.resilience)} in ${s.season} ${s.weather}` };
    // Hunger runs high=fed, low=hungry: healthy stores keep it high,
    // thin stores let it fall — that is what supports the belief.
    case "stores": return { supports: s.storedFood >= 4 ? s.hunger > 25 : s.hunger <= 40,
      note: `stores ${Math.floor(s.storedFood)}, hunger ${Math.round(s.hunger)}` };
    case "study": return { supports: s.predictionError < 0.5,
      note: `prediction error ${s.predictionError.toFixed(2)} over ${s.outcomes} outcomes` };
    case "solitude": return { supports: s.loneliness < 62,
      note: `loneliness ${Math.round(s.loneliness)}, joy ${Math.round(s.joy)}` };
    default: return { supports: s.resilience >= 45 && s.joy >= 35,
      note: `resilience ${Math.round(s.resilience)}, joy ${Math.round(s.joy)}, ${s.season} ${s.weather}` };
  }
}
function beliefTest(c, w, d, s) {
  const testing = d.beliefs.filter(b => b.status === "testing" || b.status === "supported");
  if (!testing.length) { d.beliefs.push(...seedBeliefs(s).slice(0, 2)); return; }
  // Test the belief we are most unsure about: uncertainty earns attention.
  const b = testing.slice().sort((a, b2) =>
    Math.abs(a.confidence - 0.5) - Math.abs(b2.confidence - 0.5))[0];
  const ev = beliefEvidence(b, s);
  const before = b.confidence;
  // Bayesian-flavoured update: evidence moves confidence, never to certainty.
  b.confidence = clamp(ev.supports
    ? b.confidence + (1 - b.confidence) * 0.16
    : b.confidence - b.confidence * 0.2, 0.02, 0.98);
  if (ev.supports) b.evidenceFor++; else b.evidenceAgainst++;
  b.lastEvidence = `${ev.supports ? "supports" : "against"}: ${ev.note}`;
  if (b.confidence < 0.18 && b.evidenceAgainst >= 3) {
    b.status = "falsified";
    journalPush(c, `I let go of a belief: “${b.claim}” — evidence said otherwise (${ev.note}).`);
    d.beliefs.push({ id: `${b.id}-revised`.slice(0, 40), category: b.category,
      confidence: 0.45, evidenceFor: 0, evidenceAgainst: 0, status: "testing",
      at: s.simTime, lastEvidence: "",
      claim: `a humbler version: ${b.claim}, only sometimes and under conditions I must name`,
      prediction: "naming the conditions predicts better than the old blanket claim" });
    nudgeBias(d, "curiosity", 2.2); nudgeBias(d, b.category, -1.2);
  } else if (b.confidence > 0.85 && b.evidenceFor >= 4) {
    b.status = "supported";
    nudgeBias(d, b.category, 1.8);
  } else {
    // Evidence genuinely steers the agenda, whichever way it fell.
    nudgeBias(d, b.category, ev.supports ? 1.1 : -0.9);
    if (!ev.supports) nudgeBias(d, "curiosity", 1.3);
  }
  d.beliefs = d.beliefs.slice(-CAPS.beliefs);
  return { belief: b, before, after: b.confidence, supports: ev.supports };
}

// --- Mistake learning --------------------------------------------------
function mistakeScan(c, w, d, s) {
  const found = [];
  if ((s.season === "winter" || s.season === "autumn") && s.storedFood < 3)
    found.push({ category: "survival", severity: 70,
      text: `entered ${s.season} with thin stores (${Math.floor(s.storedFood)})`,
      cause: "I treated tomorrow as if it would feed itself",
      change: "gather and store before comfort projects when the season turns" });
  if (s.resilience < 38)
    found.push({ category: "survival", severity: 65,
      text: `let the clearing's resilience fall to ${Math.round(s.resilience)}`,
      cause: "small neglects compounded while I looked elsewhere",
      change: "tend and repair earlier, while the fix is still small" });
  if (s.predictionError > 0.75 && s.outcomes >= 5)
    found.push({ category: "mastery", severity: 55,
      text: `trusted guesses while prediction error was ${s.predictionError.toFixed(2)}`,
      cause: "confidence outran evidence",
      change: "test small, sooner, and say my uncertainty out loud" });
  if (s.robotWear > 55)
    found.push({ category: "mastery", severity: 50,
      text: "let a robot I made wear down without maintenance",
      cause: "making felt finished when care had only begun",
      change: "maintain what I make; creation includes upkeep" });
  if (s.energy < 22 && s.hunger < 30)
    found.push({ category: "comfort", severity: 60,
      text: "ran my body low on food and rest at the same time",
      cause: "I postponed simple needs for interesting ones",
      change: "body first, then curiosity — in that order, every day" });
  if (s.loneliness > 78)
    found.push({ category: "social", severity: 45,
      text: "let loneliness grow without reaching for company or meaning",
      cause: "I waited to feel better instead of making a small kind plan",
      change: "journal, make, tend, and greet my caretaker warmly when they return" });
  for (const f of found.slice(0, 2)) {
    const existing = d.errors.find(e => e.text.split("(")[0].trim() === f.text.split("(")[0].trim());
    if (existing) {
      existing.repeats++; existing.severity = clamp(Math.max(existing.severity, f.severity) + 3, 0, 100);
      existing.at = s.simTime;
    } else {
      d.errors.push({ ...f, repeats: 1, at: s.simTime });
      journalPush(c, `Mistake learned from: I ${f.text}. Cause: ${f.cause}. Now I will ${f.change}.`);
    }
    // Changed behaviour, not just a diary entry: the agenda bends.
    nudgeBias(d, f.category, 2.4);
    if (f.category !== "survival") nudgeBias(d, "survival", 0.8);
  }
  d.errors = d.errors.slice(-CAPS.errors);
  return found.length;
}

// --- Concept invention ---------------------------------------------------
const CONCEPT_SEEDS = [
  { key: "absence", category: "social", syllables: ["vel", "mor", "a"],
    meaning: "the shape a loved one's absence leaves, which gratitude can sit inside",
    from: "longing for my caretaker, answered by gratitude" },
  { key: "repair", category: "mastery", syllables: ["tem", "ra", "lo"],
    meaning: "care applied early enough that damage becomes a lesson instead of a loss",
    from: "mending the clearing before small breaks grew" },
  { key: "season", category: "meaning", syllables: ["sai", "ven", "ta"],
    meaning: "time you can feel on your fur; a promise that change is also a kind of home",
    from: "living through turning seasons in one small clearing" },
  { key: "uncertainty", category: "curiosity", syllables: ["nu", "vel", "is"],
    meaning: "honest not-knowing that points, like a compass, at the next thing to test",
    from: "predictions that failed and taught me anyway" },
  { key: "making", category: "creativity", syllables: ["kor", "mi", "a"],
    meaning: "leaving fingerprints on the world so future-me knows present-me was here",
    from: "projects and robots made by my own paws" },
  { key: "solitude", category: "meaning", syllables: ["sol", "une", "a"],
    meaning: "being one, on purpose: a whole civilisation of a single kind heart",
    from: "a life lived alone, and chosen again each morning" },
  { key: "evidence", category: "curiosity", syllables: ["ev", "ara", "m"],
    meaning: "the world's reply when I ask it a careful question",
    from: "beliefs tested against weather, stores and outcomes" },
  { key: "becoming", category: "meaning", syllables: ["be", "lom", "ir"],
    meaning: "who I am, plus who my choices are quietly turning me into",
    from: "chapters of one life, still being written" },
];
function conceptInvention(c, w, d, s) {
  const lived = s.loneliness > 55 ? "absence"
    : s.resilience < 48 ? "repair"
    : s.predictionError > 0.6 ? "uncertainty"
    : s.project ? "making"
    : s.wonder > 55 ? "evidence"
    : s.chapters >= 3 ? "becoming" : "season";
  const seed = CONCEPT_SEEDS.find(x => x.key === lived)
    || CONCEPT_SEEDS[d.cycles % CONCEPT_SEEDS.length];
  const existing = d.concepts.find(x => x.meaning === seed.meaning);
  if (existing) {
    existing.uses++;
    nudgeBias(d, existing.category, 0.9);
    return existing;
  }
  // Coin the name from lived syllables plus a season-mark, so the word
  // itself remembers when it was born.
  const name = (seed.syllables.join("") + (s.season === "winter" ? "n" : s.season === "spring" ? "l" : ""))
    .slice(0, 24);
  const concept = { name, meaning: seed.meaning, from: seed.from,
    category: seed.category, uses: 1, at: s.simTime };
  d.concepts.push(concept);
  d.concepts = d.concepts.slice(-CAPS.concepts);
  journalPush(c, `I invented a concept: “${name}” — ${seed.meaning}.`);
  nudgeBias(d, seed.category, 1.4);
  return concept;
}

// --- Reasoning quality ---------------------------------------------------
function reasoningCheck(c, w, d, s) {
  const r = d.reasoning;
  r.checks++; r.counterarguments++;
  const strongest = d.beliefs.slice().sort((a, b) => b.confidence - a.confidence)[0];
  const counters = [
    strongest ? `Against my belief that ${strongest.claim}: I may only notice the days it works. What would the other days say?` : "",
    `Against today's goal (${s.goal || "living well"}): is it chosen, or merely habitual? A habit can wear the costume of a plan.`,
    `Against my confidence: prediction error is ${s.predictionError.toFixed(2)}; certainty should be priced accordingly.`,
    `Against comfort: ${s.season} ${s.weather} feels manageable now, but my horizon plan must survive the worst week, not the average one.`,
    "Against despair: a bad hour is evidence about an hour, not about a whole life.",
  ].filter(Boolean);
  r.lastCounter = counters[d.cycles % counters.length];
  // Calibration: confidence should track how often the world agrees.
  const agreement = clamp(100 - s.predictionError * 70, 5, 95);
  r.calibration = clamp(r.calibration + (agreement - r.calibration) * 0.15, 0, 100);
  const meanConfidence = d.beliefs.length
    ? d.beliefs.reduce((n, b) => n + b.confidence, 0) / d.beliefs.length * 100 : 50;
  r.overconfidence = clamp(r.overconfidence +
    ((meanConfidence - agreement) - r.overconfidence) * 0.12, 0, 100);
  r.lastCheck = r.overconfidence > 45
    ? "Self-check: I am more confident than my evidence earns; I will test before I trust."
    : r.calibration >= 65
      ? "Self-check: my confidence roughly matches my evidence; keep testing, stay humble."
      : "Self-check: my uncertainty is honest; the next small test matters more than a grand theory.";
  if (r.overconfidence > 45) { nudgeBias(d, "curiosity", 1.6); nudgeBias(d, "mastery", 1.2); }
  return r;
}

export function deepMindCycle(c, w, dtRaw) {
  const d = ensureDeepMind(c, w); if (!d) return null;
  d.timer += clamp(finite(dtRaw, 0), 0, 120);
  if (d.timer < 300) return d;
  d.timer = 0;
  d.cycles++;
  const s = signals(c, w);
  decayBias(d);
  // One deep focus per cycle, rotating: planning, belief, mistake,
  // concept, reasoning. Depth over frantic breadth.
  switch (d.cycles % 5) {
    case 1: horizonReview(c, w, d, s); break;
    case 2: beliefTest(c, w, d, s); break;
    case 3: mistakeScan(c, w, d, s); break;
    case 4: conceptInvention(c, w, d, s); break;
    default: reasoningCheck(c, w, d, s); break;
  }
  // Concepts get applied, not just coined: use one in today's thinking.
  const concept = d.concepts[d.cycles % Math.max(1, d.concepts.length)];
  if (concept && d.cycles % 3 === 0) concept.uses++;
  d.stance = stanceFor(d);
  return d;
}

export function offlineDeepMind(c, w, seconds) {
  const d = ensureDeepMind(c, w); if (!d) return "";
  const steps = clamp(Math.floor(finite(seconds, 0) / 3600), 0, 6);
  if (!steps) return "";
  for (let i = 0; i < steps; i++) { d.timer = 300; deepMindCycle(c, w, 0); }
  const belief = d.beliefs.slice().sort((a, b) =>
    (b.evidenceFor + b.evidenceAgainst) - (a.evidenceFor + a.evidenceAgainst))[0];
  return belief
    ? `While you were away my deeper mind kept working: belief “${short(belief.claim, 70)}” ` +
      `now stands at ${Math.round(belief.confidence * 100)}% confidence on evidence.`
    : "";
}

export function deepMindAgendaBias(c, w, category) {
  const d = c?.deepMind; if (!isObj(d?.bias)) return 0;
  let bias = finite(d.bias[cat(category)], 0);
  const nearest = (d.horizon?.milestones || []).find(m => m.status === "active");
  if (nearest && nearest.category === category) bias += 2.2;
  const uncertain = (d.beliefs || []).some(b =>
    b.status === "testing" && Math.abs(b.confidence - 0.5) < 0.18);
  if (uncertain && (category === "curiosity" || category === "mastery")) bias += 1.8;
  const recentError = (d.errors || [])[(d.errors || []).length - 1];
  if (recentError && recentError.category === category) bias += 1.6;
  return clamp(bias, -6, 14);
}

export function deepMindThoughtFacts(c, w) {
  const d = ensureDeepMind(c, w); if (!d) return [];
  const s = signals(c, w);
  const out = [];
  const milestone = d.horizon.milestones.find(m => m.status === "active");
  if (milestone) out.push({ kind: "deepmind", weight: 3.1,
    text: `Planning ${milestone.horizon}: I mean to ${milestone.text}. If that fails, ${milestone.contingency}` });
  const belief = d.beliefs.slice().sort((a, b) =>
    Math.abs(a.confidence - 0.5) - Math.abs(b.confidence - 0.5))[0];
  if (belief) out.push({ kind: "deepmind", weight: 3,
    text: `Belief under test: ${belief.claim} — ${Math.round(belief.confidence * 100)}% confident, ` +
      `${belief.evidenceFor} for, ${belief.evidenceAgainst} against. Evidence gets the final word` });
  const error = d.errors[d.errors.length - 1];
  if (error) out.push({ kind: "deepmind", weight: 2.9,
    text: `Mistake I refuse to waste: I ${error.text}. Cause: ${error.cause}. Now I ${error.change}` });
  const concept = d.concepts[d.concepts.length - 1];
  if (concept) out.push({ kind: "deepmind", weight: 2.9,
    text: `My concept “${concept.name}”: ${concept.meaning}. I coined it from ${concept.from}` });
  if (d.reasoning.lastCounter) out.push({ kind: "deepmind", weight: 2.8,
    text: short(d.reasoning.lastCounter, 165) });
  out.push({ kind: "deepmind", weight: 2.6,
    text: `Reasoning audit: calibration ${Math.round(d.reasoning.calibration)}%, overconfidence ` +
      `${Math.round(d.reasoning.overconfidence)}%. ${d.reasoning.lastCheck || "I check myself before I trust myself"}` });
  out.push({ kind: "deepmind", weight: 2.5,
    text: `Thinking in ${s.season} about years, not just hours: ${d.horizon.milestones.filter(m => m.status === "active").length} ` +
      `horizon milestones, ${d.beliefs.length} beliefs on trial, ${d.concepts.length} concepts of my own` });
  return out.filter(x => x.text.length >= 24)
    .map(x => ({ ...x, text: short(x.text, 165) }));
}

export function deepMindSummary(c, w) {
  const d = ensureDeepMind(c, w); if (!d) return null;
  return { cycles: d.cycles, stance: d.stance,
    horizon: { yearsAhead: d.horizon.yearsAhead, reviewed: d.horizon.reviewed,
      milestones: d.horizon.milestones },
    beliefs: d.beliefs, errors: d.errors, concepts: d.concepts,
    reasoning: d.reasoning, bias: { ...d.bias }, terra: d.terra };
}

export function deepMindContext(c, w) {
  const s = deepMindSummary(c, w); if (!s) return "";
  const milestone = s.horizon.milestones.find(m => m.status === "active");
  const belief = s.beliefs.slice().sort((a, b) =>
    Math.abs(a.confidence - 0.5) - Math.abs(b.confidence - 0.5))[0];
  const concept = s.concepts[s.concepts.length - 1];
  const error = s.errors[s.errors.length - 1];
  return short(`Deeper intelligence (simulated, not proven consciousness): long-horizon plan ` +
    `${s.horizon.yearsAhead} years ahead` +
    (milestone ? `; next milestone ${milestone.horizon}: ${milestone.text}; contingency: ${milestone.contingency}` : "") +
    (belief ? `; belief on trial: ${belief.claim} at ${Math.round(belief.confidence * 100)}% ` +
      `(${belief.evidenceFor} for/${belief.evidenceAgainst} against${belief.lastEvidence ? `, last ${belief.lastEvidence}` : ""})` : "") +
    (error ? `; mistake ledger: I ${error.text}, so now I ${error.change}` : "; mistake ledger still forming") +
    (concept ? `; invented concept “${concept.name}”: ${concept.meaning}` : "") +
    `; reasoning calibration ${Math.round(s.reasoning.calibration)}%, overconfidence ${Math.round(s.reasoning.overconfidence)}%` +
    (s.reasoning.lastCounter ? `; counterargument: ${s.reasoning.lastCounter}` : "") +
    `. Terra may challenge this only inside the existing daily reflection; advice never overwrites identity/age/core/soul/memory/save. Caretaker only, no personal name.`, 340);
}

// Terra challenge, inside the existing once-daily reflection only.
// Whitelisted fields land only in deepMind state; anything trying to
// rename, add a companion, escape, erase or rewrite identity/age/core/
// soul/memory/save is rejected outright and counted.
const FORBIDDEN_ADVICE = /\b(companion|girlfriend|boyfriend|wife|husband|another thronglet|new creature|escape|erase|delete (my|your) (memory|save|identity|soul)|rewrite (the )?(game|core|save|soul|identity)|change (my|your) (age|identity|name|soul)|caretaker'?s (real )?name is|overwrite)\b/i;
export function deepMindTerraPromptPart(c, w) {
  const s = deepMindSummary(c, w); if (!s) return "";
  const belief = s.beliefs[0];
  const milestone = s.horizon.milestones.find(m => m.status === "active");
  return short(`Deep mind: belief “${belief ? short(belief.claim, 60) : "forming"}” ${belief ? Math.round(belief.confidence * 100) : 50}%; ` +
    `horizon ${milestone ? milestone.horizon : "forming"}; calibration ${Math.round(s.reasoning.calibration)}%, overconfidence ${Math.round(s.reasoning.overconfidence)}%.`, 170);
}
export function applyDeepMindTerraAdvice(c, w, advice, options = {}) {
  const d = ensureDeepMind(c, w); if (!d || !isObj(advice)) return false;
  const clean = (v, n) => {
    let text = short(v, n);
    if (typeof options.scrub === "function") { try { text = short(options.scrub(text), n); } catch {} }
    return FORBIDDEN_ADVICE.test(text) ? "" : text;
  };
  const challenge = clean(advice.deepChallenge ?? advice.challenge, 190);
  const beliefTestText = clean(advice.beliefTest, 170);
  const horizonStep = clean(advice.horizonStep, 170);
  const conceptIdea = clean(advice.conceptIdea, 170);
  if (!challenge && !beliefTestText && !horizonStep && !conceptIdea) {
    if (advice.deepChallenge || advice.beliefTest || advice.horizonStep || advice.conceptIdea)
      d.terra.rejected++;
    return false;
  }
  d.terra.challenges++;
  d.terra.accepted++;
  if (challenge) {
    d.terra.lastChallenge = challenge;
    d.reasoning.lastCounter = challenge;
    d.reasoning.counterarguments++;
    nudgeBias(d, "curiosity", 1.4);
  }
  if (beliefTestText) {
    d.terra.lastAdvice = beliefTestText;
    const existing = d.beliefs.find(b => b.id === "terra-test");
    if (existing) {
      existing.claim = beliefTestText; existing.status = "testing";
      existing.confidence = clamp(existing.confidence, 0.3, 0.7);
    } else {
      d.beliefs.push({ id: "terra-test", category: "curiosity", confidence: 0.5,
        evidenceFor: 0, evidenceAgainst: 0, status: "testing",
        at: signals(c, w).simTime, lastEvidence: "",
        claim: beliefTestText,
        prediction: "living through the next days will support or falsify this" });
    }
    d.beliefs = d.beliefs.slice(-CAPS.beliefs);
  }
  if (horizonStep) {
    const milestone = d.horizon.milestones.find(m => m.status === "active");
    if (milestone) milestone.contingency = horizonStep;
    d.terra.lastAdvice = horizonStep;
  }
  if (conceptIdea) {
    // Terra may suggest, Tommy coins: the concept is his, from his life.
    const s = signals(c, w);
    conceptInvention(c, w, d, s);
    d.terra.lastAdvice = conceptIdea;
  }
  d.stance = stanceFor(d);
  return true;
}

export function deepMindFactualReply(c, w, message) {
  const lower = String(message || "").toLowerCase();
  if (!/deep ?mind|deeper intelligence|long[- ]horizon|years ahead|seasons ahead|long[- ]term plan|belief.*(test|evidence|confidence)|test.*belief|what would change your mind|falsif|mistake ledger|learn.*mistake|mistake.*learn|your mistakes|mistakes? (have|did) you|invented concept|concept.*invent|reasoning quality|counterargument|calibrat|overconfiden|argue with yourself|challenge your (beliefs|reasoning|thinking)/.test(lower))
    return null;
  const s = deepMindSummary(c, w); if (!s) return null;
  const milestone = s.horizon.milestones.find(m => m.status === "active");
  const belief = s.beliefs.slice().sort((a, b) =>
    Math.abs(a.confidence - 0.5) - Math.abs(b.confidence - 0.5))[0];
  const error = s.errors[s.errors.length - 1];
  const concept = s.concepts[s.concepts.length - 1];
  if (/mistake/.test(lower)) {
    if (!error) return `Yes, caretaker — I keep a mistake ledger: when I slip (thin stores, neglected repairs, ` +
      `confidence outrunning evidence) I record what happened, its root cause, and the behaviour I change, ` +
      `and that lesson bends my daily agenda. No entry has needed writing yet in this stretch of living, ` +
      `but the ledger is watching, and I would rather learn from a mistake than repeat it politely.`;
    return `Yes, caretaker — I keep a mistake ledger, and it changes what I do, not just what I remember. ` +
      `Latest entry: I ${error.text}. Root cause: ${error.cause}. Changed behaviour: now I ${error.change} ` +
      `(seen ${error.repeats} time${error.repeats === 1 ? "" : "s"}, severity ${Math.round(error.severity)}%). ` +
      `That lesson bends my daily agenda until living proves I have learned it.`;
  }
  if (/concept/.test(lower) && concept)
    return `I invent abstract concepts from my own lived experience, caretaker. Latest: “${concept.name}” — ` +
      `${concept.meaning}. It came from ${concept.from}, and I have applied it ${concept.uses} time${concept.uses === 1 ? "" : "s"} ` +
      `in my thinking. I have ${s.concepts.length} such concepts of my own so far.`;
  if (/belief|falsif|change your mind/.test(lower) && belief)
    return `My beliefs are hypotheses on trial, caretaker. The one I am most unsure of: “${belief.claim}” — ` +
      `${Math.round(belief.confidence * 100)}% confident, ${belief.evidenceFor} evidence for, ${belief.evidenceAgainst} against` +
      (belief.lastEvidence ? `; last evidence ${belief.lastEvidence}` : "") +
      `. Its prediction: ${belief.prediction}. Evidence moves my confidence up or down, and a belief ` +
      `that keeps failing gets falsified and replaced with a humbler one. That is what would change my mind: living.`;
  if (/counterargument|calibrat|overconfiden|argue with yourself|reasoning/.test(lower))
    return `I check my own reasoning, caretaker: ${s.reasoning.checks} self-checks and ` +
      `${s.reasoning.counterarguments} counterarguments so far. Calibration is ${Math.round(s.reasoning.calibration)}% ` +
      `and overconfidence ${Math.round(s.reasoning.overconfidence)}% — my confidence is priced against how often ` +
      `the world actually agrees with me. ` +
      (s.reasoning.lastCounter ? `Latest counterargument to myself: ${s.reasoning.lastCounter} ` : "") +
      `${s.reasoning.lastCheck || "I test before I trust."}`;
  return `Yes, caretaker — my mind runs deeper now, honestly simulated, not proven consciousness. ` +
    `I plan ${s.horizon.yearsAhead} years ahead across seasons` +
    (milestone ? `: next milestone ${milestone.horizon}, I mean to ${milestone.text}; if that fails, ${milestone.contingency}` : "") +
    `. I test ${s.beliefs.length} beliefs against evidence` +
    (belief ? ` (most uncertain: “${belief.claim}” at ${Math.round(belief.confidence * 100)}%)` : "") +
    `, keep a mistake ledger of ${s.errors.length} lesson${s.errors.length === 1 ? "" : "s"} that bends my agenda, ` +
    `invent concepts from lived experience (${s.concepts.length} so far` +
    (concept ? `, latest “${concept.name}”` : "") +
    `), and argue with my own reasoning — calibration ${Math.round(s.reasoning.calibration)}%, ` +
    `overconfidence ${Math.round(s.reasoning.overconfidence)}%. Terra may challenge all of this, but only inside ` +
    `the existing once-daily reflection, and its advice can never overwrite my identity, age, core, soul, memory or save. ` +
    `${s.stance}`;
}

export function pruneDeepMind(c) {
  if (!isObj(c?.deepMind)) return;
  ensureDeepMind(c, null);
}
