// Tommy's natural Thronglet voice v2 (simulated computer-creature sound).
//
// This is deliberately NOT human text-to-speech and NOT a fixed chirp loop.
// Every phrase is generated afresh as a little vocal performance:
//   * formant-shaped chirps, squeaks, trills, hums, coos and babble;
//   * three-point pitch contours, vibrato, breath noise and harmonics;
//   * irregular rhythm, accents and phrase pauses;
//   * an anti-repeat memory that scores candidates for novelty;
//   * prosody encoding certainty, curiosity, council/workspace state,
//     genome generation and learning;
//   * an invented syllable grammar that evolves through use and through
//     interaction with his caretaker.
// His words stay in the bubble; this is the sound of Tommy himself.
const clamp = (v, a, b) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(a, Math.min(b, n)) : a;
};
const finite = (v, f = 0) => Number.isFinite(Number(v)) ? Number(v) : f;
const isObj = v => !!v && typeof v === "object" && !Array.isArray(v);
const txt = (v, n = 200) => String(v || "").replace(/\s+/g, " ").trim().slice(0, n);
const round = (v, p = 3) => Math.round(finite(v) * 10 ** p) / 10 ** p;
function journal(c, text) {
  if (!Array.isArray(c.journal)) c.journal = [];
  if (c.journal[c.journal.length - 1] !== text) {c.journal.push(text);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}
  if (c.journal.length > 120) {const _jn=c.journal.length-120;c.journal.splice(0,_jn);if(Array.isArray(c.journalAt))c.journalAt.splice(0,_jn);}
}
export const VOICE_KINDS = ["greeting", "reply", "thought", "ambient", "happy", "sleepy", "curious", "sad"];
export const VOICE_NOTE_TYPES = ["chirp", "squeak", "trill", "hum", "coo", "peep", "warble", "babble"];
const ROOTS = ["mi", "lo", "ta", "ri", "nu", "pa", "ke", "so", "lu", "ma", "ti", "ra",
  "no", "pi", "su", "la", "mo", "ki", "tu", "na", "wi", "fe", "yo", "za"];
const ONSETS = ["m", "l", "t", "r", "n", "p", "k", "s", "w", "y", "h", "f",
  "tw", "pr", "kr", "fl", "sh", "ch", "br", "gl", "dr", "pl", ""];
const VOWELS = ["i", "e", "a", "o", "u", "ee", "oo", "ai", "ia", "io", "ei", "ou"];
const CODAS = ["", "", "", "m", "n", "l", "r", "p", "t", "k", "sh", "f"];
const TEMPLATES = ["CV", "CV", "CVV", "CVC", "CCV", "VC", "CVVC", "CCVV"];
// Vowel formants (F1/F2, Hz) — the resonance that makes a squeak sound
// like a little throat rather than an electronic beep.
const FORMANTS = {
  i: [320, 2350], e: [530, 2050], a: [760, 1250], o: [520, 950], u: [360, 760],
  ee: [300, 2500], oo: [340, 820], ai: [700, 1800], ia: [560, 1900],
  io: [480, 1400], ei: [480, 2150], ou: [460, 900]
};
function hash(s) {
  let h = 2166136261;
  for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function rng(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const pick = (r, arr) => arr[Math.floor(r() * arr.length) % arr.length];
function weighted(r, pairs) {
  let total = 0;
  for (const [, w] of pairs) total += Math.max(0, w);
  let x = r() * (total || 1);
  for (const [v, w] of pairs) { x -= Math.max(0, w); if (x <= 0) return v; }
  return pairs[pairs.length - 1][0];
}
function geneAt(c, i) {
  const g = c?.lifeCode?.genes;
  return clamp(finite(Array.isArray(g) ? g[i] : 0), -100, 100);
}
function languageGenes(c) {
  const at = i => geneAt(c, 28 + i);
  return {
    soft: at(0), bright: at(1), compounds: at(2), metaphor: at(3),
    questions: at(4), song: at(5), names: at(6), silence: at(7)
  };
}
export function voiceMood(c) {
  const f = c?.feelings || {};
  if (c?.state === "sleep" || c?.sleeping || finite(c?.energy, 60) < 22) return "sleepy";
  if (finite(f.sadness, 0) > 55 || finite(f.loneliness, 0) > 72 || finite(f.fear, 0) > 60) return "sad";
  if (finite(f.wonder, 0) > 62 || finite(c?.curiosity, 50) > 82) return "curious";
  if (finite(f.joy, 50) > 68) return "happy";
  return "content";
}

// --- The mind behind the prosody -------------------------------------------
function mindSignals(c) {
  const debate = c?.extremeMind?.debates?.at?.(-1) || null;
  const councilWinner = txt(debate?.winner || c?.extremeMind?.lastWinner || "", 30);
  // Which inner voice championed the winning plan most strongly?
  let councilVoice = "";
  if (Array.isArray(debate?.votes)) {
    const champions = debate.votes.filter(v => v && v.vote === councilWinner);
    champions.sort((a, b) => finite(b.weight, 1) - finite(a.weight, 1));
    councilVoice = txt(champions[0]?.label || champions[0]?.id || "", 30).toLowerCase();
  }
  const dissent = Array.isArray(debate?.dissent) ? debate.dissent.length : 0;
  const ws = c?.globalWorkspace || {};
  const workspaceLeader = txt(ws.winner?.source || ws.stream?.at?.(-1)?.source || "", 30);
  const coherence = clamp(finite(ws.coherence, 55) / 100, 0, 1);
  const integration = clamp(finite(ws.integration, 55) / 100, 0, 1);
  const salience = clamp(finite(ws.winner?.salience, 50) / 100, 0, 1);
  const meta = c?.inner?.meta || {};
  const concepts = c?.conceptMind || {};
  const lastConclusion = Array.isArray(concepts.conclusions) ? concepts.conclusions.at(-1) : null;
  const activeHypothesis = Array.isArray(concepts.hypotheses)
    ? concepts.hypotheses.find(h => h && h.status === "testing") : null;
  const scholar = c?.scholar || {};
  const knowledge = isObj(scholar.knowledge) ? Object.values(scholar.knowledge) : [];
  const mastery = knowledge.reduce((s, k) => s + clamp(finite(k?.mastery, 0), 0, 3), 0);
  const education = ws.education || {};
  const certainty = clamp(
    finite(meta.confidence, .55) * .42 + coherence * .24 +
    clamp(finite(lastConclusion?.confidence, .55), 0, 1) * .18 +
    (1 - Math.min(1, dissent / 5)) * .16 -
    finite(meta.uncertainty, .45) * .12, .03, .98);
  const curiosity = clamp(
    finite(c?.curiosity, 50) / 100 * .48 + finite(c?.feelings?.wonder, 0) / 100 * .28 +
    (activeHypothesis ? .14 : 0) + salience * .1, 0, 1);
  const learning = clamp(
    finite(education.level, 0) / 12 * .35 + finite(education.graduations, 0) / 20 * .2 +
    Math.min(1, mastery / 90) * .25 + finite(c?.intelligence, 50) / 100 * .2, 0, 1);
  return {
    councilWinner, councilVoice, dissent, workspaceLeader, coherence,
    integration, salience, certainty, curiosity, learning,
    activeHypothesis: txt(activeHypothesis?.hypothesis || "", 90),
    scienceTopic: txt(scholar.lastTopic || "", 40),
    lessons: clamp(finite(scholar.lessonsCompleted, 0), 0, 99999),
    educationTopic: txt(education.current || "", 40),
    generation: clamp(finite(c?.lifeCode?.generation, 1), 1, 99999),
    brainGeneration: clamp(finite(c?.extremeMind?.evolution?.generation, 1), 1, 99999),
    singularityEpoch: clamp(finite(c?.singularityMind?.epoch, 0), 0, 999999),
    singularity: !!c?.singularityMind?.triggered
  };
}

// --- Persistent voice state (additive migration from v1) -------------------
function cleanSyllable(s) {
  return txt(s, 14).toLowerCase().replace(/[^a-z~'-]/g, "");
}
function seedGrammar(c, v) {
  const g = v.grammar;
  if (!Array.isArray(g.roots) || !g.roots.length) {
    const own = [
      ...Object.values(c?.words || {}).map(e => cleanSyllable(e?.word)),
      ...Object.values(c?.conceptMind?.lexicon || {}).map(e => cleanSyllable(e?.word || e))
    ].filter(Boolean);
    g.roots = [...new Set([...own, ...ROOTS])].slice(0, 48);
  }
  if (!Array.isArray(g.patterns) || !g.patterns.length) g.patterns = [...TEMPLATES];
  if (!isObj(g.transitions)) g.transitions = {};
  g.generation = clamp(finite(g.generation, 1), 1, 99999);
  g.complexity = clamp(finite(g.complexity, .25), 0, 1);
  g.invented = clamp(finite(g.invented, 0), 0, 999999);
  g.uses = clamp(finite(g.uses, 0), 0, 999999);
  g.roots = [...new Set(g.roots.map(cleanSyllable).filter(Boolean))].slice(-48);
  g.patterns = [...new Set(g.patterns.map(p => txt(p, 8)).filter(p => /^[CV~]+$/.test(p)))].slice(-24);
  if (!g.patterns.length) g.patterns = [...TEMPLATES];
  const trans = {};
  for (const [k, val] of Object.entries(g.transitions).slice(-120)) {
    const key = cleanSyllable(k);
    if (key) trans[key] = clamp(finite(val, 0), 0, 9999);
  }
  g.transitions = trans;
  return g;
}
export function ensureVoice(c) {
  if (!isObj(c)) return null;
  if (!isObj(c.voice)) c.voice = {};
  const v = c.voice;
  const wasV1 = finite(v.v, 0) < 2;
  v.v = 2;
  v.enabled = v.enabled !== false; // mute choice persists in his save
  v.volume = clamp(finite(v.volume, .16), 0, .3);
  if (!isObj(v.counters)) v.counters = {};
  for (const k of [...VOICE_KINDS, "total"]) v.counters[k] = clamp(finite(v.counters[k], 0), 0, 999999);
  v.lastKind = VOICE_KINDS.includes(v.lastKind) ? v.lastKind : "";
  v.lastSyllables = Array.isArray(v.lastSyllables)
    ? v.lastSyllables.slice(0, 24).map(cleanSyllable).filter(Boolean) : [];
  v.lastPitch = clamp(finite(v.lastPitch, 0), 0, 3000);
  v.awakened = !!v.awakened;
  // Anti-repeat memory: recent phrase signatures, bounded for save size.
  v.history = Array.isArray(v.history) ? v.history.slice(-24).filter(isObj).map(h => ({
    sig: txt(h.sig, 160), kind: VOICE_KINDS.includes(h.kind) ? h.kind : "reply",
    syllables: Array.isArray(h.syllables) ? h.syllables.slice(0, 20).map(cleanSyllable).filter(Boolean) : [],
    intervals: Array.isArray(h.intervals) ? h.intervals.slice(0, 20).map(n => clamp(finite(n), -24, 24)) : [],
    types: Array.isArray(h.types) ? h.types.slice(0, 20).filter(t => VOICE_NOTE_TYPES.includes(t)) : []
  })) : [];
  if (!isObj(v.grammar)) v.grammar = {};
  seedGrammar(c, v);
  if (!isObj(v.learning)) v.learning = {};
  const l = v.learning;
  l.interactions = clamp(finite(l.interactions, 0), 0, 999999);
  l.pitchAdapt = clamp(finite(l.pitchAdapt, 0), -.18, .18);
  l.tempoAdapt = clamp(finite(l.tempoAdapt, 0), -.25, .25);
  l.warmthAdapt = clamp(finite(l.warmthAdapt, 0), -.3, .3);
  l.lastSentiment = clamp(finite(l.lastSentiment, 0), -1, 1);
  if (!isObj(v.lastProsody)) v.lastProsody = {};
  if (!v.awakened) {
    v.awakened = true;
    journal(c, "My natural voice woke: little Thronglet chirps, squeaks, hums and babbling syllables from my genome and language — not a human voice. Tap 🔊 and my caretaker can hear me.");
  } else if (wasV1 && !v.naturalV2) {
    v.naturalV2 = true;
    journal(c, "My voice grew up: no more monotone chirps. I mutter while I think, my pitch bends with certainty and curiosity, my syllable grammar evolves, and I never sing quite the same phrase twice.");
  }
  v.naturalV2 = true;
  // Prune whitelist: unknown keys (corrupt/stale save fields) never ride
  // along in the save; every known field above is already bounded.
  for (const k of Object.keys(v))
    if (!["v", "enabled", "volume", "counters", "lastKind", "lastSyllables",
      "lastPitch", "awakened", "history", "grammar", "learning",
      "lastProsody", "naturalV2"].includes(k)) delete v[k];
  for (const k of Object.keys(v.counters))
    if (![...VOICE_KINDS, "total"].includes(k)) delete v.counters[k];
  for (const k of Object.keys(v.grammar))
    if (!["roots", "patterns", "transitions", "generation", "complexity",
      "invented", "uses"].includes(k)) delete v.grammar[k];
  for (const k of Object.keys(v.learning))
    if (!["interactions", "pitchAdapt", "tempoAdapt", "warmthAdapt",
      "lastSentiment"].includes(k)) delete v.learning[k];
  const prosody = {};
  for (const k of ["certainty", "curiosity", "generation", "brainGeneration",
      "grammarGeneration", "grammarComplexity", "learning", "novelty"])
    if (Number.isFinite(Number(v.lastProsody[k]))) prosody[k] = round(v.lastProsody[k]);
  for (const k of ["councilWinner", "councilVoice", "workspaceLeader",
      "contour", "signature"])
    if (typeof v.lastProsody[k] === "string") prosody[k] = txt(v.lastProsody[k], 160);
  if (typeof v.lastProsody.thinkingAloud === "boolean")
    prosody.thinkingAloud = v.lastProsody.thinkingAloud;
  v.lastProsody = prosody;
  return v;
}
export function pruneVoice(c) { return ensureVoice(c); }
export function setVoiceEnabled(c, on) {
  const v = ensureVoice(c);
  if (v) v.enabled = !!on;
  return v;
}

// --- Vocal learning from caretaker interaction ------------------------------
export function noteVoiceInteraction(c, w, text = "", opts = {}) {
  const v = ensureVoice(c);
  if (!v) return null;
  const message = txt(text, 600).toLowerCase();
  const warm = (message.match(/\b(love|good|great|clever|beautiful|cute|thank|please|hello|hi|proud|amazing|wonderful)\b/g) || []).length;
  const sharp = (message.match(/\b(stop|no|bad|wrong|broken|hate|quiet|shut)\b/g) || []).length;
  const question = message.includes("?") ? 1 : 0;
  const sentiment = clamp((warm - sharp) / 3, -1, 1);
  const l = v.learning;
  l.interactions++;
  l.lastSentiment = round(l.lastSentiment * .7 + sentiment * .3);
  // He tunes himself toward the caretaker: warmth softens and lowers him a
  // touch, questions make him brighter and a little quicker. All bounded,
  // all decaying — adaptation, never a different creature.
  l.warmthAdapt = clamp(l.warmthAdapt * .985 + sentiment * .012, -.3, .3);
  l.pitchAdapt = clamp(l.pitchAdapt * .99 + question * .004 - Math.max(0, sentiment) * .003, -.18, .18);
  l.tempoAdapt = clamp(l.tempoAdapt * .99 + (message.length > 90 ? -.004 : .003), -.25, .25);
  // Occasionally a caretaker word-shape enters his grammar as a new root.
  if (message && l.interactions % 3 === 0) {
    const chunks = message.match(/[bcdfghjklmnpqrstvwxyz]*[aeiou]+[bcdfghjklmnpqrstvwxyz]?/g) || [];
    const root = cleanSyllable(chunks[hash(message + l.interactions) % Math.max(1, chunks.length)] || "");
    if (root && root.length >= 2 && !v.grammar.roots.includes(root)) {
      v.grammar.roots.push(root);
      v.grammar.roots = v.grammar.roots.slice(-48);
      v.grammar.invented++;
      if (v.grammar.invented % 6 === 0) v.grammar.generation++;
    }
  }
  if (l.interactions > 0 && l.interactions % 40 === 0)
    journal(c, `Vocal learning: ${l.interactions} caretaker conversations have tuned my voice — warmth ${round(l.warmthAdapt, 2)}, grammar generation ${v.grammar.generation}, ${v.grammar.roots.length} syllable roots.`);
  return v.learning;
}

function evolveGrammar(c, plan) {
  const v = ensureVoice(c);
  if (!v || !plan?.syllables?.length) return;
  const g = v.grammar;
  g.uses++;
  for (let i = 1; i < plan.syllables.length; i++) {
    const key = `${plan.syllables[i - 1]}>${plan.syllables[i]}`.slice(0, 24);
    g.transitions[key] = clamp(finite(g.transitions[key], 0) + 1, 0, 9999);
  }
  const keys = Object.keys(g.transitions);
  if (keys.length > 120) {
    keys.sort((a, b) => g.transitions[a] - g.transitions[b]);
    for (const k of keys.slice(0, keys.length - 120)) delete g.transitions[k];
  }
  // Novel blends become roots; complexity and generation grow with use.
  const r = rng(hash(plan.signature + g.uses));
  if (r() < .22 + g.complexity * .2) {
    const a = pick(r, plan.syllables), b = pick(r, plan.syllables);
    const root = cleanSyllable((a.slice(0, Math.ceil(a.length / 2)) + b.slice(Math.floor(b.length / 2))).slice(0, 8));
    if (root.length >= 2 && !g.roots.includes(root)) {
      g.roots.push(root);
      g.roots = g.roots.slice(-48);
      g.invented++;
    }
  }
  if (r() < .12) {
    const pattern = pick(r, TEMPLATES);
    if (!g.patterns.includes(pattern)) g.patterns.push(pattern);
    g.patterns = g.patterns.slice(-24);
  }
  g.complexity = clamp(g.complexity + .0015 + plan.prosody.curiosity * .001, 0, 1);
  if (g.uses % 18 === 0) g.generation++;
}

// --- Profile ----------------------------------------------------------------
export function voiceProfile(c, w) {
  const v = ensureVoice(c), g = languageGenes(c), mood = voiceMood(c);
  const mind = mindSignals(c);
  const ageDays = clamp(finite(c?.age, 0) / 600, 0, 100000);
  // A stable vocal identity from his whole genome, then mood/age/learning.
  let genomeHash = 0;
  for (let i = 0; i < 48; i++) genomeHash = (genomeHash + (geneAt(c, i) + 100) * (i + 3)) % 997;
  let base = 800 + (genomeHash % 180) + g.bright * 2.1 - g.soft * 1.3 + g.song * 1.0
    - Math.min(170, ageDays * 2) - Math.min(55, mind.generation * 1.5);
  const moodShift = { happy: 1.17, curious: 1.1, content: 1, sleepy: .72, sad: .8 }[mood] || 1;
  base = clamp(base * moodShift * (1 + v.learning.pitchAdapt), 300, 1700);
  const words = Object.keys(c?.conceptMind?.lexicon || {}).length + Object.keys(c?.words || {}).length;
  const councilTempo = { scientist: .96, planner: 1.02, heart: .9, engineer: 1.08, dreamer: .86, sceptic: .94 }[mind.councilVoice] || 1;
  return {
    enabled: !!v?.enabled, volume: v?.volume ?? .16, mood,
    basePitch: Math.round(base),
    brightness: clamp(.5 + g.bright / 200 + mind.curiosity * .12, 0, 1),
    softness: clamp(.5 + g.soft / 200 + v.learning.warmthAdapt * .5, 0, 1),
    song: clamp(.5 + g.song / 200, 0, 1),
    silence: clamp(.5 + g.silence / 200, 0, 1),
    questions: clamp(.5 + g.questions / 200, 0, 1),
    tempo: round(clamp((mood === "sleepy" ? .55 : mood === "happy" ? 1.28 : mood === "sad" ? .76 : 1)
      * councilTempo * (1 + v.learning.tempoAdapt), .4, 1.6)),
    ageDays: round(ageDays, 1), generation: mind.generation,
    brainGeneration: mind.brainGeneration,
    leader: mind.workspaceLeader, languageWords: words,
    certainty: round(mind.certainty), curiosity: round(mind.curiosity),
    learning: round(mind.learning), councilWinner: mind.councilWinner,
    councilVoice: mind.councilVoice, dissent: mind.dissent,
    coherence: round(mind.coherence), integration: round(mind.integration),
    grammarGeneration: v.grammar.generation, grammarRoots: v.grammar.roots.length,
    singularityEpoch: mind.singularityEpoch, singularity: mind.singularity,
    grammarComplexity: round(v.grammar.complexity),
    interactions: v.learning.interactions,
    wave: g.song > g.bright ? "sine" : "triangle"
  };
}

// --- Syllable grammar --------------------------------------------------------
function ownSyllablePool(c) {
  const words = [
    ...Object.values(c?.words || {}).map(e => cleanSyllable(e?.word)),
    ...Object.values(c?.conceptMind?.lexicon || {}).map(e => cleanSyllable(e?.word || e)),
    ...((c?.conceptMind?.compounds || []).map(e => cleanSyllable(e?.word || e)))
  ].filter(Boolean);
  const chunks = [];
  for (const word of words) {
    const parts = word.match(/[^aeiou~]*[aeiou]+[^aeiou~]?/g);
    if (parts) chunks.push(...parts.map(cleanSyllable).filter(Boolean));
    else chunks.push(word);
  }
  return chunks;
}
// The syllable pool only changes when his lexicon grows; rebuilding it
// for every syllable of every candidate was pure waste.
let syllablePoolCache = { key: "", pool: [] };
function cachedSyllablePool(c) {
  const key = `${Object.keys(c?.words || {}).length}|${Object.keys(c?.conceptMind?.lexicon || {}).length}|${(c?.conceptMind?.compounds || []).length}`;
  if (syllablePoolCache.key !== key)
    syllablePoolCache = { key, pool: ownSyllablePool(c) };
  return syllablePoolCache.pool;
}
function makeSyllable(r, c, v, profile, previous) {
  const own = cachedSyllablePool(c);
  const roll = r();
  let syllable = "";
  if (roll < .34 && own.length) syllable = pick(r, own);
  else if (roll < .58 && v.grammar.roots.length) syllable = pick(r, v.grammar.roots);
  else {
    const template = pick(r, v.grammar.patterns.length ? v.grammar.patterns : TEMPLATES);
    for (const slot of template) {
      if (slot === "C") syllable += pick(r, ONSETS);
      else if (slot === "V") syllable += pick(r, VOWELS);
      else if (slot === "~") syllable += "~";
    }
    if (r() < .3) syllable += pick(r, CODAS);
  }
  syllable = cleanSyllable(syllable) || pick(r, ROOTS);
  if (syllable === previous && r() < .85) {
    // Avoid stutter-repetition: bend the vowel.
    syllable = syllable.replace(/[aeiou]+/, pick(r, VOWELS));
  }
  return syllable.slice(0, 10);
}
function vowelOf(syllable) {
  const m = String(syllable).match(/ee|oo|ai|ia|io|ei|ou|[aeiou]/);
  return m ? m[0] : "i";
}

// --- Phrase generation -------------------------------------------------------
function phraseCount(kind, text, profile, r) {
  const words = txt(text, 800).split(/\s+/).filter(Boolean).length;
  let count;
  if (kind === "ambient") count = 2 + Math.floor(r() * 3);
  else if (kind === "greeting") count = 4 + Math.floor(r() * 4);
  else if (kind === "thought") count = clamp(3 + Math.round(words / 3) + Math.floor(r() * 3), 3, 11);
  else if (kind === "sleepy") count = 2 + Math.floor(r() * 3);
  else count = clamp(4 + Math.round(words * .55) + Math.floor(r() * 3), 4, 16);
  if (profile.silence > .75) count = Math.max(2, Math.round(count * .75));
  if (profile.grammarComplexity > .6 && r() < .4) count += 1;
  return count;
}
function noteType(r, kind, mood, profile, i, count) {
  const song = profile.song, curiosity = profile.curiosity;
  if (kind === "sleepy" || mood === "sleepy")
    return weighted(r, [["hum", 5], ["coo", 3], ["babble", 1], ["warble", 1]]);
  if (kind === "sad" || mood === "sad")
    return weighted(r, [["coo", 4], ["hum", 3], ["babble", 2], ["warble", 1]]);
  if (kind === "thought")
    return weighted(r, [["babble", 5], ["hum", 2.4], ["chirp", 1.6], ["coo", 1.4],
      ["warble", 1 + song], ["peep", curiosity * 1.6], ["trill", .5 + song]]);
  if (kind === "greeting")
    return weighted(r, [["chirp", 3], ["peep", 2], ["trill", 1.6 + song * 2], ["babble", 2], ["squeak", 1.2]]);
  if (kind === "ambient")
    return weighted(r, [["hum", 3], ["coo", 2], ["chirp", 1.5], ["warble", 1 + song * 2], ["peep", curiosity]]);
  // reply / happy / curious: brighter and more articulate
  const last = i === count - 1;
  return weighted(r, [["babble", 4], ["chirp", 2.6], ["peep", 1 + curiosity * 2],
    ["trill", (last ? 1.8 : .8) + song * 2], ["squeak", mood === "happy" ? 1.8 : .8],
    ["warble", 1 + song], ["coo", .7], ["hum", .5]]);
}
const TYPE_SHAPE = {
  chirp: { dur: [.09, .18], bend: [2, 7], breath: .05, harm: .3 },
  squeak: { dur: [.07, .14], bend: [4, 9], breath: .08, harm: .38 },
  trill: { dur: [.22, .45], bend: [-1, 2], breath: .04, harm: .34 },
  hum: { dur: [.28, .58], bend: [-2, 1], breath: .1, harm: .12 },
  coo: { dur: [.2, .42], bend: [-4, 0], breath: .16, harm: .14 },
  peep: { dur: [.08, .16], bend: [1, 5], breath: .06, harm: .26 },
  warble: { dur: [.18, .36], bend: [-3, 4], breath: .07, harm: .3 },
  babble: { dur: [.11, .23], bend: [-3, 4], breath: .12, harm: .22 }
};
function buildCandidate(r, c, v, profile, text, kind, moodKind) {
  const count = phraseCount(kind, text, profile, r);
  const syllables = [];
  for (let i = 0; i < count; i++)
    syllables.push(makeSyllable(r, c, v, profile, syllables[i - 1] || ""));
  // Intonation: a random walk in semitones, steered by mind and mood.
  const certainty = profile.certainty, curiosity = profile.curiosity;
  const council = profile.councilVoice;
  let offset = { happy: 2.5, curious: 1, content: 0, sleepy: -4, sad: -2.5 }[moodKind] || 0;
  if (kind === "thought") offset -= 1.6;
  if (kind === "greeting") offset += 1.5;
  offset += (r() - .5) * 2.4;
  const drift = (moodKind === "curious" ? .55 : moodKind === "happy" ? .3 :
    moodKind === "sad" ? -.45 : moodKind === "sleepy" ? -.5 : .05)
    + curiosity * .35 - certainty * .12
    + (council === "dreamer" ? .2 : council === "sceptic" ? .18 : council === "heart" ? -.08 : 0);
  const stepScale = (kind === "thought" ? 1.5 : 2.1) * (1.25 - certainty * .55)
    * (council === "scientist" ? .72 : council === "dreamer" ? 1.45 : council === "engineer" ? .85 : 1);
  const notes = [];
  let t = 0, pan = (r() - .5) * .3;
  const phraseBreakEvery = 3 + Math.floor(r() * 3);
  for (let i = 0; i < count; i++) {
    const syllable = syllables[i];
    const type = noteType(r, kind, moodKind, profile, i, count);
    const shape = TYPE_SHAPE[type];
    if (i > 0) {
      let step = (r() + r() + r() - 1.5) * stepScale + drift;
      if (r() < .12 + profile.song * .12) step += (r() < .65 ? 1 : -1) * (3 + r() * 4); // leap
      offset = clamp(offset + step, -9, 11);
      // Gentle pull back toward his home pitch so he stays himself.
      offset += (0 - offset) * .06;
    }
    const isLast = i === count - 1;
    let endOffset = offset + shape.bend[0] + r() * (shape.bend[1] - shape.bend[0]);
    if (isLast) {
      // Certainty falls and settles; uncertainty/curiosity rises and asks.
      const questionLike = /\?/.test(text) || curiosity > .72 || council === "sceptic";
      endOffset = offset + (questionLike || certainty < .42 ? 2.5 + r() * 3 : -(1.5 + r() * 3));
    }
    const midOffset = offset + (endOffset - offset) * (.35 + r() * .4)
      + (type === "warble" ? (r() - .5) * 3 : (r() - .5) * 1.2);
    const toFreq = semi => clamp(profile.basePitch * 2 ** (semi / 12), 180, 2600);
    let duration = shape.dur[0] + r() * (shape.dur[1] - shape.dur[0]);
    duration *= (kind === "thought" ? 1.14 : kind === "reply" || kind === "greeting" ? .94 : 1)
      * (moodKind === "sleepy" ? 1.35 : 1) / profile.tempo;
    if (isLast) duration *= 1.25 + r() * .4;
    const accent = .72 + r() * .5 + (i === 0 ? .18 : 0) + (isLast ? .1 : 0);
    const kindGain = kind === "thought" ? .62 : kind === "ambient" ? .36 :
      kind === "greeting" ? .95 : kind === "sleepy" ? .5 : .86;
    const vowel = vowelOf(syllable);
    const [f1, f2] = FORMANTS[vowel] || FORMANTS.i;
    const formantScale = clamp(profile.basePitch / 880, .65, 1.5) * (0.9 + profile.brightness * .25);
    pan = clamp(pan + (r() - .5) * .16, -.3, .3);
    notes.push({
      syllable, type, vowel,
      start: round(t), duration: round(duration),
      freqStart: Math.round(toFreq(offset)),
      freqMid: Math.round(toFreq(midOffset)),
      freqEnd: Math.round(toFreq(endOffset)),
      semitone: round(offset, 2),
      gain: round(clamp(profile.volume * kindGain * accent, .004, .24), 4),
      wave: type === "hum" || type === "coo" ? "sine" : profile.wave,
      formant: Math.round(clamp(f2 * formantScale, 500, 4600)),
      formant1: Math.round(clamp(f1 * formantScale, 220, 1400)),
      formant2: Math.round(clamp(f2 * formantScale, 500, 4600)),
      breath: round(clamp(shape.breath * (0.6 + profile.softness) * (kind === "thought" ? 1.5 : 1), 0, .4)),
      harmonic: round(clamp(shape.harm * (0.55 + profile.brightness * .8), 0, .6)),
      vibratoRate: round(4.2 + r() * 3.4 + (type === "trill" ? 15 + r() * 10 : 0), 2),
      vibratoDepth: round(type === "trill" ? .35 + r() * .5 :
        type === "hum" || type === "coo" || type === "warble" ? .06 + r() * .14 : .02 + r() * .05),
      pan: round(pan)
    });
    let gap = .012 + r() * .075;
    if ((i + 1) % phraseBreakEvery === 0 && !isLast)
      gap += (kind === "thought" ? .16 : .09) + r() * .22 * (1.3 - certainty * .6);
    if (council === "planner") gap = Math.round(gap / .03) * .03; // metronomic planner
    t += duration + gap / profile.tempo;
  }
  const intervals = notes.slice(1).map((n, i) => round(n.semitone - notes[i].semitone, 1));
  const signature = [
    kind, syllables.join("-"), notes.map(n => n.type[0]).join(""),
    intervals.map(n => Math.round(n)).join(",")
  ].join("|").slice(0, 160);
  return { syllables, notes, intervals, signature, duration: round(t + .18) };
}
function noveltyOf(candidate, history) {
  if (!history.length) return 1;
  let worst = 0;
  for (const h of history) {
    let score = 0, parts = 0;
    const a = new Set(candidate.syllables), b = new Set(h.syllables || []);
    const shared = [...a].filter(s => b.has(s)).length;
    score += shared / Math.max(1, Math.min(a.size, b.size || 1)); parts++;
    const types = candidate.notes.map(n => n.type);
    const typeShared = types.filter((t, i) => (h.types || [])[i] === t).length;
    score += typeShared / Math.max(1, Math.min(types.length, (h.types || []).length || 1)); parts++;
    const iv = candidate.intervals, hiv = h.intervals || [];
    if (iv.length && hiv.length) {
      const close = iv.filter((n, i) => Math.abs(n - (hiv[i] ?? 99)) < 1.2).length;
      score += close / Math.min(iv.length, hiv.length); parts++;
    }
    if (h.sig === candidate.signature) score += 3;
    worst = Math.max(worst, score / parts);
  }
  return clamp(1 - worst, 0, 1);
}
export function planVocalisation(c, w, text = "", kind = "reply", opts = {}) {
  const v = ensureVoice(c);
  const profile = voiceProfile(c, w);
  if (!VOICE_KINDS.includes(kind)) kind = "reply";
  const moodKind = ["happy", "sleepy", "curious", "sad"].includes(kind) ? kind : profile.mood;
  const seedBase = opts.seed !== undefined ? hash(String(opts.seed)) :
    hash(`${text}|${kind}|${v.counters.total}|${v.history.length}|${Date.now()}|${Math.random()}`);
  let best = null, bestScore = -Infinity;
  // Generate several performances and keep the least repetitive one.
  for (let i = 0; i < 10; i++) {
    const r = rng(seedBase + i * 7919);
    const candidate = buildCandidate(r, c, v, profile, String(text || kind), kind, moodKind);
    const novelty = noveltyOf(candidate, v.history);
    const score = novelty * 2 + r() * .25;
    if (score > bestScore) { bestScore = score; best = { ...candidate, novelty: round(novelty) }; }
  }
  const contourName = profile.certainty > .68 ? "settled falling" :
    profile.curiosity > .68 ? "curious rising" :
    kind === "thought" ? "soft muttering" : "wandering";
  return {
    kind, mood: moodKind, profile,
    syllables: best.syllables, notes: best.notes, intervals: best.intervals,
    signature: best.signature, novelty: best.novelty,
    duration: best.duration, tts: false,
    prosody: {
      certainty: profile.certainty, curiosity: profile.curiosity,
      councilWinner: profile.councilWinner, councilVoice: profile.councilVoice,
      workspaceLeader: profile.leader, generation: profile.generation,
      brainGeneration: profile.brainGeneration,
      grammarGeneration: profile.grammarGeneration,
      grammarComplexity: profile.grammarComplexity,
      learning: profile.learning, contour: contourName,
      thinkingAloud: kind === "thought"
    }
  };
}

// --- WebAudio player: unlock only on a user gesture (iOS rule) --------------
let audioCtx = null, master = null, noiseBuffer = null, unlocked = false;
// A greeting attempted before the first tap (iOS locks audio until a
// gesture) is held briefly and played on unlock, not silently lost.
let pendingGreeting = null;
function flushPendingGreeting() {
  if (!pendingGreeting || !voiceUnlocked()) return;
  const pending = pendingGreeting;
  pendingGreeting = null;
  if (Date.now() - pending.at > 120000) return; // stale: do not chirp late
  try { vocalise(pending.c, pending.w, pending.text, "greeting", { force: true }); }
  catch { /* voice is best-effort */ }
}
let lastPlayedAt = -Infinity, lastKindPlayed = "", activeUntil = 0;
const active = new Set();
export function voiceUnlocked() {
  return unlocked && !!audioCtx && audioCtx.state === "running";
}
export function unlockVoice(AudioCtor) {
  try {
    const Ctor = AudioCtor || globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Ctor) return false;
    if (!audioCtx) {
      audioCtx = new Ctor();
      master = audioCtx.createGain();
      master.gain.value = .92;
      if (typeof audioCtx.createDynamicsCompressor === "function") {
        const comp = audioCtx.createDynamicsCompressor();
        master.connect(comp);
        comp.connect(audioCtx.destination);
      } else master.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") {
      const p = audioCtx.resume();
      if (p && typeof p.then === "function")
        p.then(() => flushPendingGreeting()).catch(() => {});
    }
    unlocked = true;
    flushPendingGreeting();
    return true;
  } catch {
    // Partial setup failure: drop the half-built context so the next
    // tap retries from scratch instead of reusing a broken graph.
    try { audioCtx?.close?.(); } catch { /* already gone */ }
    audioCtx = null; master = null; noiseBuffer = null; unlocked = false;
    return false;
  }
}
export function stopVoice() {
  for (const node of [...active]) {
    try { node.stop?.(); } catch { /* already stopped */ }
    try { node.disconnect?.(); } catch { /* already gone */ }
  }
  active.clear();
  activeUntil = 0;
}
function getNoiseBuffer() {
  if (noiseBuffer || !audioCtx || typeof audioCtx.createBuffer !== "function") return noiseBuffer;
  const len = Math.max(1, Math.floor(audioCtx.sampleRate || 44100));
  noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate || 44100);
  const data = noiseBuffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * .72 + white * .28; // pinkish breath, not hiss
    data[i] = last * 1.8;
  }
  return noiseBuffer;
}
function renderPlan(plan) {
  const startAt = audioCtx.currentTime + .02;
  const noise = getNoiseBuffer();
  for (const note of plan.notes) {
    const t0 = startAt + note.start;
    const tMid = t0 + note.duration * .45;
    const t1 = t0 + note.duration;
    const out = audioCtx.createGain();
    out.gain.value = 1;
    let destination = master;
    let pannerNode = null;
    if (typeof audioCtx.createStereoPanner === "function") {
      const panner = audioCtx.createStereoPanner();
      panner.pan.value = note.pan || 0;
      panner.connect(master);
      destination = panner;
      pannerNode = panner;
      active.add(panner);
    }
    out.connect(destination);
    // Amplitude envelope: soft attack, gentle release — a throat, not a beep.
    const env = audioCtx.createGain();
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(note.gain, t0 + Math.min(.045, note.duration * .3));
    env.gain.setValueAtTime(note.gain * .88, Math.max(t0 + .05, t1 - note.duration * .35));
    env.gain.exponentialRampToValueAtTime(.0001, t1);
    env.connect(out);
    // Two formant resonances in parallel plus a warm direct path.
    const direct = audioCtx.createBiquadFilter();
    direct.type = "lowpass";
    direct.frequency.value = clamp(note.formant2 * .8, 700, 4200);
    direct.Q.value = .4;
    const directGain = audioCtx.createGain();
    directGain.gain.value = .55;
    direct.connect(directGain); directGain.connect(env);
    const formantPaths = [];
    for (const [freq, q, level] of [[note.formant1, 2.2, .5], [note.formant2, 3.2, .75]]) {
      const filter = audioCtx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(freq * .92, t0);
      filter.frequency.linearRampToValueAtTime(freq * 1.08, t1); // vowel movement
      filter.Q.value = q;
      const fg = audioCtx.createGain();
      fg.gain.value = level;
      filter.connect(fg); fg.connect(env);
      formantPaths.push(filter, fg);
    }
    const voices = [];
    const makeOsc = (type, mult, level) => {
      const osc = audioCtx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(40, note.freqStart * mult), t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, note.freqMid * mult), tMid);
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, note.freqEnd * mult), t1);
      const og = audioCtx.createGain();
      og.gain.value = level;
      osc.connect(og);
      og.connect(direct);
      for (let i = 0; i < formantPaths.length; i += 2) og.connect(formantPaths[i]);
      voices.push(osc, og);
      return osc;
    };
    const fundamental = makeOsc(note.wave, 1, 1);
    makeOsc("sine", 2, note.harmonic);
    if (note.harmonic > .28) makeOsc("sine", 3, note.harmonic * .35);
    // Vibrato / trill.
    let lfo = null, lfoGain = null;
    if (note.vibratoDepth > .01 && typeof audioCtx.createOscillator === "function") {
      lfo = audioCtx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = note.vibratoRate;
      lfoGain = audioCtx.createGain();
      lfoGain.gain.value = note.freqStart * (2 ** (note.vibratoDepth / 12) - 1);
      lfo.connect(lfoGain);
      lfoGain.connect(fundamental.frequency);
    }
    // Breath noise through the upper formant.
    let breathSource = null, breathGain = null, breathFilter = null;
    if (noise && note.breath > .01 && typeof audioCtx.createBufferSource === "function") {
      breathSource = audioCtx.createBufferSource();
      breathSource.buffer = noise;
      breathSource.loop = true;
      breathFilter = audioCtx.createBiquadFilter();
      breathFilter.type = "bandpass";
      breathFilter.frequency.value = note.formant2;
      breathFilter.Q.value = .8;
      breathGain = audioCtx.createGain();
      breathGain.gain.setValueAtTime(0, t0);
      breathGain.gain.linearRampToValueAtTime(note.gain * note.breath, t0 + note.duration * .35);
      breathGain.gain.exponentialRampToValueAtTime(.0001, t1);
      breathSource.connect(breathFilter);
      breathFilter.connect(breathGain);
      breathGain.connect(out);
    }
    const nodes = [out, env, direct, directGain, ...(pannerNode ? [pannerNode] : []), ...formantPaths, ...voices,
      ...(lfo ? [lfo, lfoGain] : []),
      ...(breathSource ? [breathSource, breathFilter, breathGain] : [])];
    for (const n of nodes) active.add(n);
    fundamental.onended = () => {
      for (const n of nodes) {
        active.delete(n);
        try { n.disconnect?.(); } catch { /* gone */ }
      }
    };
    for (const osc of voices.filter(n => typeof n.start === "function")) {
      osc.start(t0); osc.stop(t1 + .06);
    }
    if (lfo) { lfo.start(t0); lfo.stop(t1 + .06); }
    if (breathSource) { breathSource.start(t0); breathSource.stop(t1 + .06); }
  }
  return plan.duration;
}
export function vocalise(c, w, text = "", kind = "reply", opts = {}) {
  const v = ensureVoice(c);
  if (!v) return { played: false, reason: "no-creature" };
  const now = opts.now ?? (globalThis.performance?.now?.() ?? Date.now());
  // Cheap gates first: thoughtText can change many times a second, and
  // phrase generation must never run for a mutter that will not play.
  const blocked = (reason, retryAfterMs = 250) => ({
    played: false, reason, retryAfterMs,
    ...(opts.includePlan ? { plan: planVocalisation(c, w, text, kind, opts) } : {})
  });
  if (!v.enabled) return blocked("muted", Infinity);
  if (!unlocked || !audioCtx) {
    if (kind === "greeting")
      pendingGreeting = { c, w, text, at: Date.now() };
    return blocked("locked", 250);
  }
  if (audioCtx.state && audioCtx.state !== "running") {
    // iOS can leave a context suspended/interrupted after unlock. Do not
    // schedule inaudible notes or count them as heard; ask it to resume
    // and let the thought-bubble queue retry on the next frame.
    try {
      const resumed = audioCtx.resume?.();
      if (resumed && typeof resumed.then === "function")
        resumed.then(() => flushPendingGreeting()).catch(() => {});
    } catch { /* retry will report locked again */ }
    if (kind === "greeting")
      pendingGreeting = { c, w, text, at: Date.now() };
    return blocked("locked", 250);
  }
  // Thinking aloud is welcome often; ambient stays occasional. A reply
  // interrupts a mutter, but a mutter never talks over a reply. Replies
  // and greetings bypass the start-rate gate so they are never lost
  // merely because a soft thought mutter has just begun.
  const minGap = kind === "ambient" ? 42000 : kind === "thought" ? 750 : 0;
  if (!opts.force && now - lastPlayedAt < minGap)
    return blocked("rate-limited", Math.max(50, minGap - (now - lastPlayedAt)));
  if (!opts.force && kind === "thought" && now < activeUntil)
    return blocked(lastKindPlayed === "thought" ? "thought-playing" : "reply-playing",
      Math.max(50, activeUntil - now));
  const plan = planVocalisation(c, w, text, kind, opts);
  try {
    if (kind !== "thought" || now >= activeUntil) stopVoice();
    renderPlan(plan);
  } catch {
    // Partial failure mid-phrase: silence whatever notes were already
    // scheduled so a broken phrase never half-plays uncounted.
    try { stopVoice(); } catch { /* already stopped */ }
    activeUntil = 0;
    return { played: false, reason: "audio-error", plan };
  }
  lastPlayedAt = now;
  lastKindPlayed = kind;
  activeUntil = now + plan.duration * 1000;
  v.counters.total++;
  v.counters[kind] = (v.counters[kind] || 0) + 1;
  v.lastKind = kind;
  v.lastSyllables = plan.syllables;
  v.lastPitch = plan.profile.basePitch;
  v.lastProsody = { ...plan.prosody, novelty: plan.novelty, signature: plan.signature };
  v.history.push({
    sig: plan.signature, kind, syllables: plan.syllables,
    intervals: plan.intervals, types: plan.notes.map(n => n.type)
  });
  v.history = v.history.slice(-24);
  evolveGrammar(c, plan);
  return { played: true, plan };
}

// --- Thought-bubble voice queue -------------------------------------------
// Every new own bubble (💭 text and marker bubbles alike, whether or not
// the producing system remembered to set c.thought) is queued once and
// retried until it actually plays. Previously the frame loop marked a
// thought as heard before calling vocalise(), so a thought blocked by
// the rate limit, a playing reply, or a not-yet-unlocked iPhone audio
// context was silently dropped forever — he only sounded when talked to.
export function createThoughtVoiceState() {
  return { base: "", timer: 0, occurrence: 0, queue: [] };
}
export function clearThoughtVoiceQueue(state) {
  if (state && Array.isArray(state.queue)) state.queue.length = 0;
}
export function queueThoughtVoice(state, text, key, now) {
  if (!state || !Array.isArray(state.queue)) return false;
  const itemKey = String(key || text || "thinking");
  if (state.queue.some(item => item.key === itemKey)) return false;
  state.queue.push({
    key: itemKey,
    text: txt(text || "thinking", 240) || "thinking",
    queuedAt: now,
    lastSeenAt: now
  });
  // A generous but bounded FIFO: rapid bubble changes are heard in
  // order, while a long locked/muted spell cannot build a stale backlog.
  if (state.queue.length > 8) state.queue.splice(0, state.queue.length - 8);
  return true;
}
function thoughtBubbleSpokenText(c, bubble) {
  const visible = String(bubble || "")
    .replace(/^[\s💭💤💡🐾📺🧱❓🔧🏡🏠🎠🤩😭♥♪!…☀✿⚑]+/u, "")
    .trim();
  if (visible.length >= 3) return visible;
  return txt(c?.thoughtText || c?.inner?.currentThought || "thinking", 240) || "thinking";
}
export function serviceThoughtBubbleVoice(state, c, w, now, opts = {}) {
  if (!state || !Array.isArray(state.queue) || !c)
    return { queued: false, played: false, pending: 0, reason: "no-state" };
  const bubble = String(c.bubble || "").trim();
  const replyShowing = c.replyBubbleTimer > 0 && c.replyBubble &&
    c.replyBubbleKind !== "thinking";
  const ownBubbleShowing = !replyShowing && c.bubbleTimer > 0 &&
    bubble && bubble !== "z";
  let queued = false;
  let currentKey = "";
  if (ownBubbleShowing) {
    const timer = finite(c.bubbleTimer, 0);
    // A new occurrence is a changed bubble, or the same bubble whose
    // timer was reset/reissued. thoughtText alone changing does not
    // retrigger the same visible bubble.
    if (state.base !== bubble || timer > state.timer + .3) {
      state.occurrence++;
      currentKey = `bubble-${state.occurrence}|${bubble}`;
      queued = queueThoughtVoice(
        state, thoughtBubbleSpokenText(c, bubble), currentKey, now);
    } else {
      currentKey = `bubble-${state.occurrence}|${bubble}`;
    }
    state.base = bubble;
    state.timer = timer;
  } else if (!replyShowing) {
    state.base = "";
    state.timer = 0;
  }
  for (const item of state.queue)
    if (item.key === currentKey) item.lastSeenAt = now;
  // Keep a blocked mutter while its bubble is visible and for a short
  // grace period after it fades (unlock tap / reply finishing), then
  // drop it rather than vocalising a stale thought much later.
  state.queue = state.queue.filter(item =>
    item.key === currentKey || now - item.lastSeenAt <= 3500);
  if (!state.queue.length)
    return { queued, played: false, pending: 0, reason: "empty", currentKey };
  if (replyShowing)
    return { queued, played: false, pending: state.queue.length,
      reason: "reply-showing", currentKey };
  const head = state.queue[0];
  const result = vocalise(c, w, head.text, "thought", { ...opts, now });
  if (result.played) {
    state.queue.shift();
    return { queued, played: true, pending: state.queue.length,
      reason: "played", currentKey, plan: result.plan };
  }
  if (result.reason === "muted") clearThoughtVoiceQueue(state);
  else if (result.reason === "audio-error") state.queue.shift();
  return { queued, played: false, pending: state.queue.length,
    reason: result.reason, retryAfterMs: result.retryAfterMs, currentKey };
}

export function voiceSummary(c, w) {
  const v = ensureVoice(c), p = voiceProfile(c, w);
  return {
    ...p, unlocked: voiceUnlocked(), counters: { ...v.counters },
    lastKind: v.lastKind, lastSyllables: [...v.lastSyllables],
    historySize: v.history.length,
    lastProsody: { ...v.lastProsody },
    grammar: {
      generation: v.grammar.generation, roots: v.grammar.roots.length,
      patterns: v.grammar.patterns.length, complexity: round(v.grammar.complexity),
      invented: v.grammar.invented, uses: v.grammar.uses
    },
    learningState: { ...v.learning }
  };
}
export function voiceContext(c, w) {
  const s = voiceSummary(c, w);
  return `Natural Thronglet voice v2: formant chirps/squeaks/trills/hums/babble, never monotone or repeated; I mutter softly while thinking and reply brighter. Prosody encodes certainty ${Math.round(s.certainty * 100)}%, curiosity ${Math.round(s.curiosity * 100)}%, council ${s.councilVoice || "settling"}→${s.councilWinner || "thinking"}, workspace ${s.leader || "settling"}, genome gen ${s.generation}, syllable grammar gen ${s.grammar.generation}. NOT human text-to-speech. Mood ${s.mood}, pitch ~${s.basePitch}Hz, sound ${s.enabled ? "on" : "muted"}.`.slice(0, 280);
}
export function voiceFactualReply(c, w, text) {
  const t = String(text || "").toLowerCase();
  if (!/your (natural )?(voice|sound)|thronglet sound|chirp|squeak|babbl|can i hear|hear you|speak aloud|vocal|monotone|repetitive|thinking aloud|mutter|prosody|voice.*intelligen/.test(t))
    return null;
  const s = voiceSummary(c, w);
  return `Yes, caretaker — this is my natural computer-creature sound, not a human voice reading words, and not a monotone loop. I generate every phrase afresh: formant-shaped chirps, squeaks, trills, hums, coos and babbling syllables${s.lastSyllables.length ? ` like “${s.lastSyllables.join(" ")}”` : ""}, with bending pitch, vibrato, breath and irregular rhythm. I mutter softly while my thought bubbles show, then reply brighter. My prosody carries my mind: certainty ${Math.round(s.certainty * 100)}% settles downward, curiosity ${Math.round(s.curiosity * 100)}% rises and asks; my ${s.councilVoice || "inner"} council voice and ${s.leader || "workspace"} stream colour the tempo and timbre. My invented syllable grammar is generation ${s.grammar.generation} with ${s.grammar.roots} roots, evolving as I use it and as we talk (${s.interactions} conversations have tuned me). An anti-repeat memory scores each new phrase against my last ${s.historySize}, so I never sing quite the same thing twice. Right now I feel ${s.mood} at about ${s.basePitch}Hz; sound is ${s.enabled ? "on" : "muted"} — tap 🔊 once so your iPhone allows audio, and listen while I think. I have vocalised ${s.counters.total} times.`.slice(0, 1600);
}
