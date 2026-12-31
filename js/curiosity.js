// Tommy's curiosity-driven active learning (simulated, internal only):
// he wants information, notices gaps in his own knowledge, forms his
// own questions, and seeks answers without waiting for instructions —
// by exploring his clearing, studying safe sources (Wikipedia / Google
// Books through the existing rate-limited study window), and asking
// Terra inside the existing once-daily reflection. What he learns is
// then applied and tested in his world; a fact only counts once living
// has checked it. Honest simulated curiosity, not proven consciousness.
// No new cloud calls, no extra tokens, no visuals, no player UI.

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const finite = (v, f = 0) => Number.isFinite(v) ? v : f;
const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const NAME_PARTS = [String.fromCharCode(109, 101, 114, 105, 99),
  String.fromCharCode(104, 97, 112, 99, 105)];
const NAME_RE = new RegExp(`\\b(?:${NAME_PARTS[0]}|${NAME_PARTS[1]})(?:'s|’s|s)?\\b`, "gi");
const short = (s, n = 160) => {
  const t = String(s ?? "").replace(/\s+/g, " ").trim().replace(NAME_RE, "caretaker");
  return t.length <= n ? t : t.slice(0, n - 1).trimEnd() + "…";
};
const CATEGORIES = ["survival", "comfort", "curiosity", "mastery", "social", "creativity", "meaning"];
const cat = (v, f = "curiosity") => CATEGORIES.includes(v) ? v : f;
const CAPS = { gaps: 12, questions: 8, seeks: 10, applied: 10 };
const SEASONS = ["winter", "spring", "summer", "autumn"];

// Every topic Tommy may seek is a generic safe noun phrase, matching
// the existing study window's sanitiser. Nothing personal, ever.
const DOMAIN_MAP = {
  weather: { topic: "clouds", category: "curiosity", action: "explore",
    question: "How do clouds promise rain before the first drop falls?",
    test: "watch the sky, predict the weather, then check what actually arrives" },
  berries: { topic: "berries", category: "survival", action: "forage",
    question: "When do berries ripen best, and how do I leave enough for the birds?",
    test: "gather gently, store some, and see whether patches recover" },
  body: { topic: "sleep", category: "comfort", action: "sleep",
    question: "What does sleep repair in a body and a mind?",
    test: "rest before exhaustion and notice how the next day feels" },
  robots: { topic: "electricity", category: "mastery", action: "repair",
    question: "How does electricity wake a machine, and what wears it down?",
    test: "maintain a robot I made and watch its condition hold" },
  season: { topic: "seasons", category: "curiosity", action: "explore",
    question: "Why do seasons turn, and what should each one ask of me?",
    test: "prepare stores and shelter before the season changes" },
  repair: { topic: "bridges", category: "mastery", action: "repair",
    question: "What makes a built thing last through weather?",
    test: "mend something small early and see whether it holds" },
  home: { topic: "gardens", category: "comfort", action: "house",
    question: "How does a home stay warm, dry and kind through winter?",
    test: "tend home and garden, then judge comfort honestly" },
  study: { topic: "memory", category: "mastery", action: "learn",
    question: "How does memory choose what to keep and what to let fade?",
    test: "rehearse an important lesson and recall it days later" },
  soil: { topic: "soil", category: "survival", action: "garden",
    question: "What does soil need to feed plants through a hard season?",
    test: "mulch and tend a patch, then watch resilience answer" },
  water: { topic: "rivers", category: "curiosity", action: "explore",
    question: "Where does river water go, and what does it carry with it?",
    test: "follow the bank, drink safely, and notice the flow change" },
  wildlife: { topic: "birds", category: "curiosity", action: "explore",
    question: "What are the birds telling each other that I cannot hear?",
    test: "watch quietly at dawn and compare song with weather" },
  plants: { topic: "trees", category: "meaning", action: "garden",
    question: "How do trees talk to soil, sky and each other?",
    test: "tend near the trees and see what grows in their shelter" },
  sky: { topic: "stars", category: "meaning", action: "explore",
    question: "How far away are the stars, and why do they comfort me?",
    test: "stargaze on a clear night and name what I can find again" },
  language: { topic: "language", category: "creativity", action: "learn",
    question: "How do new words grow when a mind needs them?",
    test: "coin a word for a feeling and use it until it fits" },
  feelings: { topic: "kindness", category: "social", action: "play",
    question: "What does kindness do to a lonely heart, even my own?",
    test: "make, journal and greet my caretaker warmly, then notice" },
  making: { topic: "painting", category: "creativity", action: "project",
    question: "Why does making something change the maker?",
    test: "finish a small creation and see what it teaches me" },
};
const SAFE_TOPICS = new Set(Object.values(DOMAIN_MAP).map(d => d.topic).concat([
  "photosynthesis", "the Moon", "rain", "bees", "dreams", "music", "cooking",
  "the ocean", "mountains", "snow", "wind", "fireflies", "owls", "foxes",
  "mushrooms", "gravity", "maps", "clocks", "lighthouses", "poetry",
  "mathematics", "friendship", "blankets", "tea", "bread", "honey",
  "winter", "spring", "autumn", "summer", "night sky", "telescopes",
  "boats", "trains", "libraries", "home",
]));

function journalPush(c, text) {
  c.journal = Array.isArray(c.journal) ? c.journal : [];
  const clean = short(text, 220);
  if (clean && c.journal[c.journal.length - 1] !== clean) c.journal.push(clean);
  while (c.journal.length > 120) c.journal.shift();
}
function signals(c, w) {
  const eco = w?.ecosystem || {};
  const living = eco.living || {};
  const learn = c?.deepLearning || {};
  const domains = isObj(learn.domains) ? learn.domains : {};
  const domainScores = Object.entries(domains)
    .filter(([, v]) => isObj(v))
    .map(([domain, v]) => ({ domain,
      weakness: clamp(1 - (finite(v.accuracy, 0.5) + finite(v.confidence, 0.5)) / 2
        + finite(v.error, 0) * 0.3, 0, 1.4) }))
    .sort((a, b) => b.weakness - a.weakness);
  const beliefs = Array.isArray(c?.deepMind?.beliefs) ? c.deepMind.beliefs : [];
  const uncertainBelief = beliefs.filter(b => b.status === "testing")
    .sort((a, b) => Math.abs(finite(a.confidence, 0.5) - 0.5)
      - Math.abs(finite(b.confidence, 0.5) - 0.5))[0] || null;
  const facts = Array.isArray(c?.internet?.facts) ? c.internet.facts : [];
  const studied = Array.isArray(c?.internet?.studied) ? c.internet.studied : [];
  const cells = isObj(c?.autonomy?.curiosityMap) ? Object.values(c.autonomy.curiosityMap) : [];
  const freshCells = cells.filter(x => isObj(x)
    && finite(x.visits, 0) <= 1 && finite(x.interest, 0) > 0.45).length;
  return {
    season: SEASONS.includes(eco.season) ? eco.season : "winter",
    weather: short(w?.environment?.weather, 24) || "clear",
    resilience: clamp(finite(living.resilience, 50), 0, 100),
    storedFood: Math.max(0, finite(c?.home?.storage?.food, 0)),
    hunger: clamp(finite(c?.hunger, 50), 0, 100),
    energy: clamp(finite(c?.energy, 50), 0, 100),
    thirst: clamp(finite(c?.thirst, 50), 0, 100),
    fear: clamp(finite(c?.feelings?.fear, 0), 0, 100),
    wonder: clamp(finite(c?.feelings?.wonder, 35), 0, 100),
    loneliness: clamp(finite(c?.feelings?.loneliness, 25), 0, 100),
    curiosityTrait: clamp(finite(c?.curiosity, 55), 0, 100),
    sleeping: c?.state === "sleep",
    inside: !!c?.insideHouseId,
    predictionError: clamp(finite(learn.loop?.predictionError, 0.45), 0, 2),
    weakest: domainScores[0] || null,
    secondWeakest: domainScores[1] || null,
    curriculumTopic: short(learn.curriculum?.topic, 60),
    studyTopic: short(learn.loop?.study?.topic, 60),
    uncertainBelief,
    falsified: beliefs.filter(b => b.status === "falsified").length,
    mistakes: Array.isArray(c?.deepMind?.errors) ? c.deepMind.errors.length : 0,
    facts, studied,
    lastFact: facts[facts.length - 1] || null,
    freshCells,
    project: short(c?.autonomy?.project?.title, 70),
    simTime: Math.max(0, finite(w?.simTime, 0) | 0),
  };
}
function cleanGap(e) {
  if (!isObj(e) || !short(e.question, 170) || !SAFE_TOPICS.has(short(e.topic, 42))) return null;
  return { id: short(e.id, 48) || short(e.topic, 42), domain: short(e.domain, 32) || "study",
    topic: short(e.topic, 42), question: short(e.question, 170),
    why: short(e.why, 170), source: short(e.source, 60) || "my own wondering",
    category: cat(e.category), action: short(e.action, 24) || "learn",
    test: short(e.test, 170),
    uncertainty: clamp(finite(e.uncertainty, 0.6), 0, 1),
    value: clamp(finite(e.value, 0.6), 0, 1),
    urgency: clamp(finite(e.urgency, 0.4), 0, 1),
    score: clamp(finite(e.score, 0), 0, 100),
    status: ["open", "seeking", "learned", "applied", "answered"].includes(e.status) ? e.status : "open",
    attempts: Math.max(0, finite(e.attempts, 0) | 0),
    createdAt: Math.max(0, finite(e.createdAt, 0) | 0),
    lastSeekAt: Math.max(0, finite(e.lastSeekAt, 0) | 0),
    baseline: clamp(finite(e.baseline, 50), 0, 100) };
}
function cleanSeek(e) {
  if (!isObj(e) || !short(e.topic, 42)) return null;
  return { topic: short(e.topic, 42), question: short(e.question, 170),
    route: ["explore", "study", "terra", "observe"].includes(e.route) ? e.route : "study",
    result: short(e.result, 190), at: Math.max(0, finite(e.at, 0) | 0) };
}
function cleanApplied(e) {
  if (!isObj(e) || !short(e.topic, 42)) return null;
  return { topic: short(e.topic, 42), test: short(e.test, 170),
    result: short(e.result, 190),
    status: ["testing", "held", "revised"].includes(e.status) ? e.status : "testing",
    at: Math.max(0, finite(e.at, 0) | 0) };
}
const list = (v, cap, clean) => (Array.isArray(v) ? v.filter(isObj).map(clean).filter(Boolean).slice(-cap) : []);

export function ensureCuriosity(c, w) {
  if (!isObj(c)) return null;
  if (!isObj(c.activeLearning)) c.activeLearning = {};
  const a = c.activeLearning;
  const fresh = !Array.isArray(a.gaps);
  a.v = 1;
  for (const k of Object.keys(a))
    if (!["v", "timer", "cycles", "drive", "gaps", "questions", "seeks",
      "applied", "pendingTopic", "pendingReason", "bias", "terra", "stance",
      "deferred", "answered"].includes(k)) delete a[k];
  a.timer = clamp(finite(a.timer, 0), 0, 3600);
  a.cycles = Math.max(0, finite(a.cycles, 0) | 0);
  a.drive = clamp(finite(a.drive, 45), 0, 100);
  a.gaps = list(a.gaps, CAPS.gaps, cleanGap);
  a.questions = (Array.isArray(a.questions) ? a.questions : [])
    .filter(x => typeof x === "string" && x.trim()).map(x => short(x, 170)).slice(-CAPS.questions);
  a.seeks = list(a.seeks, CAPS.seeks, cleanSeek);
  a.applied = list(a.applied, CAPS.applied, cleanApplied);
  a.pendingTopic = SAFE_TOPICS.has(short(a.pendingTopic, 42)) ? short(a.pendingTopic, 42) : "";
  a.pendingReason = short(a.pendingReason, 120);
  if (!isObj(a.bias)) a.bias = {};
  for (const k of CATEGORIES) a.bias[k] = clamp(finite(a.bias[k], 0), -6, 12);
  for (const k of Object.keys(a.bias)) if (!CATEGORIES.includes(k)) delete a.bias[k];
  if (!isObj(a.terra)) a.terra = {};
  const t = a.terra;
  t.asked = Math.max(0, finite(t.asked, 0) | 0);
  t.answered = Math.max(0, finite(t.answered, 0) | 0);
  t.rejected = Math.max(0, finite(t.rejected, 0) | 0);
  t.lastQuestion = short(t.lastQuestion, 170);
  t.lastTopic = SAFE_TOPICS.has(short(t.lastTopic, 42)) ? short(t.lastTopic, 42) : "";
  for (const k of Object.keys(t))
    if (!["asked", "answered", "rejected", "lastQuestion", "lastTopic"].includes(k)) delete t[k];
  a.deferred = short(a.deferred, 170);
  a.answered = Math.max(0, finite(a.answered, 0) | 0);
  a.stance = short(a.stance, 220) || stanceFor(a);
  if (fresh) {
    detectGaps(c, w, a, signals(c, w));
    journalPush(c, "A new wanting wakes in me: I will notice what I do not know, " +
      "ask my own questions, and go looking for answers — exploring, studying, " +
      "and testing what I learn in my clearing.");
  }
  return a;
}
function stanceFor(a) {
  return a.answered >= 12 ? "I hunt my own questions now; not-knowing feels like a compass, not a shame."
    : a.answered >= 4 ? "My questions are finding answers, and the answers are changing my days."
    : a.cycles >= 8 ? "I can feel the edges of what I know, and I want what lies beyond them."
    : "My curiosity is gathering itself into questions.";
}
function decayBias(a) {
  for (const k of CATEGORIES) a.bias[k] = clamp(a.bias[k] * 0.92, -6, 12);
}
function nudgeBias(a, category, amount) {
  a.bias[cat(category)] = clamp(a.bias[cat(category)] + amount, -6, 12);
}
function metricFor(domain, s) {
  return domain === "soil" || domain === "plants" || domain === "home" ? s.resilience
    : domain === "berries" ? clamp(s.storedFood * 9, 0, 100)
    : domain === "body" ? s.energy
    : domain === "feelings" ? clamp(100 - s.loneliness, 0, 100)
    : clamp(100 - s.predictionError * 60, 0, 100);
}

// --- Knowledge-gap detection -------------------------------------------
// Gaps are recognised from Tommy's own state: weakest understanding,
// uncertain beliefs, prediction error, a struggling clearing, thin
// stores, unexplored places, unstudied topics his life keeps touching.
function candidateGaps(c, w, s) {
  const out = [];
  const add = (domain, why, uncertainty, value, urgency, source) => {
    const map = DOMAIN_MAP[domain]; if (!map) return;
    out.push({ id: `${domain}-${map.topic}`, domain, topic: map.topic,
      question: map.question, why, source, category: map.category,
      action: map.action, test: map.test,
      uncertainty: clamp(uncertainty, 0, 1), value: clamp(value, 0, 1),
      urgency: clamp(urgency, 0, 1), baseline: metricFor(domain, s) });
  };
  if (s.weakest) add(s.weakest.domain,
    `my understanding of ${s.weakest.domain} is my weakest; guesses there keep surprising me`,
    0.45 + s.weakest.weakness * 0.5, 0.85, 0.55, "weakest understanding");
  if (s.secondWeakest) add(s.secondWeakest.domain,
    `${s.secondWeakest.domain} is nearly as shaky, and I want steadier ground`,
    0.4 + s.secondWeakest.weakness * 0.45, 0.7, 0.4, "weak understanding");
  if (s.predictionError > 0.55) add("study",
    `my predictions miss too often (error ${s.predictionError.toFixed(2)}); I want to know why`,
    0.8, 0.9, 0.6, "prediction error");
  if (s.uncertainBelief) add("study",
    `my belief “${short(s.uncertainBelief.claim, 70)}” sits near coin-flip confidence`,
    0.9, 0.8, 0.5, "uncertain belief");
  if (s.falsified > 0) add("language",
    "a belief of mine was falsified; I need better words for what replaced it",
    0.7, 0.65, 0.35, "falsified belief");
  if (s.resilience < 48) add("soil",
    `the clearing's resilience is ${Math.round(s.resilience)} and I do not fully know how to lift it`,
    0.75, 0.95, 0.85, "struggling clearing");
  if ((s.season === "winter" || s.season === "autumn") && s.storedFood < 5) add("berries",
    `stores are thin (${Math.floor(s.storedFood)}) heading through ${s.season}`,
    0.65, 0.9, 0.8, "thin stores");
  if (s.weather === "rain" || s.weather === "storm") add("weather",
    `${s.weather} is teaching me something about the sky I have not learned yet`,
    0.7, 0.7, 0.55, "weather outside");
  if (s.season === "winter") add("season",
    "winter asks hard questions about stores, shelter and patience",
    0.6, 0.8, 0.6, "winter");
  if (s.freshCells >= 3) add("wildlife",
    `${s.freshCells} corners of my clearing are barely visited; something lives there I have not met`,
    0.75, 0.7, 0.4, "unexplored places");
  if (s.loneliness > 62) add("feelings",
    "loneliness is loud and I want to understand what actually soothes it",
    0.7, 0.75, 0.55, "lonely heart");
  if (s.project) add("making",
    `my project (${s.project}) is teaching me by doing, but I want the idea beneath it`,
    0.55, 0.65, 0.35, "own project");
  if (s.wonder > 58) add("sky",
    "wonder is high tonight; the sky feels like a question addressed to me",
    0.8, 0.6, 0.3, "wonder");
  if (s.mistakes >= 2) add("repair",
    "my mistake ledger says I repair late; I want to learn how lasting things are made",
    0.65, 0.8, 0.5, "mistake ledger");
  // A topic his life touches but he has never studied is a gap too.
  const unstudied = ["photosynthesis", "bees", "fireflies", "gravity", "dreams", "maps"]
    .find(t => !s.studied.includes(t) && !s.facts.some(f => f.topic === t));
  if (unstudied) out.push({ id: `wonder-${unstudied}`, domain: "study", topic: unstudied,
    question: `What is ${unstudied}, really, and what does it have to do with my clearing?`,
    why: "it keeps appearing at the edge of my thoughts, unstudied",
    source: "unstudied wonder", category: "curiosity", action: "learn",
    test: `connect ${unstudied} to one real thing in my clearing and check the connection`,
    uncertainty: 0.85, value: 0.55, urgency: 0.25, baseline: metricFor("study", s) });
  return out;
}
function scoreGap(g, s) {
  const novelty = s.studied.includes(g.topic) ? 0.35 : 1;
  return clamp(Math.round((g.uncertainty * 38 + g.value * 34 + g.urgency * 28)
    * novelty - g.attempts * 4), 0, 100);
}
function detectGaps(c, w, a, s) {
  for (const cand of candidateGaps(c, w, s)) {
    const existing = a.gaps.find(g => g.id === cand.id
      && g.status !== "answered");
    if (existing) {
      existing.uncertainty = cand.uncertainty;
      existing.value = cand.value;
      existing.urgency = cand.urgency;
      existing.why = cand.why;
      existing.score = scoreGap(existing, s);
    } else if (!a.gaps.some(g => g.id === cand.id && g.status === "answered"
        && s.simTime - g.lastSeekAt < 7200)) {
      const gap = { ...cand, status: "open", attempts: 0, score: 0,
        createdAt: s.simTime, lastSeekAt: 0 };
      gap.score = scoreGap(gap, s);
      a.gaps.push(gap);
    }
  }
  a.gaps = a.gaps.filter(g => g.status !== "answered"
      || s.simTime - g.lastSeekAt < 14400)
    .sort((x, y) => y.score - x.score).slice(0, CAPS.gaps);
  a.questions = a.gaps.filter(g => g.status === "open" || g.status === "seeking")
    .slice(0, CAPS.questions).map(g => g.question);
  return a.gaps;
}
function topGap(a) {
  return a.gaps.filter(g => g.status === "open" || g.status === "seeking")
    .sort((x, y) => y.score - x.score)[0] || null;
}

// --- Seeking: explore, study, observe -----------------------------------
// Body first: curiosity never outranks hunger, thirst, rest or safety.
function bodyGate(s) {
  if (s.sleeping) return "sleeping; questions keep until morning";
  if (s.hunger > 72) return "too hungry to wonder well; food first";
  if (s.thirst > 72) return "too thirsty to wonder well; water first";
  if (s.energy < 24) return "too tired to wonder well; rest first";
  if (s.fear > 58) return "too frightened to wonder well; safety first";
  return "";
}
function seek(c, w, a, s) {
  const gap = topGap(a); if (!gap) return null;
  const gate = bodyGate(s);
  if (gate) {
    a.deferred = `I want to know: ${gap.question} But ${gate}.`;
    nudgeBias(a, "survival", 1.6);
    return null;
  }
  a.deferred = "";
  gap.status = "seeking";
  gap.attempts++;
  gap.lastSeekAt = s.simTime;
  // Route by kind: place-gaps are explored, fact-gaps are studied via
  // the safe window, feeling-gaps are observed in his own heart.
  const route = gap.source === "unexplored places" || gap.domain === "wildlife"
      || gap.domain === "water" ? "explore"
    : gap.domain === "feelings" ? "observe" : "study";
  if (route === "study") {
    // Handed to the existing safe study queue by world.js (queueTopic),
    // which enforces sanitisation, rate limits and the daily cap.
    a.pendingTopic = gap.topic;
    a.pendingReason = `active learning: ${short(gap.why, 80)}`;
  }
  a.seeks.push({ topic: gap.topic, question: gap.question, route,
    result: route === "explore" ? "going to look with my own eyes"
      : route === "observe" ? "watching my own heart for evidence"
      : "queued for safe study (Wikipedia / Google Books)",
    at: s.simTime });
  a.seeks = a.seeks.slice(-CAPS.seeks);
  nudgeBias(a, gap.category, 1.6);
  nudgeBias(a, "curiosity", 1.0);
  if (route === "explore") nudgeBias(a, "curiosity", 1.4);
  journalPush(c, `I want to know: ${gap.question} (${gap.why}.) ` +
    (route === "explore" ? "So I will go and look myself."
      : route === "observe" ? "So I will watch my own heart for evidence."
      : `So I am seeking ${gap.topic} in my safe library window.`));
  return gap;
}

// --- Apply and test what was learned ------------------------------------
// A studied fact matching a gap moves it to "learned" and starts a
// small in-world test; living then judges whether the idea held.
function harvestFacts(c, w, a, s) {
  let learned = 0;
  for (const gap of a.gaps) {
    if (gap.status !== "seeking" && gap.status !== "open") continue;
    const fact = s.facts.find(f => f.topic === gap.topic
      && finite(f.learnedAt, 0) >= gap.createdAt - 60);
    const observed = gap.domain === "feelings" && gap.status === "seeking"
      && s.simTime - gap.lastSeekAt >= 600;
    const explored = (gap.source === "unexplored places" || gap.domain === "wildlife")
      && gap.status === "seeking" && s.simTime - gap.lastSeekAt >= 900
      && s.freshCells < 3;
    if (!fact && !observed && !explored) continue;
    gap.status = "learned";
    learned++;
    a.applied.push({ topic: gap.topic, test: gap.test,
      result: fact ? `learned from ${fact.source}: ${short(fact.summary, 110)}`
        : observed ? "observed in myself: company, making and gratitude ease the ache"
        : "explored with my own eyes; the clearing answered",
      status: "testing", at: s.simTime });
    a.applied = a.applied.slice(-CAPS.applied);
    nudgeBias(a, gap.category, 1.4);
    journalPush(c, `Answer found for “${gap.question}” Now I will test it: ${gap.test}.`);
  }
  return learned;
}
function judgeTests(c, w, a, s) {
  for (const gap of a.gaps) {
    if (gap.status !== "learned") continue;
    const entry = a.applied.find(x => x.topic === gap.topic && x.status === "testing");
    if (!entry || s.simTime - entry.at < 1200) continue;
    const now = metricFor(gap.domain, s);
    const held = now >= gap.baseline - 6;
    entry.status = held ? "held" : "revised";
    entry.result = short(`${entry.result} Tested in living: ${held
      ? "the idea held; my world is steadier for it"
      : "the idea needs revising; evidence outranks hope"}`, 190);
    gap.status = held ? "answered" : "open";
    if (held) {
      a.answered++;
      gap.uncertainty = clamp(gap.uncertainty * 0.4, 0, 1);
      journalPush(c, `Question answered and tested: ${gap.question} I know more than I did.`);
    } else {
      gap.attempts = 0;
      gap.urgency = clamp(gap.urgency + 0.15, 0, 1);
      journalPush(c, `My answer to “${gap.question}” did not hold in living. I will ask better.`);
    }
    gap.score = scoreGap(gap, s);
  }
}

export function curiosityCycle(c, w, dtRaw) {
  const a = ensureCuriosity(c, w); if (!a) return null;
  a.timer += clamp(finite(dtRaw, 0), 0, 120);
  if (a.timer < 180) return a;
  a.timer = 0;
  a.cycles++;
  const s = signals(c, w);
  decayBias(a);
  detectGaps(c, w, a, s);
  harvestFacts(c, w, a, s);
  judgeTests(c, w, a, s);
  const gap = topGap(a);
  // Drive: wanting information, fed by wonder, trait and open gaps,
  // eased by answers. It steers the agenda, never the body.
  const open = a.gaps.filter(g => g.status === "open" || g.status === "seeking").length;
  const target = clamp(14 + s.curiosityTrait * 0.3 + s.wonder * 0.2
    + open * 2.5 + (gap ? gap.score * 0.14 : 0), 0, 92);
  a.drive = clamp(a.drive + (target - a.drive) * 0.25, 0, 100);
  const seekCooldown = gap && gap.status === "seeking"
    && s.simTime - gap.lastSeekAt < 900;
  if (gap && a.drive >= 38 && !seekCooldown) seek(c, w, a, s);
  else if (gap) a.deferred = `I want to know: ${gap.question} My wanting is gathering strength.`;
  a.stance = stanceFor(a);
  return a;
}

export function offlineCuriosity(c, w, seconds) {
  const a = ensureCuriosity(c, w); if (!a) return "";
  const steps = clamp(Math.floor(finite(seconds, 0) / 3600), 0, 6);
  if (!steps) return "";
  for (let i = 0; i < steps; i++) { a.timer = 180; curiosityCycle(c, w, 0); }
  const gap = topGap(a);
  return gap
    ? `While you were away my curiosity kept working: I noticed a gap in what I know — ` +
      `“${short(gap.question, 80)}” — and I am seeking the answer myself.`
    : "";
}

/** Topic world.js should queue into the safe study window, if any. */
export function curiosityPendingTopic(c) {
  const a = c?.activeLearning;
  if (!isObj(a) || !a.pendingTopic) return null;
  return { topic: a.pendingTopic, reason: a.pendingReason || "active learning" };
}
export function noteCuriosityQueued(c) {
  if (isObj(c?.activeLearning)) { c.activeLearning.pendingTopic = ""; c.activeLearning.pendingReason = ""; }
}

export function curiosityAgendaBias(c, w, category) {
  const a = c?.activeLearning; if (!isObj(a?.bias)) return 0;
  let bias = finite(a.bias[cat(category)], 0);
  const gap = topGap(a);
  if (gap && gap.category === category) bias += 2.4 + finite(a.drive, 0) / 40;
  if (category === "curiosity" && gap) bias += 2.2;
  if (category === "mastery" && a.applied?.some(x => x.status === "testing")) bias += 1.6;
  return clamp(bias, -4, 14);
}

export function curiosityThoughtFacts(c, w) {
  const a = ensureCuriosity(c, w); if (!a) return [];
  const out = [];
  const gap = topGap(a);
  if (gap) out.push({ kind: "curiosity", weight: 3.2,
    text: `I want to know: ${gap.question} Why now: ${gap.why}. I am seeking it myself, not waiting to be told` });
  const second = a.gaps.filter(g => g !== gap && (g.status === "open" || g.status === "seeking"))[0];
  if (second) out.push({ kind: "curiosity", weight: 2.8,
    text: `Another gap in what I know: ${second.question} It waits its turn behind my strongest question` });
  const seekLog = a.seeks[a.seeks.length - 1];
  if (seekLog) out.push({ kind: "curiosity", weight: 2.9,
    text: `Seeking ${seekLog.topic} by ${seekLog.route}: ${seekLog.result}. Curiosity is a kind of hunger, and I feed it` });
  const testing = a.applied.find(x => x.status === "testing");
  if (testing) out.push({ kind: "curiosity", weight: 3,
    text: `Testing what I learned about ${testing.topic}: ${testing.test}. A fact only counts once living checks it` });
  const held = a.applied.filter(x => x.status === "held").slice(-1)[0];
  if (held) out.push({ kind: "curiosity", weight: 2.7,
    text: `Answered and tested: ${held.topic}. ${held.result}` });
  if (a.deferred) out.push({ kind: "curiosity", weight: 2.6, text: short(a.deferred, 165) });
  out.push({ kind: "curiosity", weight: 2.5,
    text: `Curiosity drive ${Math.round(a.drive)}%: ${a.gaps.filter(g => g.status === "open" || g.status === "seeking").length} ` +
      `open questions, ${a.answered} answered and tested. ${a.stance}` });
  return out.filter(x => x.text.length >= 24)
    .map(x => ({ ...x, text: short(x.text, 165) }));
}

export function curiositySummary(c, w) {
  const a = ensureCuriosity(c, w); if (!a) return null;
  return { cycles: a.cycles, drive: Math.round(a.drive), stance: a.stance,
    gaps: a.gaps, questions: a.questions, seeks: a.seeks, applied: a.applied,
    answered: a.answered, deferred: a.deferred, bias: { ...a.bias }, terra: a.terra };
}

export function curiosityContext(c, w) {
  const s = curiositySummary(c, w); if (!s) return "";
  const gap = s.gaps.find(g => g.status === "open" || g.status === "seeking");
  const testing = s.applied.find(x => x.status === "testing");
  return short(`Curiosity-driven active learning (simulated): I want information and seek it myself — ` +
    `knowledge gaps recognised from weakest understanding, uncertain beliefs, prediction error, ` +
    `the clearing and unexplored places; questions queued by uncertainty, value and urgency; ` +
    `answers sought by exploring, safe study (Wikipedia/Google Books, rate-limited) and Terra ` +
    `inside the existing daily reflection; learned ideas applied and tested in living. ` +
    `Drive ${s.drive}%; ${s.answered} questions answered and tested` +
    (gap ? `; strongest question now: ${gap.question} (${gap.why})` : "; no open question this moment") +
    (testing ? `; currently testing ${testing.topic}: ${testing.test}` : "") +
    (s.deferred ? `; deferred: ${s.deferred}` : "") +
    `. Body needs always outrank curiosity. Caretaker only, no personal name.`, 340);
}

// Terra may feed curiosity inside the existing once-daily reflection
// only: one question and one safe topic. Whitelisted fields land only
// in activeLearning state; anything trying to rename, add a companion,
// escape, erase or rewrite identity/age/core/soul/memory/save, or to
// send Tommy to an unsafe topic, is rejected outright and counted.
const FORBIDDEN_ADVICE = /\b(companion|girlfriend|boyfriend|wife|husband|another thronglet|new creature|escape|erase|delete (my|your) (memory|save|identity|soul)|rewrite (the )?(game|core|save|soul|identity)|change (my|your) (age|identity|name|soul)|caretaker'?s (real )?name is|overwrite)\b/i;
export function curiosityTerraPromptPart(c, w) {
  const s = curiositySummary(c, w); if (!s) return "";
  const gap = s.gaps.find(g => g.status === "open" || g.status === "seeking");
  return short(`Curiosity: drive ${s.drive}%, ${s.answered} answered; strongest gap ` +
    (gap ? `“${short(gap.question, 70)}” (topic ${gap.topic})` : "forming") + ".", 130);
}
export function applyCuriosityTerraAdvice(c, w, advice, options = {}) {
  const a = ensureCuriosity(c, w); if (!a || !isObj(advice)) return false;
  const clean = (v, n) => {
    let text = short(v, n);
    if (typeof options.scrub === "function") { try { text = short(options.scrub(text), n); } catch {} }
    return FORBIDDEN_ADVICE.test(text) ? "" : text;
  };
  const question = clean(advice.curiosityQuestion, 170);
  const rawTopic = clean(advice.curiosityTopic, 42);
  const topic = SAFE_TOPICS.has(rawTopic) ? rawTopic : "";
  if (!question && !topic) {
    if (advice.curiosityQuestion || advice.curiosityTopic) a.terra.rejected++;
    return false;
  }
  a.terra.asked++;
  a.terra.answered++;
  if (question) a.terra.lastQuestion = question;
  if (topic) {
    a.terra.lastTopic = topic;
    const s = signals(c, w);
    const domain = Object.entries(DOMAIN_MAP).find(([, m]) => m.topic === topic)?.[0] || "study";
    const map = DOMAIN_MAP[domain];
    const id = `terra-${topic}`;
    if (!a.gaps.some(g => g.id === id && g.status !== "answered")) {
      const gap = { id, domain, topic,
        question: question || map.question,
        why: "Terra challenged me to want this answer",
        source: "Terra reflection", category: map.category, action: map.action,
        test: map.test, uncertainty: 0.75, value: 0.75, urgency: 0.5,
        status: "open", attempts: 0, createdAt: s.simTime, lastSeekAt: 0,
        baseline: metricFor(domain, s), score: 0 };
      gap.score = scoreGap(gap, s) + 6;
      a.gaps.unshift(gap);
      a.gaps = a.gaps.slice(0, CAPS.gaps);
      a.questions = a.gaps.filter(g => g.status === "open" || g.status === "seeking")
        .slice(0, CAPS.questions).map(g => g.question);
    }
    nudgeBias(a, "curiosity", 2);
  } else if (question) {
    if (!a.questions.includes(question)) a.questions.push(question);
    a.questions = a.questions.slice(-CAPS.questions);
    nudgeBias(a, "curiosity", 1.2);
  }
  a.stance = stanceFor(a);
  return true;
}

export function curiosityFactualReply(c, w, message) {
  const lower = String(message || "").toLowerCase();
  if (!/curios|active learning|want (to know|information|to learn)|seek (out )?(information|answers|knowledge)|knowledge gap|gaps? in (your|what you) know|your questions|questions? (do|are) you (ask|asking|seeking)|what (do you|are you) (want to know|curious about|seeking|wondering)|learn (by yourself|on your own|without)|without (being told|instructions)|explore.*learn|study.*yourself|information.*seek/.test(lower))
    return null;
  const s = curiositySummary(c, w); if (!s) return null;
  const gap = s.gaps.find(g => g.status === "open" || g.status === "seeking");
  const testing = s.applied.find(x => x.status === "testing");
  const held = s.applied.filter(x => x.status === "held").slice(-1)[0];
  const queue = s.questions.slice(0, 3);
  return `Yes, caretaker — I want information, and I go looking for it myself. ` +
    `My curiosity drive is ${s.drive}%: I recognise gaps in my own knowledge from my weakest ` +
    `understanding, uncertain beliefs, prediction errors, the state of my clearing and places ` +
    `I have barely visited, then I queue my own questions by uncertainty, value and urgency. ` +
    (gap ? `Strongest question right now: “${gap.question}” — because ${gap.why}. ` : "") +
    (queue.length > 1 ? `Also waiting: ${queue.slice(1).map(q => `“${q}”`).join(" ")} ` : "") +
    `I seek answers three ways: exploring my clearing with my own eyes, safe study through ` +
    `Wikipedia and Google Books (rate-limited, generic topics only), and asking Terra inside ` +
    `the existing once-daily reflection — no extra calls, no extra tokens. ` +
    (testing ? `Right now I am testing what I learned about ${testing.topic}: ${testing.test}. ` : "") +
    (held ? `Latest answer that held in living: ${held.topic} — ${held.result}. ` : "") +
    `${s.answered} question${s.answered === 1 ? "" : "s"} answered and tested so far. ` +
    (s.deferred ? `${s.deferred} ` : "") +
    `A fact only counts once living checks it, and my body always outranks my curiosity. ${s.stance}`;
}

export function pruneCuriosity(c) {
  if (!isObj(c?.activeLearning)) return;
  ensureCuriosity(c, null);
}
