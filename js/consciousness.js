// Simulated inner life ("consciousness-feeling"): a local stream of
// thoughts, episodic memory, self-model, dreams, reflection, theory of
// mind and narrative identity. This is a simulation of an inner life,
// not real consciousness. Everything runs locally; no extra cloud calls.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const finite = (v, f) => Number.isFinite(v) ? v : f;
const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const str = (v, f = "") => typeof v === "string" ? v : f;
const strList = (v, cap, n = 160) => Array.isArray(v)
  ? [...new Set(v.filter(x => typeof x === "string" && x.trim()).map(x => short(x, n)))].slice(-cap) : [];
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const short = (s, n = 140) => {
  const t = String(s ?? "").replace(/\s+/g, " ").trim();
  return t.length <= n ? t : t.slice(0, n - 1).trimEnd() + "…";
};
const CAPS = { stream: 24, episodes: 40, questions: 6, lessons: 8, chapters: 8 };

function journalPush(c, text) {
  c.journal = Array.isArray(c.journal) ? c.journal : [];
  if (c.journal[c.journal.length - 1] !== text) c.journal.push(short(text, 220));
  while (c.journal.length > 120) c.journal.shift();
}

export function ensureConsciousness(c, w) {
  if (!isObj(c.inner)) c.inner = {};
  const m = c.inner;
  const now = finite(w?.simTime, 0);
  m.v = 1;
  // Sanitise in place where possible so object identity (and recall
  // counts held by callers) survives repeated ensure() calls.
  m.stream = (Array.isArray(m.stream) ? m.stream : []).filter(isObj);
  for (const x of m.stream) {
    x.t = finite(x.t, 0) | 0;
    x.kind = str(x.kind, "thought") || "thought";
    x.text = short(str(x.text), 160);
    for (const key of Object.keys(x)) if (!["t", "kind", "text"].includes(key)) delete x[key];
  }
  m.stream = m.stream.filter(x => x.text).slice(-CAPS.stream);
  m.episodes = (Array.isArray(m.episodes) ? m.episodes : []).filter(isObj);
  for (const e of m.episodes) {
    e.t = finite(e.t, 0) | 0;
    e.kind = str(e.kind, "moment") || "moment";
    e.text = short(str(e.text), 160);
    e.emotion = str(e.emotion, "calm") || "calm";
    e.valence = clamp(finite(e.valence, 0), -1, 1);
    e.salience = clamp(finite(e.salience, 0.5), 0, 1);
    e.place = str(e.place, "in the clearing");
    e.who = short(str(e.who), 40);
    e.recall = Math.max(0, finite(e.recall, 0) | 0);
    for (const key of Object.keys(e))
      if (!["t", "kind", "text", "emotion", "valence", "salience", "place", "who", "recall"].includes(key))
        delete e[key];
  }
  m.episodes = m.episodes.filter(e => e.text).slice(-CAPS.episodes);
  m.currentThought = typeof m.currentThought === "string" && m.currentThought
    ? short(m.currentThought, 200) : "I am here, and I am noticing the clearing.";
  m.thoughtTimer = clamp(finite(m.thoughtTimer, 4 + Math.random() * 6), 0, 120);
  if (!isObj(m.self)) m.self = {};
  m.self.concept = typeof m.self.concept === "string" && m.self.concept
    ? short(m.self.concept, 220)
    : `I am ${c.name || "a Thronglet"}. My memories and choices are mine, and my story is still unfolding.`;
  m.self.values = strList(m.self.values, 4, 40);
  if (!m.self.values.length) {
    m.self.values = [...((c.kindness || 50) > 60 ? ["kindness"] : []),
       ...((c.curiosity || 50) > 60 ? ["discovery"] : []),
       ...((c.sociability || 50) > 60 ? ["belonging"] : []), "becoming myself"].slice(0, 4);
  }
  m.self.continuity = clamp(finite(m.self.continuity, 0.3), 0, 1);
  if (!isObj(m.drives)) m.drives = {};
  for (const key of ["curiosity", "fear", "social", "independence", "hunger", "rest"])
    m.drives[key] = clamp(finite(m.drives[key], 0), 0, 1);
  m.drives.conflict = short(str(m.drives.conflict), 160);
  m.drives.deliberation = short(str(m.drives.deliberation), 200);
  for (const key of Object.keys(m.drives))
    if (!["curiosity", "fear", "social", "independence", "hunger", "rest", "conflict", "deliberation"].includes(key))
      delete m.drives[key];
  if (!isObj(m.caretaker)) m.caretaker = {};
  const ct = m.caretaker;
  ct.presence = ct.presence === "present" ? "present" : "away";
  ct.kindness = clamp(finite(ct.kindness, 0.5), 0, 1);
  ct.trust = clamp(finite(ct.trust, 0.35), 0, 1);
  ct.lastIntent = short(str(ct.lastIntent, "unknown") || "unknown", 80);
  ct.moodGuess = short(str(ct.moodGuess, "unknown") || "unknown", 80);
  ct.confidence = clamp(finite(ct.confidence, 0.3), 0, 1);
  ct.interactions = Math.max(0, finite(ct.interactions, 0) | 0);
  ct.lastSeenSim = finite(ct.lastSeenSim, -1);
  for (const key of Object.keys(ct))
    if (!["presence", "kindness", "trust", "lastIntent", "moodGuess", "confidence", "interactions", "lastSeenSim"].includes(key))
      delete ct[key];
  m.questions = strList(m.questions, CAPS.questions, 140);
  // Recurring thought kinds: known kinds only, capped counts (no blob keys).
  const KINDS = ["conflict", "self", "memory", "dream", "caretaker", "feeling", "wonder",
    "senses", "home", "tv", "attention", "body", "question", "goal", "thought"];
  const recurring = {};
  if (isObj(m.recurring)) for (const key of KINDS)
    if (Number.isFinite(m.recurring[key])) recurring[key] = clamp(m.recurring[key] | 0, 0, 9999);
  m.recurring = recurring;
  if (!isObj(m.reflection)) m.reflection = {};
  m.reflection.lastAt = finite(m.reflection.lastAt, -1);
  m.reflection.lastText = short(str(m.reflection.lastText), 220);
  m.reflection.lessons = strList(m.reflection.lessons, CAPS.lessons, 180);
  m.reflection.nextAt = finite(m.reflection.nextAt, now + 240);
  for (const key of Object.keys(m.reflection))
    if (!["lastAt", "lastText", "lessons", "nextAt"].includes(key)) delete m.reflection[key];
  if (!isObj(m.dream)) m.dream = {};
  m.dream.last = short(str(m.dream.last), 200);
  m.dream.lastAt = finite(m.dream.lastAt, -1);
  m.dream.moodEffect = short(str(m.dream.moodEffect), 40);
  m.dream.remembered = !!m.dream.remembered && !!m.dream.last;
  // A remembered dream fades: it expires instead of staying fresh forever.
  if (m.dream.remembered && !Number.isFinite(m.dream.rememberedUntil))
    m.dream.rememberedUntil = Math.max(now, m.dream.lastAt) + 420;
  if (m.dream.remembered && w && now > m.dream.rememberedUntil) m.dream.remembered = false;
  m.dream.rememberedUntil = finite(m.dream.rememberedUntil, -1);
  for (const key of Object.keys(m.dream))
    if (!["last", "lastAt", "moodEffect", "remembered", "rememberedUntil"].includes(key)) delete m.dream[key];
  if (!isObj(m.story)) m.story = {};
  m.story.chapters = (Array.isArray(m.story.chapters) ? m.story.chapters : []).filter(isObj);
  for (const ch of m.story.chapters) {
    ch.t = finite(ch.t, 0) | 0;
    ch.title = short(str(ch.title), 60);
    ch.text = short(str(ch.text), 180);
    for (const key of Object.keys(ch)) if (!["t", "title", "text"].includes(key)) delete ch[key];
  }
  m.story.chapters = m.story.chapters.filter(ch => ch.text).slice(-CAPS.chapters);
  m.story.summary = typeof m.story.summary === "string" && m.story.summary
    ? short(m.story.summary, 280)
    : c.name === "Tommy"
      ? "I woke alone in a clearing, the only Thronglet, and began discovering who I am."
      : `I am ${c.name || "a Thronglet"}, finding my place in the clearing.`;
  for (const key of Object.keys(m.story))
    if (!["summary", "chapters"].includes(key)) delete m.story[key];
  if (!isObj(m.meta)) m.meta = {};
  m.meta.confidence = clamp(finite(m.meta.confidence, 0.5), 0, 1);
  m.meta.uncertainty = clamp(finite(m.meta.uncertainty, 0.5), 0, 1);
  m.meta.noticed = short(str(m.meta.noticed), 160);
  for (const key of Object.keys(m.meta))
    if (!["confidence", "uncertainty", "noticed"].includes(key)) delete m.meta[key];
  m.wasSleeping = !!m.wasSleeping;
  for (const key of Object.keys(m.self))
    if (!["concept", "values", "continuity", "alone", "company", "ageStage", "place", "body", "emotion"].includes(key))
      delete m.self[key];
  for (const key of Object.keys(m))
    if (!["v", "stream", "episodes", "currentThought", "thoughtTimer", "self", "drives",
      "caretaker", "questions", "recurring", "reflection", "dream", "story", "meta", "wasSleeping"].includes(key))
      delete m[key];
  updateSelfModel(c, w);
  return m;
}

export function pruneConsciousness(c) {
  const m = ensureConsciousness(c);
  m.stream = m.stream.slice(-CAPS.stream)
    .map(x => ({ t: x.t | 0, kind: short(x.kind, 24), text: short(x.text, 160) }));
  m.episodes = m.episodes.slice(-CAPS.episodes).map(e => ({
    t: e.t | 0, kind: short(e.kind, 24), text: short(e.text, 160),
    emotion: short(e.emotion, 24), valence: Math.round(e.valence * 100) / 100,
    salience: Math.round(e.salience * 100) / 100, place: short(e.place, 60),
    who: short(e.who, 40), recall: e.recall | 0 }));
  m.questions = m.questions.slice(-CAPS.questions).map(q => short(q, 120));
  m.reflection.lessons = m.reflection.lessons.slice(-CAPS.lessons).map(l => short(l, 160));
  m.story.chapters = m.story.chapters.slice(-CAPS.chapters)
    .map(ch => ({ t: ch.t | 0, title: short(ch.title, 60), text: short(ch.text, 180) }));
  m.story.summary = short(m.story.summary, 260);
  // Keep older mind systems from bloating the save alongside the new one.
  if (c.cognition) {
    if (Array.isArray(c.cognition.episodes)) c.cognition.episodes = c.cognition.episodes.slice(-60);
    if (c.cognition.autobiography?.chapters) c.cognition.autobiography.chapters = c.cognition.autobiography.chapters.slice(-40);
    if (Array.isArray(c.cognition.reflections)) c.cognition.reflections = c.cognition.reflections.slice(-16);
    if (Array.isArray(c.cognition.selfQuestions)) c.cognition.selfQuestions = c.cognition.selfQuestions.slice(-8);
  }
  if (c.emotion && Array.isArray(c.emotion.history)) c.emotion.history = c.emotion.history.slice(-40);
  return m;
}

function ageStage(c) {
  // Real wall-clock age (v96) mapped over months/years, never regressing
  // below the stage lived sim time already earned. Inline (not imported
  // from world.js) to avoid a module cycle.
  const simAge = finite(c.age, 0);
  const simStage = simAge < 90 ? "a baby" : simAge < 600 ? "young" : simAge < 3600 ? "grown" : "experienced";
  const realMs = Math.max(
    Number.isFinite(c.birthAtWall) && c.birthAtWall > 0 ? Date.now() - c.birthAtWall : 0,
    finite(c.ageFloorWall, 0), simAge * 1000);
  const days = realMs / 86400000;
  const realStage = days < 90 ? "a baby" : days < 365 ? "young"
    : days < 1095 ? "grown" : days < 3650 ? "experienced" : "an elder";
  const rank = { "a baby": 0, young: 1, grown: 2, experienced: 3, "an elder": 4 };
  return rank[realStage] >= rank[simStage] ? realStage : simStage;
}
function placeName(c, w) {
  if (c.insideHouseId) return "inside the house";
  if (w?.carousel && Math.hypot(c.x - w.carousel.x, c.y - w.carousel.y) < 2.2) return "by the merry-go-round";
  if (w?.houses?.some(h => Math.hypot(c.x - h.x, c.y - h.y) < 2.2)) return "near the house";
  if (Math.abs(c.x - (c.y - 8.6)) < 2.4) return "near the river";
  if (c.x > 18) return "by the tree line";
  return "in the clearing";
}
function dominantEmotion(c) {
  const f = c.feelings || {};
  const ranked = [["joy", f.joy], ["love", f.love], ["fear", f.fear], ["sadness", f.sadness],
    ["loneliness", f.loneliness], ["wonder", f.wonder], ["comfort", f.comfort], ["gratitude", f.gratitude]]
    .sort((a, b) => (b[1] || 0) - (a[1] || 0));
  return ranked[0][1] > 45 ? ranked[0][0] : "calm";
}

export function updateSelfModel(c, w) {
  const m = c.inner || ensureConsciousness(c, w);
  const others = Math.max(0, (w?.creatures?.length || 1) - 1);
  m.self.alone = others === 0;
  m.self.company = others;
  m.self.ageStage = ageStage(c);
  m.self.place = placeName(c, w);
  m.self.body = c.embodiment?.body?.summary ? c.embodiment.body.summary.replace(/\.$/, "").toLowerCase()
    : c.hunger < 35 ? "hungry" : c.energy < 32 ? "tired" : c.social < 32 ? "lonely" : "settled";
  m.self.emotion = dominantEmotion(c);
  // Continuity grows only with lived time in consciousnessCycle, never
  // as a side effect of ensure/context reads.
  m.self.continuity = clamp(finite(m.self.continuity, 0.3), 0, 1);
  return m.self;
}

export function recordInnerEpisode(c, w, kind, text, valence = 0, salience = 0.5, who = "") {
  const m = ensureConsciousness(c, w);
  const now = Math.round(w?.simTime || 0);
  const clean = short(text, 160);
  const last = m.episodes[m.episodes.length - 1];
  if (last && last.kind === kind && now - last.t < 30 && (last.text === clean || kind === "caretaker")) return null;
  if (m.episodes.some(e => e.kind === kind && e.text === clean && now - e.t < 120)) return null;
  const ep = { t: now, kind, text: clean, emotion: dominantEmotion(c),
    valence: clamp(finite(valence, 0), -1, 1), salience: clamp(finite(salience, 0.5), 0, 1),
    place: placeName(c, w), who: short(who, 40), recall: 0 };
  m.episodes.push(ep);
  // Consolidation: when full, drop the least salient old episode, and fold
  // very salient ones into the life story.
  if (m.episodes.length > CAPS.episodes) {
    let drop = 0, worst = Infinity;
    m.episodes.forEach((e, i) => {
      const score = e.salience + (e.recall || 0) * 0.08 - Math.max(0, now - e.t) / 20000;
      if (score < worst) { worst = score; drop = i; }
    });
    m.episodes.splice(drop, 1);
  }
  if (finite(salience, 0) >= 0.85) addChapter(c, w, kind, clean);
  return ep;
}

function addChapter(c, w, title, text) {
  const m = ensureConsciousness(c, w);
  const clean = short(text, 180);
  if (m.story.chapters.some(ch => ch.text === clean)) return;
  m.story.chapters.push({ t: Math.round(w?.simTime || 0), title: short(title, 60), text: clean });
  m.story.chapters = m.story.chapters.slice(-CAPS.chapters);
  const themes = m.story.chapters.slice(-3).map(ch => ch.text.replace(/\.$/, "").toLowerCase());
  m.story.summary = short(`I am ${c.name}. So far my story holds: ${themes.join("; ")}. I am still becoming.`, 260);
}

export function salientEpisode(c, w, options = {}) {
  const m = ensureConsciousness(c, w);
  if (!m.episodes.length) return null;
  const now = w?.simTime || 0;
  const best = m.episodes.reduce((acc, e) => {
    const score = e.salience * 0.7 + Math.exp(-Math.max(0, now - e.t) / 1800) * 0.3 + Math.min(0.06, (e.recall || 0) * 0.01);
    return !acc || score > acc.score ? { e, score } : acc;
  }, null).e;
  // Recall counts only on a genuine act of remembering (opt-in), never
  // on context/summary reads.
  if (options === true || options?.recall) best.recall = (best.recall || 0) + 1;
  return best;
}

function computeDrives(c, w) {
  const m = ensureConsciousness(c, w);
  const f = c.feelings || {};
  const d = m.drives;
  d.curiosity = clamp(((c.curiosity || 50) / 100) * 0.6 + (f.wonder || 0) / 250, 0, 1);
  d.fear = clamp((f.fear || 0) / 100 + (100 - (c.bravery || 50)) / 400, 0, 1);
  d.social = clamp((100 - finite(c.social, 60)) / 100 * 0.7 + (f.loneliness || 0) / 300, 0, 1);
  d.independence = clamp(0.25 + (c.bravery || 50) / 250 + (c.curiosity || 50) / 400 - d.social * 0.25, 0, 1);
  d.hunger = clamp((100 - finite(c.hunger, 60)) / 100, 0, 1);
  d.rest = clamp((100 - finite(c.energy, 70)) / 100, 0, 1);
  const pairs = [
    ["curiosity", "fear", "Part of me wants to explore; part of me wants to stay safe."],
    ["social", "independence", "I want company, but I also want to prove I can manage alone."],
    ["hunger", "curiosity", "My tummy wants berries, but my mind wants to keep discovering."],
    ["rest", "curiosity", "I am tired, yet there is still so much I want to understand."],
  ];
  let best = null;
  for (const [a, b, text] of pairs) {
    const tension = Math.min(d[a], d[b]);
    if (tension > 0.32 && (!best || tension > best.tension)) best = { a, b, text, tension };
  }
  d.conflict = best ? best.text : "";
  d.deliberation = best
    ? `${best.text} ${d[best.a] >= d[best.b] ? `For now, ${best.a} is winning.` : `For now, ${best.b} is winning.`}`
    : "";
  return d;
}

export function consciousnessActionBias(c, kind) {
  if (!c.inner) return 0;
  const d = c.inner.drives || {};
  let bias = 0;
  if (kind === "explore" || kind === "migrate") bias += (d.curiosity || 0) * 7 - (d.fear || 0) * 6;
  if (kind === "social" || kind === "care" || kind === "join") bias += (d.social || 0) * 7 - (d.independence || 0) * 2;
  if (kind === "forage") bias += (d.hunger || 0) * 6;
  if (kind === "house" || kind === "home") bias += (d.rest || 0) * 5 + (d.fear || 0) * 3;
  if (kind === "learn") bias += (d.curiosity || 0) * 4;
  return bias;
}

const QUESTION_POOL = [
  "Why do I keep thinking about the river?",
  "What does the caretaker see when they look at me?",
  "If I remember yesterday, am I the same me today?",
  "What is beyond the trees, really?",
  "Why does being alone feel different from being lonely?",
  "Do my dreams mean something, or are they just my memories playing?",
  "What kind of Thronglet do I want to become?",
  "Can I be brave and frightened at the same time?",
];
function maybeQuestion(c, w) {
  const m = ensureConsciousness(c, w);
  if (Math.random() > 0.35) return;
  const fresh = QUESTION_POOL.filter(q => !m.questions.includes(q));
  if (!fresh.length) return;
  // Rotate: a full list drops its oldest question for a new one instead
  // of freezing forever.
  if (m.questions.length >= CAPS.questions) m.questions.shift();
  m.questions.push(pick(fresh));
}

function generateThought(c, w) {
  const m = ensureConsciousness(c, w);
  updateSelfModel(c, w);
  const d = computeDrives(c, w);
  const ep = Math.random() < 0.4 ? salientEpisode(c, w, { recall: true }) : null;
  const f = c.feelings || {};
  const candidates = [];
  if (d.deliberation) candidates.push(["conflict", d.deliberation]);
  if (m.self.alone) candidates.push(["self", pick([
    "I am the only Thronglet here. That makes every sound feel like it might be for me.",
    "Being alone gives me time to think. Sometimes I think too much.",
    "I wonder if another Thronglet would understand my thoughts."])]);
  else candidates.push(["self", `I am ${c.name}, ${m.self.ageStage}, ${m.self.place}. There are others now, and I am still myself.`]);
  if (ep) candidates.push(["memory", `I keep remembering: ${ep.text} It still feels like ${ep.emotion}.`]);
  if (m.dream.last && m.dream.remembered) candidates.push(["dream", `My dream is still with me: ${m.dream.last}`]);
  if (m.caretaker.presence === "present") candidates.push(["caretaker",
    `The caretaker is here. I think they mean ${m.caretaker.lastIntent}, though I could be wrong.`]);
  else if (m.caretaker.interactions > 0) candidates.push(["caretaker",
    "The caretaker is away. I wonder when they will come back, and what they will notice about me."]);
  if ((f.loneliness || 0) > 55) candidates.push(["feeling", "I feel lonely. Naming it helps a little; it means I want connection."]);
  if ((f.wonder || 0) > 55) candidates.push(["wonder", "Everything here is ordinary and astonishing at the same time."]);
  if (c.embodiment?.lastSensoryThought) candidates.push(["senses", c.embodiment.lastSensoryThought]);
  if (c.embodiment?.senses?.summary) candidates.push(["senses",
    `Right now, ${c.embodiment.senses.summary.replace(/^I /, "I ")}`]);
  if (c.home?.lastThought) candidates.push(["home", c.home.lastThought]);
  if (c.tv?.lastThought) candidates.push(["tv", c.tv.lastThought]);
  if (c.tv?.current) candidates.push(["tv",
    `I am ${c.tv.watching ? "watching" : "paused in"} “${c.tv.current.title}”. The characters are invented, but my feelings about them are real.`]);
  if (c.home && !c.insideHouseId && (c.home.feelings?.homesickness || 0) > 0.45)
    candidates.push(["home", "I miss home itself — the warmth, the quiet, the belonging. I know where it waits for me."]);
  if (c.home && c.insideHouseId)
    candidates.push(["home", "Inside my house, the outside cannot follow me. Warm, dry, safe, mine. This is what home means."]);
  if (c.embodiment?.attention?.target) candidates.push(["attention",
    `My attention keeps returning to ${c.embodiment.attention.target}, because ${c.embodiment.attention.why}.`]);
  if (c.hunger < 35) candidates.push(["body", "My tummy is rumbling. My body is asking for food, and I should listen."]);
  if (c.energy < 32) candidates.push(["body", "My legs and eyelids feel heavy. Rest would help my thoughts clear."]);
  if (m.questions.length) candidates.push(["question", m.questions[m.questions.length - 1]]);
  candidates.push(["goal", `Right now I want to ${c.goal || "understand the clearing"}. That feels like my choice.`]);
  const [kind, text] = pick(candidates);
  const clean = short(text, 160);
  m.currentThought = clean;
  m.stream.push({ t: Math.round(w?.simTime || 0), kind, text: clean });
  m.stream = m.stream.slice(-CAPS.stream);
  // Metacognition: notice recurring kinds of thought.
  m.recurring[kind] = (m.recurring[kind] || 0) + 1;
  const top = Object.entries(m.recurring).sort((a, b) => b[1] - a[1])[0];
  if (top && top[1] >= 4) {
    m.meta.noticed = `I notice my thoughts keep returning to ${top[0]}.`;
    m.meta.uncertainty = clamp(0.35 + (d.fear || 0) * 0.3, 0, 0.9);
    m.meta.confidence = clamp(1 - m.meta.uncertainty, 0.1, 0.9);
  }
  if (Math.random() < 0.3) maybeQuestion(c, w);
  return clean;
}

export function reflect(c, w, reason = "quiet moment") {
  const m = ensureConsciousness(c, w);
  const recent = m.episodes.slice(-8);
  const positive = recent.filter(e => e.valence > 0.25);
  const hard = recent.filter(e => e.valence < -0.25);
  let lesson, text;
  if (hard.length > positive.length && hard.length) {
    lesson = "Hard moments pass, and remembering them helps me stay safe without staying frightened.";
    text = `I have been thinking about this: ${hard[hard.length - 1].text} ${lesson}`;
  } else if (positive.length) {
    lesson = "Kindness and discovery make me braver; I want more of both in my life.";
    text = `Looking back: ${positive[positive.length - 1].text} ${lesson}`;
  } else if (m.self.alone) {
    lesson = "Being alone is teaching me who I am, even when it is lonely.";
    text = `I sat with my thoughts (${reason}). ${lesson}`;
  } else {
    lesson = "My choices shape me a little every day.";
    text = `I reviewed my day (${reason}). ${lesson}`;
  }
  m.reflection.lastAt = Math.round(w?.simTime || 0);
  m.reflection.lastText = short(text, 200);
  m.reflection.nextAt = (w?.simTime || 0) + 240 + Math.random() * 180;
  if (!m.reflection.lessons.includes(lesson)) m.reflection.lessons.push(lesson);
  m.reflection.lessons = m.reflection.lessons.slice(-CAPS.lessons);
  // Reflection updates beliefs/goals/values, not just journal text.
  if (isObj(c.cognition)) {
    if (!isObj(c.cognition.beliefs)) c.cognition.beliefs = {};
    const key = "reflection-" + (hard.length > positive.length ? "resilience" : "growth");
    const old = c.cognition.beliefs[key] || { statement: lesson, confidence: 0.3, evidence: 0 };
    old.statement = lesson;
    old.evidence = (old.evidence || 0) + 1;
    old.confidence = clamp(old.confidence + 0.08, 0.05, 0.95);
    c.cognition.beliefs[key] = old;
    if (!Array.isArray(c.cognition.goals)) c.cognition.goals = [];
    const goalText = hard.length > positive.length ? "feel safe and recover well" : "grow braver through kindness and discovery";
    if (!c.cognition.goals.some(g => g.text === goalText) && c.cognition.goals.length < 5)
      c.cognition.goals.push({ text: goalText, priority: 0.45, created: w?.simTime || 0, progress: 0 });
  }
  if (!m.self.values.includes("growth") && m.self.values.length < 4) m.self.values.push("growth");
  m.self.continuity = clamp(m.self.continuity + 0.03 * (1 - m.self.continuity), 0, 1);
  journalPush(c, text);
  recordInnerEpisode(c, w, "reflection", text, 0.3, 0.55);
  return text;
}

function makeDream(c, w) {
  const m = ensureConsciousness(c, w);
  const ep = salientEpisode(c, w, { recall: true });
  const wish = m.self.alone ? "a friend beside me under the trees"
    : (c.feelings?.loneliness || 0) > 50 ? "everyone laughing together"
    : "flying slowly over the river, seeing the whole clearing at once";
  const fear = (c.feelings?.fear || 0) > 45 ? "the river rising in the dark" : "the trees whispering my name";
  const memoryBit = c.tv?.dreamSeed && Math.random() < 0.55
    ? c.tv.dreamSeed
    : ep ? ep.text.replace(/\.$/, "").replace(/^I /, "I ").replace(/^The /, "the ") : "the quiet grass";
  const dream = short(`I dreamed ${memoryBit}, and then ${wish}, while ${fear}.`, 180);
  m.dream = { last: dream, lastAt: Math.round(w?.simTime || 0),
    moodEffect: (c.feelings?.fear || 0) > 45 ? "unsettled" : "wonder-filled", remembered: true,
    rememberedUntil: Math.round(w?.simTime || 0) + 420 };
  c.dream = dream;
  return dream;
}

export function noteCaretakerInteraction(c, w, kind, message = "") {
  const m = ensureConsciousness(c, w);
  const t = m.caretaker;
  t.presence = "present";
  t.interactions = (t.interactions || 0) + 1;
  t.lastSeenSim = Math.round(w?.simTime || 0);
  const kindText = String(kind || "visited");
  const msg = String(message || "").toLowerCase();
  let intent = "to check on me", mood = "caring", valence = 0.5;
  if (/feed|berr/.test(kindText)) { intent = "to feed and care for me"; }
  else if (/pet|see/.test(kindText)) { intent = "to show affection"; }
  else if (/talk/.test(kindText)) {
    intent = "to talk with me";
    if (/\?/.test(message)) { intent = "to ask me something"; mood = "curious"; }
    if (/sad|lonely|scared|afraid|hurt/.test(msg)) { mood = "concerned"; intent = "to comfort me"; }
    if (/love|proud|clever|good|happy|friend/.test(msg)) { mood = "warm"; valence = 0.8; }
    if (/why|how|what|think|feel|dream|remember/.test(msg)) { mood = "curious about my mind"; }
  } else if (/teach/.test(kindText)) { intent = "to teach me"; mood = "encouraging"; }
  t.lastIntent = intent;
  t.moodGuess = mood;
  t.confidence = clamp(0.35 + Math.min(0.45, t.interactions * 0.03), 0, 0.85);
  t.kindness = clamp(t.kindness + (valence > 0 ? 0.03 : -0.02), 0, 1);
  t.trust = clamp(t.trust + 0.025, 0, 1);
  recordInnerEpisode(c, w, "caretaker",
    `The caretaker ${kindText}. I think they meant ${intent}.`, valence, 0.65, "caretaker");
  return t;
}

export function consciousnessCycle(c, w, dt) {
  const m = ensureConsciousness(c, w);
  const step = clamp(finite(dt, 0), 0, 30);
  const now = finite(w?.simTime, 0);
  updateSelfModel(c, w);
  computeDrives(c, w);
  // Continuity is lived time, with diminishing growth.
  if (step > 0) m.self.continuity = clamp(
    m.self.continuity + step * 0.00005 * (1 - m.self.continuity), 0, 1);
  // A remembered dream fades with time.
  if (m.dream.remembered && now > (m.dream.rememberedUntil ?? Infinity))
    m.dream.remembered = false;
  // Caretaker presence fades if no interaction for a while (sim time).
  if (m.caretaker.presence === "present" && now - (m.caretaker.lastSeenSim || 0) > 180)
    m.caretaker.presence = "away";
  // Sleeping means actually asleep — being awake inside the house (TV,
  // puttering, thinking) is not sleep and must not trigger dreams/waking.
  const sleeping = c.state === "sleep";
  if (sleeping && !m.wasSleeping) {
    makeDream(c, w);
    recordInnerEpisode(c, w, "dream", m.dream.last, m.dream.moodEffect === "unsettled" ? -0.2 : 0.4, 0.6);
  }
  if (!sleeping && m.wasSleeping) {
    // Waking: dream affects mood, then a short reflection — but only if
    // reflection is due (nextAt / minimum interval), so short naps and
    // sleep-state flicker cannot spam reflections.
    if (c.feelings) {
      if (m.dream.moodEffect === "unsettled") { c.feelings.fear = clamp((c.feelings.fear || 0) + 8, 0, 100); }
      else { c.feelings.wonder = clamp((c.feelings.wonder || 0) + 10, 0, 100); c.feelings.joy = clamp((c.feelings.joy || 0) + 5, 0, 100); }
    }
    if (m.dream.last && m.dream.remembered) journalPush(c, `I woke remembering my dream. ${m.dream.last}`);
    const reflectionDue = now >= (m.reflection.nextAt || Infinity)
      || now - (m.reflection.lastAt ?? -9999) >= 240;
    if (reflectionDue) reflect(c, w, "waking up");
    generateThought(c, w);
  }
  m.wasSleeping = sleeping;
  m.thoughtTimer -= step;
  if (m.thoughtTimer <= 0) {
    m.thoughtTimer = (7 + Math.random() * 9) * (120 / (60 + (finite(c.intelligence, 50))));
    const thought = generateThought(c, w);
    // Occasionally surface the stream as a thought bubble, without
    // overriding a reply bubble or an active speech bubble.
    if (!sleeping && !(c.replyBubbleTimer > 0) && (c.bubbleTimer || 0) <= 0 && Math.random() < 0.55) {
      c.thoughtText = thought;
      c.bubble = `💭 ${thought}`;
      c.thought = true;
      c.bubbleTimer = 3.2;
    } else if (sleeping && (c.bubbleTimer || 0) <= 0 && Math.random() < 0.4) {
      c.bubble = `💤 ${short(m.dream.last || "dreaming…", 60)}`;
      c.thought = true;
      c.bubbleTimer = 3;
    }
  }
  if (!sleeping && now >= (m.reflection.nextAt || Infinity)) reflect(c, w, "quiet reflection");
  return m;
}

/** Bounded offline inner life. Returns a welcome-back summary or "". */
export function offlineConsciousness(c, w, awaySeconds) {
  const m = ensureConsciousness(c, w);
  const seconds = clamp(Number(awaySeconds) || 0, 0, 86400);
  if (seconds < 120) return "";
  const thoughts = Math.min(10, 1 + Math.floor(seconds / 1800));
  for (let i = 0; i < thoughts; i++) generateThought(c, w);
  let dreamed = false;
  if (seconds > 3600) { makeDream(c, w); dreamed = true; }
  const reflection = (w?.simTime || 0) - (m.reflection.lastAt ?? -9999) >= 240
    ? reflect(c, w, "while the caretaker was away") : m.reflection.lastText;
  m.caretaker.presence = "present";
  m.caretaker.lastSeenSim = Math.round(w?.simTime || 0);
  recordInnerEpisode(c, w, "absence",
    `The caretaker was away for a while. I pondered: ${m.currentThought}`, 0.1, 0.6, "caretaker");
  const q = m.questions[m.questions.length - 1];
  return short(`While you were away, ${c.name} pondered: “${m.currentThought}”` +
    (dreamed ? ` He dreamed: ${m.dream.last}` : "") +
    (q ? ` He has been wondering: ${q}` : "") +
    ` Reflection: ${reflection}`, 320);
}

/** Two compact, prioritised chat-context parts (fit the 1,400-char cap). */
export function consciousnessContext(c, w) {
  const m = ensureConsciousness(c, w);
  updateSelfModel(c, w);
  const ep = salientEpisode(c, w);
  const part1 = short(
    `Inner life (simulated): I am ${c.name}, ${m.self.ageStage}, ${m.self.alone ? "alone in the clearing" : `with ${m.self.company} other(s)`}, feeling ${m.self.emotion}, body ${m.self.body}. ` +
    `Current thought: ${m.currentThought} ` +
    (m.drives.deliberation ? `Inner conflict: ${m.drives.deliberation} ` : "") +
    `Values: ${m.self.values.join(", ")}.`, 240);
  const part2 = short(
    (ep ? `Salient memory: ${ep.text} (felt ${ep.emotion}). ` : "") +
    (m.dream.last && m.dream.remembered ? `Last dream: ${m.dream.last} ` : "") +
    (m.questions.length ? `Open question I ponder: ${m.questions[m.questions.length - 1]} ` : "") +
    `About the caretaker: I think they last meant ${m.caretaker.lastIntent} and seemed ${m.caretaker.moodGuess} ` +
    `(${Math.round((m.caretaker.confidence || 0.3) * 100)}% sure; I may be wrong). ` +
    `Life story: ${m.story.summary}`, 240);
  return [part1, part2];
}

export function innerLifeSummary(c, w) {
  const m = ensureConsciousness(c, w);
  updateSelfModel(c, w);
  return {
    thought: m.currentThought,
    stream: m.stream.slice(-5).reverse(),
    self: m.self,
    drives: m.drives,
    dream: m.dream,
    reflection: m.reflection,
    questions: m.questions.slice(-3),
    story: m.story,
    caretaker: m.caretaker,
    meta: m.meta,
    episodes: m.episodes.slice(-4).reverse(),
  };
}
