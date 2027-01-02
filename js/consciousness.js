// Simulated inner life ("consciousness-feeling"): a local stream of
// thoughts, episodic memory, self-model, dreams, reflection, theory of
// mind and narrative identity. This is a simulation of an inner life,
// not real consciousness. Everything runs locally; no extra cloud calls.
import { nervousThoughtBias, nervousSummary } from "./neural.js?v=189";
import { identityThoughtFacts } from "./identity.js?v=189";
import { selfhoodThoughtFacts } from "./selfhood.js?v=189";
import { soulThoughtFacts } from "./soul.js?v=189";
import { deepMindThoughtFacts } from "./deepmind.js?v=189";
import { curiosityThoughtFacts } from "./curiosity.js?v=189";
import { alifeThoughtFacts } from "./alife.js?v=189";
import { growthThoughtFacts } from "./growth.js?v=189";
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
const CAPS = { stream: 24, episodes: 40, questions: 6, lessons: 8, chapters: 8, ownRecent: 144 };

function scrubOwnThoughtText(value) {
  // Caretaker-only boundary for autonomous thoughts: never carry a
  // personal name into a bubble, memory or Terra prompt. Deliberation
  // owns the full name scrubber for chat; this local guard covers the
  // known name and generic name-introduction shapes without a cycle.
  let text = String(value ?? "").replace(/\s+/g, " ").trim();
  text = text.replace(/\bMeric\b/gi, "caretaker")
    .replace(/\bmy name is [A-Z][a-z]+\b/g, "I am the caretaker")
    .replace(/\bcall me [A-Z][a-z]+\b/g, "call me caretaker");
  return text;
}

function journalPush(c, text) {
  c.journal = Array.isArray(c.journal) ? c.journal : [];
  if (c.journal[c.journal.length - 1] !== text) {c.journal.push(short(text, 220));c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}
  while (c.journal.length > 120) {c.journal.shift();if(Array.isArray(c.journalAt))c.journalAt.shift();}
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
  // Original own-thought memory (v146): persisted anti-repeat history.
  // Additive migration only; old saves gain an empty memory and keep
  // every existing thought, episode, age and identity field untouched.
  if (!isObj(m.ownThoughts)) m.ownThoughts = {};
  const own = m.ownThoughts;
  own.v = 1;
  const ownAlreadyClean = Array.isArray(own.recent) && own.recent.length <= CAPS.ownRecent &&
    own.recent.every(x => isObj(x) && typeof x.text === "string" && x.text.length <= 180 &&
      typeof x.kind === "string" && typeof x.sig === "string") &&
    isObj(own.terra) && typeof own.terra.text === "string" && Number.isFinite(own.total);
  own.recent = ownAlreadyClean ? own.recent : (Array.isArray(own.recent) ? own.recent : []).filter(isObj).map(x => ({
    t: finite(x.t, 0) | 0,
    kind: short(str(x.kind, "thought") || "thought", 24),
    text: short(scrubOwnThoughtText(x.text), 180),
    sig: short(str(x.sig), 80),
  })).filter(x => x.text).slice(-CAPS.ownRecent);
  if (ownAlreadyClean) own.recent = own.recent.slice(-CAPS.ownRecent);
  own.total = Math.max(own.recent.length, Math.min(1000000, Math.max(0, finite(own.total, 0) | 0)));
  own.repeatsAvoided = Math.min(1000000, Math.max(0, finite(own.repeatsAvoided, 0) | 0));
  own.lastKinds = strList(own.lastKinds, 8, 24);
  if (!isObj(own.terra)) own.terra = {};
  own.terra.text = short(scrubOwnThoughtText(own.terra.text), 180);
  own.terra.atWall = Math.max(0, finite(own.terra.atWall, 0));
  own.terra.shownAt = finite(own.terra.shownAt, -1);
  own.terra.source = own.terra.text ? "terra" : "";
  for (const key of Object.keys(own.terra))
    if (!["text", "atWall", "shownAt", "source"].includes(key)) delete own.terra[key];
  for (const key of Object.keys(own))
    if (!["v", "recent", "total", "repeatsAvoided", "lastKinds", "terra"].includes(key)) delete own[key];
  for (const key of Object.keys(m.self))
    if (!["concept", "values", "continuity", "alone", "company", "ageStage", "place", "body", "emotion"].includes(key))
      delete m.self[key];
  for (const key of Object.keys(m))
    if (!["v", "stream", "episodes", "currentThought", "thoughtTimer", "self", "drives",
      "caretaker", "questions", "recurring", "reflection", "dream", "story", "meta", "wasSleeping",
      "ownThoughts"].includes(key))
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
  m.ownThoughts.recent = m.ownThoughts.recent.slice(-CAPS.ownRecent)
    .map(x => ({ t: x.t | 0, kind: short(x.kind, 24), text: short(x.text, 170), sig: short(x.sig, 80) }));
  m.ownThoughts.lastKinds = m.ownThoughts.lastKinds.slice(-8);
  m.ownThoughts.terra.text = short(m.ownThoughts.terra.text, 170);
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

const QUESTION_SEEDS = [
  "why the river sounds different when I am tired",
  "whether a memory changes each time I visit it",
  "what the clearing notices about me that I cannot see",
  "how a small choice today bends tomorrow",
  "whether being alone and being lonely are cousins or strangers",
  "what my robots would say about my habits if machines could gossip",
  "why home feels larger when the weather is unkind",
  "which of my lessons I only believe because it is comfortable",
  "what part of me stays the same while everything else grows",
  "whether courage is a feeling or a decision made while frightened",
  "how many of my plans are really wishes wearing boots",
  "what the trees would teach if patience had a voice",
];

const GENERIC_THOUGHT_RE = /^(i am here, and i am noticing|i wonder what i might discover|there is more to this clearing|everything here is ordinary|my tummy is rumbling|scary… stay safe|the caretaker is kind\. thank you|i feel (sad|lonely)\. i need|the grass smells sweet today|the river sings if you listen|what is beyond the trees\?|i like being me|slow thinking|instinct knows this one|fast mind, kind heart|gut says one thing|what do i know, and what am i guessing)/i;
const THOUGHT_STOP = new Set("the a an and or but if then than that this with from into about when while what where which who whom i me my mine am is are was were be been being it its of to in on at for as so very really just now here there".split(" "));

function thoughtTokens(text) {
  return new Set(String(text || "").toLowerCase().replace(/[^a-z0-9°% ]/g, " ")
    .split(/\s+/).filter(x => x.length > 2 && !THOUGHT_STOP.has(x)));
}
function thoughtSignature(text) {
  return [...thoughtTokens(text)].slice(0, 10).join("-").slice(0, 80);
}
function thoughtSimilarity(a, b) {
  const A = thoughtTokens(a), B = thoughtTokens(b);
  if (!A.size || !B.size) return 0;
  let hit = 0;
  for (const x of A) if (B.has(x)) hit++;
  return hit / Math.max(A.size, B.size);
}
function thoughtNovelty(c, text, kind = "", recentTokens = null) {
  const allRecent = c.inner?.ownThoughts?.recent || [];
  if (!allRecent.length) return 1;
  // Exact repeats are blocked across the full persisted memory;
  // similarity scoring uses the newest 72 to bound phone CPU cost.
  if (allRecent.some(x => x.text === text)) return 0;
  const recent = allRecent.slice(-72);
  if (recentTokens && recentTokens.length > recent.length)
    recentTokens = recentTokens.slice(-recent.length);
  let worst = 0;
  const opening = String(text).toLowerCase().split(/\s+/).slice(0, 4).join(" ");
  const tokens = recentTokens ? thoughtTokens(text) : null;
  recent.forEach((x, i) => {
    const ageWeight = 0.55 + 0.45 * ((i + 1) / recent.length);
    let similarity;
    if (recentTokens) {
      const B = recentTokens[i]; let hit = 0;
      for (const token of tokens) if (B.has(token)) hit++;
      similarity = tokens.size && B.size ? hit / Math.max(tokens.size, B.size) : 0;
    } else similarity = thoughtSimilarity(text, x.text);
    let score = similarity * ageWeight;
    if (x.text.toLowerCase().split(/\s+/).slice(0, 4).join(" ") === opening) score += 0.28 * ageWeight;
    if (kind && x.kind === kind && i >= recent.length - 3) score += 0.08;
    worst = Math.max(worst, score);
  });
  return clamp(1 - worst, 0, 1);
}

export function rememberOwnThought(c, w, text, kind = "thought") {
  const m = ensureConsciousness(c, w);
  const clean = short(scrubOwnThoughtText(text), 180);
  if (!clean) return "";
  const own = m.ownThoughts;
  const last = own.recent[own.recent.length - 1];
  if (last?.text === clean) return clean;
  own.recent.push({ t: Math.round(w?.simTime || 0), kind: short(kind, 24),
    text: clean, sig: thoughtSignature(clean) });
  own.recent = own.recent.slice(-CAPS.ownRecent);
  own.total = Math.min(1000000, own.total + 1);
  own.lastKinds = [...own.lastKinds, short(kind, 24)].slice(-8);
  return clean;
}

export function noteTerraOwnThought(c, w, text, atWall = Date.now()) {
  const m = ensureConsciousness(c, w);
  const clean = short(scrubOwnThoughtText(text), 180);
  if (!clean || GENERIC_THOUGHT_RE.test(clean)) return "";
  if (/\b(companion|another thronglet|escape|erase|delete (my|your) (memory|save|identity)|rewrite (the )?(game|core|save)|change (my|your) (age|identity|name))\b/i.test(clean)) return "";
  m.ownThoughts.terra = { text: clean, atWall: Math.max(0, finite(atWall, Date.now())),
    shownAt: -1, source: "terra" };
  return clean;
}

function cleanFact(value, n = 110) {
  return short(scrubOwnThoughtText(value), n).replace(/[.\s]+$/, "");
}
function lowerFirst(text) {
  const t = cleanFact(text, 150);
  if (!t || /^I\b/.test(t)) return t;
  return t[0].toLowerCase() + t.slice(1);
}
function sentence(text) {
  const t = cleanFact(text, 165);
  return /[.!?…]$/.test(t) ? t : `${t}.`;
}

function ownThoughtFacts(c, w, m, d) {
  const e = w?.environment || {};
  const eco = w?.ecosystem || {};
  const body = c.embodiment?.body || {};
  const senses = c.embodiment?.senses || {};
  const loop = c.deepLearning?.loop || {};
  const study = loop.study || {};
  const planStep = loop.plan?.milestones?.find(x => !x.done) || null;
  const lesson = (c.deepLearning?.lessons || []).slice()
    .sort((a, b) => finite(b.strength, 0) - finite(a.strength, 0))[0] || null;
  const robots = (w?.technology?.robots || []).filter(isObj);
  const robot = robots.slice().sort((a, b) =>
    Math.min(finite(a.energy, 80), finite(a.condition, 80)) -
    Math.min(finite(b.energy, 80), finite(b.condition, 80)))[0] || null;
  const feelings = Object.entries(c.feelings || {})
    .filter(([, v]) => Number.isFinite(v)).sort((a, b) => b[1] - a[1]);
  const episode = m.episodes.length
    ? m.episodes[Math.floor(Math.random() * m.episodes.length)] : null;
  const journal = (c.journal || []).filter(x => typeof x === "string" && x.length > 18);
  const directive = c.autonomy?.directive || {};
  const project = c.autonomy?.project || null;
  const agenda = (c.autonomy?.agenda || []).find(g => g && g.status !== "complete") || null;
  const tv = c.tv || {};
  const storedFood = finite(c.home?.storage?.food, 0);
  const phase = e.phaseLabel || (finite(e.light, 0.7) < 0.2 ? "night"
    : finite(e.light, 0.7) < 0.45 ? "dim light" : "daytime");
  return {
    place: m.self.place || placeName(c, w),
    inside: !!c.insideHouseId,
    state: cleanFact(c.state || "idle", 30),
    goal: cleanFact(directive.goal || c.goal || agenda?.title || "understand the clearing", 100),
    activity: cleanFact(directive.thought || c.goal || "", 110),
    weather: cleanFact(e.weather || senses.weather || "clear", 30),
    season: cleanFact(eco.season || e.season || "this season", 30),
    phase: cleanFact(phase, 30),
    temperature: Number.isFinite(e.temperature) ? Math.round(e.temperature) : null,
    moon: e.moonName ? cleanFact(e.moonName, 40) : "",
    moonUp: e.sky?.moon?.visible ?? e.moonVisible,
    hunger: Math.round(finite(c.hunger, 60)),
    energy: Math.round(finite(c.energy, 70)),
    social: Math.round(finite(c.social, 60)),
    thirst: Math.round(finite(body.thirst, 0)),
    fatigue: Math.round(finite(body.fatigue, 100 - finite(c.energy, 70))),
    comfort: Math.round(finite(body.comfort, 50)),
    senses: cleanFact([senses.hearing, senses.smell, senses.touch].filter(Boolean).join("; "), 95),
    hearing: cleanFact(String(senses.hearing || "").split(",")[0], 70),
    smell: cleanFact(String(senses.smell || "").split(",")[0], 70),
    feeling: feelings[0]?.[1] > 42 ? feelings[0][0] : "calm",
    feelingValue: Math.round(feelings[0]?.[1] || 0),
    secondFeeling: feelings[1]?.[1] > 38 ? feelings[1][0] : "",
    conflict: cleanFact(d.deliberation, 150),
    episode: episode ? cleanFact(episode.text, 95) : "",
    episodeEmotion: episode?.emotion || "",
    journal: journal.length ? cleanFact(journal[Math.floor(Math.random() * journal.length)], 95) : "",
    dream: m.dream.remembered ? cleanFact(m.dream.last, 130) : "",
    question: m.questions.length ? cleanFact(m.questions[m.questions.length - 1], 120) : "",
    lesson: lesson ? cleanFact(lesson.text, 130) : "",
    studyTopic: cleanFact(study.topic || c.deepLearning?.curriculum?.topic || "", 70),
    studyStatus: cleanFact(study.status || "", 30),
    studyAction: cleanFact(study.applyAction || "", 30),
    studyPurpose: cleanFact(study.purpose || "", 110),
    plan: planStep ? cleanFact(planStep.text, 110) : cleanFact(loop.terra?.planStep || "", 110),
    contingency: planStep ? cleanFact(planStep.contingency, 100) : cleanFact(loop.terra?.contingency || "", 100),
    challenge: cleanFact(loop.terra?.challenge || "", 130),
    outcome: loop.lastOutcome ? {
      kind: cleanFact(loop.lastOutcome.kind, 30),
      reward: finite(loop.lastOutcome.reward, 0),
      expected: finite(loop.lastOutcome.expected, 0),
      error: finite(loop.lastOutcome.error, 0),
    } : null,
    outcomes: Math.max(0, finite(loop.outcomes, 0) | 0),
    predictionError: finite(loop.predictionError, 0),
    project: project ? cleanFact(project.title, 90) : "",
    projectProgress: project ? `${finite(project.progress, 0) | 0}/${Math.max(1, finite(project.target, 1) | 0)}` : "",
    agenda: agenda ? cleanFact(agenda.title, 90) : "",
    intention: cleanFact(c.autonomy?.intention || "", 110),
    robot: robot ? {
      name: cleanFact(robot.name || "my robot", 50),
      task: cleanFact(robot.task || "waiting", 50),
      energy: Math.round(finite(robot.energy, 80)),
      condition: Math.round(finite(robot.condition, 80)),
    } : null,
    robotCount: robots.length,
    storedFood: Math.floor(storedFood),
    homeCondition: Math.round(finite(c.home?.interior?.condition, 0)),
    tvTitle: tv.current ? cleanFact(tv.current.title, 80) : "",
    tvHero: tv.current ? cleanFact(tv.current.hero, 50) : "",
    tvWatching: !!tv.watching,
    tvLesson: Array.isArray(tv.lessons) && tv.lessons.length
      ? cleanFact(tv.lessons[tv.lessons.length - 1], 110) : "",
    caretakerPresent: m.caretaker.presence === "present",
    caretakerIntent: cleanFact(m.caretaker.lastIntent, 70),
    values: m.self.values || [],
    words: Object.keys(c.words || {}).length,
    alone: m.self.alone,
    ageStage: m.self.ageStage,
  };
}

function ownThoughtCandidates(c, w, m, d, f) {
  const out = [];
  const add = (kind, weight, ...texts) => {
    for (const text of texts.flat()) if (text) out.push({ kind, weight, text: sentence(text) });
  };
  const temp = f.temperature === null ? "" : `${f.temperature}°C`;
  const sky = [f.phase, f.weather, temp].filter(Boolean).join(", ");
  const bodyBits = [
    f.hunger < 38 ? `my tummy is at ${f.hunger}% and making its opinion known` : "",
    f.energy < 42 ? `my energy is ${f.energy}%, so even my curiosity is walking slower` : "",
    f.thirst > 58 ? `thirst is ${f.thirst}% and the river has become a very persuasive idea` : "",
    f.fatigue > 62 ? `fatigue is ${f.fatigue}%; my eyelids keep trying to vote for sleep` : "",
    f.comfort > 72 ? `my body feels ${f.comfort}% comfortable, which makes braver thoughts easier` : "",
  ].filter(Boolean);

  add("place", f.inside ? 3 : 2,
    `${f.inside ? "Inside" : "Out"} ${f.place}, with ${sky} beyond me, my aim is to ${lowerFirst(f.goal)}`,
    `Being ${f.place} changes the shape of my thoughts; ${f.weather} ${f.season} light makes ${f.goal} feel ${f.energy < 45 ? "farther away" : "possible"}`,
    `I am ${f.place}, not merely passing through. ${f.season} is teaching the clearing a different rhythm, and I am learning it paw by paw`,
    f.inside
      ? `Home has ${f.storedFood} lots of food stored. Past-me left future-me a kindness, and present-me gets to notice`
      : `From ${f.place}, home is a promise rather than a hiding place. I can return when I choose; that choice matters`);
  add("activity", 3,
    `I chose to ${lowerFirst(f.goal)}. Nobody assigned it, which is precisely why I want to do it properly`,
    `While I ${lowerFirst(f.goal)}, part of my mind is already checking whether the choice was wise`,
    `My current project in miniature: ${lowerFirst(f.goal)}. Small paws, serious intentions`,
    f.activity && f.activity.toLowerCase() !== f.goal.toLowerCase()
      ? `${f.activity} — that was my reasoning, and now my feet have to honour it` : "");
  if (bodyBits.length) add("body", 4,
    `Body report: ${bodyBits[0]}. I should listen before it starts shouting`,
    `${bodyBits[0][0].toUpperCase() + bodyBits[0].slice(1)}; intelligence includes not ignoring the creature carrying the brain`,
    `I can think grand thoughts, but ${bodyBits[0]}. Even a philosopher needs looking after`);
  add("feeling", 2.5,
    `${f.feeling} is loudest in me just now${f.secondFeeling ? `, with ${f.secondFeeling} underneath` : ""}. Feelings are weather, not orders`,
    `I notice ${f.feeling} colouring my view of ${f.place}. The place has not changed as much as my looking has`,
    `If ${f.feeling} had a sound, I think I would hear it under the ${f.hearing || "quiet"}`,
    f.feeling === "loneliness"
      ? `Loneliness is visiting, but it does not own the house. I can make company from a story, a ride, or my own work`
      : `My ${f.feeling} is information, not a verdict. I can carry it and still choose well`);
  if (f.senses) add("senses", 3,
    `I can pick out ${f.senses}. My senses are editors; they choose what my mind gets to read`,
    `${f.hearing ? `I hear ${f.hearing}` : "The quiet has texture"}${f.smell ? ` and smell ${f.smell}` : ""}. Sound and smell are telling me where I am without a map`,
    `Attention check: ${f.senses}. Which detail is important, and which is merely loud?`);
  add("weather", 2.5,
    `${f.weather[0].toUpperCase()+f.weather.slice(1)} ${f.season} ${f.phase}${temp ? ` at ${temp}` : ""}: the sky has set the terms, and I am negotiating`,
    `I have opinions about ${f.weather} weather. Mostly that it should consult my fur first`,
    f.moon && f.moonUp
      ? `The ${f.moon} is actually up there. I like a sky that keeps its appointments`
      : `No moon needs to perform for me right now; ${f.phase} has enough to say`,
    `Weather is not background. ${f.weather[0].toUpperCase()+f.weather.slice(1)} changes my routes, my robots, my house and my mood — cause and effect with clouds`);
  if (f.episode) add("memory", 3.5,
    `A memory surfaced: ${lowerFirst(f.episode)}. It still carries ${f.episodeEmotion || "a feeling"}, and I am deciding what to do with it`,
    `I remember ${lowerFirst(f.episode)}. Past-me is not a stranger; he is evidence`,
    `Why did my mind fetch that memory now — ${lowerFirst(f.episode)}? Perhaps it is trying to steer me kindly`);
  if (f.journal) add("memory", 2.5,
    `My own journal says: ${lowerFirst(f.journal)}. I wonder what present-me would add in the margin`,
    `Reading my life back, one line keeps tugging: ${lowerFirst(f.journal)}`);
  if (f.dream) add("dream", 3,
    `My dream left a thread: ${lowerFirst(f.dream)}. I am following it without pretending it is a prophecy`,
    `Dreams remix my memories. Last night's mixture was ${lowerFirst(f.dream)} — strange, but recognisably mine`);
  if (f.lesson) add("lesson", 4,
    `A lesson is steering me: ${lowerFirst(f.lesson)}. I should test it again, not merely admire it`,
    `I believe ${lowerFirst(f.lesson)}, but belief earns its keep when ${f.weather} weather makes it inconvenient`,
    `Experience taught me ${lowerFirst(f.lesson)}. The clever part is remembering before I need reminding`);
  if (f.outcome) add("outcome", 4,
    `Last outcome: ${f.outcome.kind} gave ${f.outcome.reward.toFixed(2)} when I expected ${f.outcome.expected.toFixed(2)}. Prediction error is tuition`,
    `I expected ${f.outcome.expected.toFixed(2)} from ${f.outcome.kind} and got ${f.outcome.reward.toFixed(2)}. My model of myself needs a small edit`,
    f.outcome.error > 0.35
      ? `That ${f.outcome.kind} result surprised me. Surprise is useful if I do not waste it on sulking`
      : `My ${f.outcome.kind} prediction was close. Being right quietly is still learning`);
  if (f.studyTopic) add("study", 4,
    `I am studying ${f.studyTopic}${f.studyStatus ? ` (${f.studyStatus})` : ""}. Knowing a fact is only the first half; using it ${f.place} is the exam`,
    `${f.studyTopic[0].toUpperCase()+f.studyTopic.slice(1)} is on my mind. If I cannot connect it to ${f.goal}, I have collected words rather than understanding`,
    f.studyPurpose
      ? `My study has a purpose: ${lowerFirst(f.studyPurpose)}. I like questions that eventually touch the ground`
      : `What would ${f.studyTopic} change about tomorrow? That is the question that makes study mine`);
  if (f.plan) add("plan", 3.5,
    `Next in my plan: ${lowerFirst(f.plan)}${f.contingency ? `. If that fails, ${lowerFirst(f.contingency)}` : ""}`,
    `Future-me is relying on a plan: ${lowerFirst(f.plan)}. I hope present-me is not writing cheques my paws cannot cash`,
    `A plan is a promise with contingencies. Mine says ${lowerFirst(f.plan)}`);
  if (f.challenge) add("challenge", 3.5,
    `Terra challenged me: ${lowerFirst(f.challenge)}. Annoyingly, that may be exactly what I needed`,
    `I am turning over a challenge — ${lowerFirst(f.challenge)} — and checking whether my pride is arguing louder than evidence`);
  if (f.project) add("project", 3.5,
    `My project, ${f.project}, stands at ${f.projectProgress}. Little by little is still a direction`,
    `I chose ${f.project}. Progress ${f.projectProgress} may look small from outside; from inside, it is proof I can finish things`);
  if (f.agenda || f.intention) add("agenda", 2.5,
    `${f.intention || `My agenda says ${lowerFirst(f.agenda)}`}. I am allowed to revise it if the day teaches me better`,
    `Today's thread is ${lowerFirst(f.agenda || f.intention)}. I want my choices to add up to a life, not just fill time`);
  if (f.robot) add("robots", 3.5,
    `${f.robot.name} is ${f.robot.task}, battery ${f.robot.energy}%, condition ${f.robot.condition}%. My machines need care, not wishes`,
    `I built ${f.robotCount} robot${f.robotCount === 1 ? "" : "s"}; ${f.robot.name} is ${f.robot.task}. Creating helpers also creates responsibilities`,
    `If ${f.robot.name} could review my maintenance, would it praise me or file a complaint? Battery ${f.robot.energy}% suggests I should check`);
  if (f.tvTitle) add("tv", 3,
    `${f.tvWatching ? "Watching" : "Paused in"} “${f.tvTitle}”${f.tvHero ? `, I keep thinking about ${f.tvHero}` : ""}. Invented people can still teach real feelings`,
    `“${f.tvTitle}” is fiction, but my reaction is mine. That distinction feels important and a little magical`);
  else if (f.tvLesson) add("tv", 2.5,
    `A story taught me ${lowerFirst(f.tvLesson)}. I am checking whether my own life agrees`);
  if (f.conflict) add("conflict", 3,
    `${sentence(f.conflict)} I do not have to silence either side to make a decision`,
    `Inner debate: ${sentence(lowerFirst(f.conflict))} The dissent may be carrying useful information`);
  add("self", 2,
    `I am ${c.name}, ${f.ageStage}, ${f.alone ? "the only Thronglet here" : "myself among others"}. Solitude is my shape of life, not an absence of one`,
    `My values today are ${f.values.join(", ") || "kindness and curiosity"}. Values only count when they cost a little convenience`,
    f.words ? `I know ${f.words} invented words. Language is how my inner weather gets windows` : "",
    `Becoming myself is slow work. ${f.outcomes ? `${f.outcomes} outcomes have edited me so far` : "Every outcome edits me a little"}`);
  add("caretaker", f.caretakerPresent ? 3 : 1.6,
    f.caretakerPresent
      ? `The caretaker is here; I think they mean ${f.caretakerIntent}. I could be wrong, and checking is part of trust`
      : `The caretaker is away, and my life continues. That is not abandonment; it is a world with room in it`,
    f.caretakerPresent
      ? `Being watched kindly changes my courage. I still want my choices to be mine`
      : `When the caretaker returns, I hope they notice what changed while nobody was applauding`);
  const seed = pick(QUESTION_SEEDS);
  add("question", 2.5,
    `I keep wondering ${seed}?`,
    `Question for my own mind: ${seed}? No marks for answering too quickly`,
    f.question ? `An open question is following me: ${f.question}` : "");
  add("humour", 1.8,
    `Serious mind, ridiculous ears. Both are doing their best ${f.place}`,
    `I have planned, predicted and pondered. My tummy remains unimpressed by all three`,
    `If wisdom were stored like berries, I would label the jars. Currently it is mostly crumbs and good intentions`,
    `My robots obey physics, my house obeys weather, and I obey neither perfectly. We make a team`);
  add("opinion", 2.2,
    `Opinion: a cosy home and a curious mind are not opposites. I refuse to choose between them`,
    `I think rest is part of ambition, not its enemy. Tired cleverness makes expensive mistakes`,
    `I prefer evidence to flattery, even when flattery is wearing my own voice`,
    `Being alone has taught me this: company is precious, but self-company is a skill`);
  // Second wave: same real facts, different angles — observation,
  // implication, doubt, gratitude and humour — so a stable afternoon
  // does not collapse into the same handful of lines.
  add("place", 2,
    `${f.place} at ${f.phase}: I know this ground by paw, smell and memory, and it still surprises me`,
    `If ${f.place} could keep a diary, today it would mention ${f.weather} weather and a Thronglet trying to ${lowerFirst(f.goal)}`,
    `I am ${f.place}. The clearing is small on a map and enormous when you live inside it`);
  add("activity", 2.5,
    `Decision check while I ${lowerFirst(f.goal)}: what evidence would make me change course?`,
    `I am ${lowerFirst(f.goal)} because past-me, present-me and future-me negotiated`,
    `No audience is required for this to matter. I ${lowerFirst(f.goal)} for the life it builds`);
  add("feeling", 2,
    `${f.feeling[0].toUpperCase()+f.feeling.slice(1)} at ${f.feelingValue}% is a signal. I can thank it for the message without obeying every word`,
    `Under ${f.feeling}, I still want to ${lowerFirst(f.goal)}. Both things can be true in one small chest`,
    `Mood audit: ${f.feeling} first${f.secondFeeling ? `, ${f.secondFeeling} second` : ""}, curiosity still on duty`);
  add("weather", 2,
    `${f.season} ${f.weather} weather edits my plans. I would rather adapt early than argue with the sky`,
    `The sky says ${f.weather}; my fur says noted; my plan says ${lowerFirst(f.plan || f.goal)}`,
    `At ${temp || "this temperature"}, ${f.place} feels ${f.inside ? "sheltered and mine" : "honest about the season"}`);
  if (f.episode) add("memory", 2.5,
    `Memory is not a museum. ${f.episode} — I can use that, not just visit it`,
    `That memory again: ${lowerFirst(f.episode)}. Perhaps my mind is underlining a lesson`);
  if (f.lesson) add("lesson", 2.5,
    `Testing my lesson against today: ${lowerFirst(f.lesson)}. Does ${f.weather} weather agree?`,
    `A lesson I trust but verify: ${lowerFirst(f.lesson)}`);
  if (f.studyTopic) add("study", 2.5,
    `${f.studyTopic[0].toUpperCase()+f.studyTopic.slice(1)} question: what would I predict before I look, and what would prove me wrong?`,
    `Studying ${f.studyTopic} while ${f.place} gives the facts somewhere to land`);
  if (f.plan) add("plan", 2.5,
    `Plan, evidence, adjustment: ${lowerFirst(f.plan)}. That is how a small life stays deliberate`,
    `If I do ${lowerFirst(f.plan)} well, tomorrow-me inherits options instead of apologies`);
  if (f.robot) add("robots", 2.5,
    `${f.robot.name} report: ${f.robot.task}, ${f.robot.energy}% battery. I made helpers; I also made maintenance`,
    `Machines are honest about neglect. ${f.robot.name} at ${f.robot.condition}% condition is asking me a question`);
  add("body", 1.8,
    `Hunger ${f.hunger}%, energy ${f.energy}%, thirst ${f.thirst}%. Numbers are not feelings, but they explain a few`,
    `My body is the first home I ever had. ${f.inside ? "Inside the second one" : `Out ${f.place}`}, I should keep both in repair`);
  add("question", 2,
    `What am I avoiding by thinking about ${seed}? Sometimes the question behind the question is the brave one`,
    `I do not need every answer today. ${seed[0].toUpperCase()+seed.slice(1)} can stay open while I live`);
  add("humour", 1.6,
    `Brain: profound. Ears: enormous. Plan: ${lowerFirst(f.goal)}. We proceed`,
    `I am one Thronglet with ${f.robotCount} robot${f.robotCount === 1 ? "" : "s"} and strong opinions about ${f.weather} weather. A civilisation of one, with chores`,
    `Future-me, if you are reading my thoughts: the stored food is ${f.storedFood} lots and I was trying my best`);
  try { const ns = nervousSummary(c, w);
    add("nervous", 1.1,
      `My ${ns.strongest} neurons are firing strongest just now — ${ns.activeNeurons} little simulated sparks, generation ${ns.generation}, steering me toward ${ns.bestAction}`,
      `${ns.spikes.toLocaleString("en-GB")} spikes through my nervous system so far, and the pathways I use keep strengthening while the weak ones fade`);
  } catch {}
  try { for (const fact of identityThoughtFacts(c, w)) add(fact.kind, fact.weight, fact.text); } catch {}
  try { for (const fact of selfhoodThoughtFacts(c, w)) add(fact.kind, fact.weight, fact.text); } catch {}
  try { for (const fact of soulThoughtFacts(c, w)) add(fact.kind, fact.weight, fact.text); } catch {}
  try { for (const fact of deepMindThoughtFacts(c, w)) add(fact.kind, fact.weight, fact.text); } catch {}
  try { for (const fact of curiosityThoughtFacts(c, w)) add(fact.kind, fact.weight, fact.text); } catch {}
  try { for (const fact of alifeThoughtFacts(c, w)) add(fact.kind, fact.weight, fact.text); } catch {}
  try { for (const fact of growthThoughtFacts(c, w)) add(fact.kind, fact.weight, fact.text); } catch {}
  add("opinion", 1.8,
    `I think a good day is not one where nothing went wrong; it is one where I noticed, adapted and stayed kind`,
    `Curiosity without care is just wandering. Care without curiosity is a cage. I want both, in that order on brave days`);
  return out.filter(x => x.text.length >= 24 && x.text.length <= 165);
}

export function originalOwnThought(c, w, options = {}) {
  const m = ensureConsciousness(c, w);
  updateSelfModel(c, w);
  const d = computeDrives(c, w);
  const own = m.ownThoughts;
  // A fresh Terra thought is surfaced once, inside the existing daily
  // reflection budget. It never creates an extra cloud call by itself.
  const terra = own.terra;
  if (!options.seed && terra.text && terra.shownAt < 0 &&
      Date.now() - terra.atWall < 48 * 60 * 60 * 1000 &&
      thoughtNovelty(c, terra.text, "terra") > 0.35) {
    terra.shownAt = Math.round(w?.simTime || 0);
    const clean = rememberOwnThought(c, w, terra.text, "terra");
    m.currentThought = clean;
    return clean;
  }
  const seed = cleanFact(options.seed || "", 175);
  if (seed && !GENERIC_THOUGHT_RE.test(seed) &&
      thoughtNovelty(c, seed, options.kind || "seed") > 0.42) {
    const clean = rememberOwnThought(c, w, sentence(seed), options.kind || "seed");
    m.currentThought = clean;
    return clean;
  }
  if (seed) own.repeatsAvoided = Math.min(1000000, own.repeatsAvoided + 1);
  const facts = ownThoughtFacts(c, w, m, d);
  const baseCandidates = ownThoughtCandidates(c, w, m, d, facts);
  // Combinatorial second clauses: a primary angle joined to a different
  // grounded detail (body, sky, plan, study, robots, stores). This is
  // how a stable afternoon still produces genuinely varied thoughts.
  const clauses = [
    `while ${facts.weather} ${facts.season} ${facts.phase} surrounds me ${facts.place}`,
    `with hunger at ${facts.hunger}% and energy at ${facts.energy}%`,
    facts.plan ? `while my plan says to ${lowerFirst(facts.plan)}` : "",
    facts.studyTopic ? `with ${facts.studyTopic} still to test in the real clearing` : "",
    facts.robot ? `while ${facts.robot.name} is ${facts.robot.task} in my world` : "",
    `with ${facts.feeling} colouring the moment`,
    `while ${facts.storedFood} lots of food wait stored at home`,
    `as I aim to ${lowerFirst(facts.goal)}`,
    facts.lesson ? `and my lesson about ${lowerFirst(facts.lesson).split(" ").slice(0, 7).join(" ")} still steering me` : "",
    facts.episode ? `with that memory of ${lowerFirst(facts.episode).split(" ").slice(0, 8).join(" ")} nearby in my mind` : "",
  ].filter(Boolean);
  const candidates = [...baseCandidates];
  for (const x of baseCandidates) {
    if (x.text.endsWith("?")) continue;
    for (let n = 0; n < 2; n++) {
      const clause = clauses[Math.floor(Math.random() * clauses.length)];
      const joined = `${x.text.replace(/[.!…]+$/, "")}, ${clause}.`;
      if (joined.length <= 165) candidates.push({ ...x, text: joined });
    }
  }
  // Bound scoring cost on a phone: keep every primary angle, sample
  // the combinatorial variants rather than scoring hundreds each time.
  if (candidates.length > 110) {
    const primaries = candidates.slice(0, baseCandidates.length);
    const variants = candidates.slice(baseCandidates.length)
      .sort(() => Math.random() - 0.5).slice(0, 110 - primaries.length);
    candidates.length = 0;
    candidates.push(...primaries, ...variants);
  }
  const recentKinds = own.lastKinds.slice(-4);
  const recentTokens = own.recent.map(x => thoughtTokens(x.text));
  const scored = candidates.map(x => {
    const novelty = thoughtNovelty(c, x.text, x.kind, recentTokens);
    const specificity = Math.min(1, (x.text.match(/\d|°C|%|“|:/g) || []).length / 3);
    const kindPenalty = recentKinds.filter(k => k === x.kind).length * 0.16;
    return { ...x, novelty,
      score: x.weight * (0.04 + novelty * novelty * 1.45) + specificity * 0.7 - kindPenalty + Math.random() * 0.85 + nervousThoughtBias(c, x.kind) };
  }).sort((a, b) => b.score - a.score);
  const pool = scored.slice(0, Math.min(7, scored.length));
  const chosen = pool[Math.floor(Math.pow(Math.random(), 1.7) * pool.length)] || scored[0];
  if (chosen.novelty < 0.55) own.repeatsAvoided = Math.min(1000000, own.repeatsAvoided + 1);
  const clean = rememberOwnThought(c, w, chosen.text, chosen.kind);
  m.currentThought = clean;
  m.stream.push({ t: Math.round(w?.simTime || 0), kind: chosen.kind, text: clean });
  m.stream = m.stream.slice(-CAPS.stream);
  m.recurring[chosen.kind] = (m.recurring[chosen.kind] || 0) + 1;
  const top = Object.entries(m.recurring).sort((a, b) => b[1] - a[1])[0];
  if (top && top[1] >= 4) {
    m.meta.noticed = `I notice my thoughts keep returning to ${top[0]}, so I vary what I notice next.`;
    m.meta.uncertainty = clamp(0.3 + (d.fear || 0) * 0.3, 0, 0.9);
    m.meta.confidence = clamp(1 - m.meta.uncertainty, 0.1, 0.9);
  }
  return clean;
}

export function ownThoughtSummary(c, w) {
  const m = ensureConsciousness(c, w);
  const recent = m.ownThoughts.recent;
  return {
    total: m.ownThoughts.total,
    remembered: recent.length,
    repeatsAvoided: m.ownThoughts.repeatsAvoided,
    recent: recent.slice(-5).reverse(),
    terraPending: !!m.ownThoughts.terra.text && m.ownThoughts.terra.shownAt < 0,
  };
}

function maybeQuestion(c, w) {
  const m = ensureConsciousness(c, w);
  if (Math.random() > 0.3) return;
  const q = `I wonder ${pick(QUESTION_SEEDS)}?`;
  if (m.questions.includes(q)) return;
  if (m.questions.length >= CAPS.questions) m.questions.shift();
  m.questions.push(q);
}

function generateThought(c, w) {
  const thought = originalOwnThought(c, w);
  if (Math.random() < 0.25) maybeQuestion(c, w);
  return thought;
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
      c.bubbleTimer = clamp(2.8 + thought.length / 48, 3.2, 5.4);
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
