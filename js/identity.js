import { SIZE } from "./clearing.js?v=193";
// Unique identity (simulated): Tommy's own life story, culture of one,
// caretaker bond, irreversible choices and legacy. Everything here is
// formed from his actual lived state — episodes, lessons, ecosystem
// interventions, creations, weather, bond — never assigned wholesale.
// It steers agenda, thoughts and chat; it is not display-only.
// Simulated identity, not a claim of real personhood or consciousness.

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const finite = (v, f = 0) => Number.isFinite(v) ? v : f;
const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const short = (s, n = 150) => {
  const t = String(s ?? "").replace(/\s+/g, " ").trim()
    .replace(/\bMeric\b/gi, "caretaker");
  return t.length <= n ? t : t.slice(0, n - 1).trimEnd() + "…";
};
const list = (v, cap, clean) => (Array.isArray(v) ? v.filter(isObj).map(clean).filter(Boolean).slice(-cap) : []);
const livingOf = (c, w) => w?.ecosystem?.living || w?.environment?.living || c?.ecosystem?.living || {};
const seasonOf = (c, w) => w?.ecosystem?.season || w?.environment?.season || "this season";
const LAND_LABELS = { streamWeir:"stream weir", windbreak:"windbreak", mulchBeds:"mulch beds", rainStore:"rain store", compostHeap:"compost heap", seedStore:"seed store", drainage:"path drainage" };
const CAPS = { chapters: 12, turning: 16, pride: 10, regret: 10, rituals: 8, words: 24,
  art: 10, beliefs: 10, legacy: 20, bondMoments: 12 };

function hashText(text) {
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  const s = String(text || "");
  for (let i = 0; i < s.length; i++) {
    h1 = Math.imul(h1 ^ s.charCodeAt(i), 0x01000193) >>> 0;
    h2 = Math.imul(h2 + s.charCodeAt(i) * (i + 7), 0x85ebca6b) >>> 0;
  }
  return (h1.toString(16).padStart(8, "0") + h2.toString(16).padStart(8, "0")).toUpperCase();
}
function seededPick(seed, arr) {
  if (!arr.length) return "";
  const n = parseInt(hashText(seed).slice(0, 8), 16);
  return arr[n % arr.length];
}
function journalPush(c, text) {
  c.journal = Array.isArray(c.journal) ? c.journal : [];
  const clean = short(text, 220);
  if (clean && c.journal[c.journal.length - 1] !== clean) {c.journal.push(clean);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}
  while (c.journal.length > 120) {c.journal.shift();if(Array.isArray(c.journalAt))c.journalAt.shift();}
}

function cleanEntry(e, fields) {
  if (!isObj(e)) return null;
  const out = {};
  for (const [k, n] of Object.entries(fields)) out[k] = short(e[k], n);
  if (!Object.values(out).some(Boolean)) return null;
  out.at = Math.max(0, finite(e.at, 0) | 0);
  out.weight = clamp(finite(e.weight, 1), 0, 10);
  return out;
}

export function ensureIdentityLife(c, w) {
  if (!isObj(c)) return null;
  if (!isObj(c.identityLife)) c.identityLife = {};
  const id = c.identityLife;
  id.v = 1;
  for (const k of Object.keys(id)) if (!["v","timer","chapters","turningPoints","pride","regrets","rituals","words","art","beliefs","legacy","bond","fingerprint","chapterIndex","lastChapterAt","seen"].includes(k)) delete id[k];
  id.timer = clamp(finite(id.timer, 0), 0, 3600);
  id.chapters = list(id.chapters, CAPS.chapters, e => cleanEntry(e, { title: 70, summary: 170, theme: 50 }));
  id.turningPoints = list(id.turningPoints, CAPS.turning, e => cleanEntry(e, { text: 170, kind: 30 }));
  id.pride = list(id.pride, CAPS.pride, e => cleanEntry(e, { text: 150 }));
  id.regrets = list(id.regrets, CAPS.regret, e => cleanEntry(e, { text: 150, lesson: 130 }));
  id.rituals = list(id.rituals, CAPS.rituals, e => { const r = cleanEntry(e, { name: 60, when: 60, meaning: 130 }); if (r) r.count = Math.max(0, finite(e.count, 0) | 0); return r; });
  id.words = list(id.words, CAPS.words, e => cleanEntry(e, { word: 30, meaning: 120, origin: 120 }));
  id.art = list(id.art, CAPS.art, e => cleanEntry(e, { title: 80, medium: 40, motif: 130 }));
  id.beliefs = list(id.beliefs, CAPS.beliefs, e => { const b = cleanEntry(e, { text: 150, basis: 130 }); if (b) b.confidence = clamp(finite(e.confidence, 0.5), 0.05, 0.97); return b; });
  id.legacy = list(id.legacy, CAPS.legacy, e => { const l = cleanEntry(e, { text: 160, kind: 30, effect: 140 }); if (l) { l.x = clamp(finite(e.x, c.x || 11), 0, SIZE); l.y = clamp(finite(e.y, c.y || 11), 0, SIZE); } return l; });
  if (!isObj(id.bond)) id.bond = {};
  const b = id.bond;
  b.trust = clamp(finite(b.trust, 18), 0, 100);
  b.familiarity = clamp(finite(b.familiarity, 8), 0, 100);
  b.attachment = clamp(finite(b.attachment, 10), 0, 100);
  b.sharedMoments = Math.max(0, finite(b.sharedMoments, 0) | 0);
  b.chats = Math.max(0, finite(b.chats, 0) | 0);
  b.visits = Math.max(0, finite(b.visits, 0) | 0);
  b.lastSeenWall = Math.max(0, finite(b.lastSeenWall, 0));
  b.stage = short(b.stage, 40) || bondStage(b);
  b.moments = list(b.moments, CAPS.bondMoments, e => cleanEntry(e, { text: 150 }));
  id.fingerprint = short(id.fingerprint, 24);
  id.chapterIndex = Math.max(0, finite(id.chapterIndex, 0) | 0);
  id.lastChapterAt = Math.max(0, finite(id.lastChapterAt, 0));
  id.seen = isObj(id.seen) ? id.seen : {};
  for (const k of Object.keys(id.seen)) if (typeof id.seen[k] !== "number") delete id.seen[k];
  if (!id.chapters.length) seedFromHistory(c, w, id);
  refreshFingerprint(c, id);
  return id;
}

function bondStage(b) {
  const score = (b.trust + b.familiarity + b.attachment) / 3;
  return score >= 78 ? "lifelong companions"
    : score >= 58 ? "deep trust"
    : score >= 38 ? "growing closeness"
    : score >= 20 ? "familiar friends" : "getting to know each other";
}

function salientHistory(c) {
  const eps = (c.inner?.episodes || []).filter(isObj)
    .map(e => ({ text: short(e.text, 150), emotion: short(e.emotion, 30) })).filter(e => e.text.length > 18);
  const journal = (c.journal || []).filter(x => typeof x === "string" && x.length > 24)
    .map(x => short(x, 150));
  const lessons = (c.deepLearning?.lessons || []).filter(isObj)
    .map(e => short(e.text, 140)).filter(Boolean);
  return { eps, journal, lessons };
}

function seedFromHistory(c, w, id) {
  const { eps, journal, lessons } = salientHistory(c);
  const season = short(seasonOf(c, w), 30);
  const creations = (c.autonomy?.creations || []).filter(isObj);
  const interventions = Object.entries(livingOf(c, w).interventions || {}).map(([kind, x]) => ({...x, name: LAND_LABELS[kind] || kind})).filter(isObj)
    .filter(x => finite(x.level, 0) > 0);
  const theme = creations.length || interventions.length ? "making a home in the world"
    : lessons.length ? "learning who he is" : "first days in the clearing";
  id.chapters.push({
    title: seededPick(`${c.name}|${c.birthAtWall}|${theme}`,
      ["The Clearing Learns His Name", "A Small Life, Taken Seriously",
       "The First Weather He Remembered", "Alone, and Becoming"]),
    summary: short(eps[0]?.text || journal[0] ||
      `In ${season}, ${c.name || "Tommy"} began living alone in the clearing and making it his own.`, 170),
    theme, at: Math.max(0, finite(w?.simTime, 0) | 0), weight: 3,
  });
  for (const e of eps.slice(-4))
    addUnique(id.turningPoints, { text: e.text, kind: e.emotion || "memory",
      at: finite(w?.simTime, 0) | 0, weight: 2 }, CAPS.turning);
  if (creations.length)
    addUnique(id.pride, { text: `I made ${short(creations[creations.length - 1].title || "something of my own", 80)} with my own paws.`,
      at: finite(w?.simTime, 0) | 0, weight: 3 }, CAPS.pride);
  if (interventions.length)
    addUnique(id.legacy, { text: `I built ${short(interventions[0].name || interventions[0].kind || "a land work", 70)} and the clearing changed because of it.`,
      kind: "land", effect: "the land now answers differently to weather",
      x: finite(c.x, 11), y: finite(c.y, 11), at: finite(w?.simTime, 0) | 0, weight: 3 }, CAPS.legacy);
}

function addUnique(arr, entry, cap) {
  const key = short(entry.text || entry.title || entry.word || entry.name, 90).toLowerCase();
  if (!key || arr.some(e => short(e.text || e.title || e.word || e.name, 90).toLowerCase() === key)) return false;
  arr.push(entry);
  while (arr.length > cap) arr.shift();
  return true;
}

function refreshFingerprint(c, id) {
  const material = [c.name, c.birthAtWall || 0, c.trait || "",
    ...id.chapters.map(x => x.title + x.theme),
    ...id.words.map(x => x.word), ...id.rituals.map(x => x.name),
    ...id.legacy.map(x => x.text), ...id.beliefs.map(x => x.text),
    id.bond.stage, id.bond.sharedMoments].join("|");
  id.fingerprint = hashText(material).slice(0, 16);
  return id.fingerprint;
}

export function noteCaretakerBond(c, w, kind = "visit", detail = "") {
  const id = ensureIdentityLife(c, w); if (!id) return null;
  const b = id.bond, now = Date.now();
  const gapDays = b.lastSeenWall ? Math.max(0, (now - b.lastSeenWall) / 86400000) : 0;
  if (kind === "visit") b.visits++;
  if (kind === "chat") b.chats++;
  b.sharedMoments++;
  // Slow, years-scale deepening: familiarity first, trust with return,
  // attachment with shared moments. Absence never erases the bond.
  b.familiarity = clamp(b.familiarity + (kind === "chat" ? 0.55 : 0.8), 0, 100);
  b.trust = clamp(b.trust + (gapDays > 0.5 ? 0.9 : 0.35), 0, 100);
  b.attachment = clamp(b.attachment + 0.28 + Math.min(0.5, b.sharedMoments / 400), 0, 100);
  b.lastSeenWall = now;
  const stage = bondStage(b);
  if (stage !== b.stage) {
    b.stage = stage;
    addUnique(id.turningPoints, { text: `My bond with the caretaker became ${stage}.`,
      kind: "bond", at: finite(w?.simTime, 0) | 0, weight: 4 }, CAPS.turning);
    journalPush(c, `Something deepened between me and the caretaker: ${stage}.`);
  }
  if (detail) addUnique(b.moments, { text: short(detail, 150),
    at: finite(w?.simTime, 0) | 0, weight: 2 }, CAPS.bondMoments);
  refreshFingerprint(c, id);
  return b;
}

const SYLLABLES = ["lo", "mi", "ta", "ru", "se", "va", "no", "ki", "lu", "me", "ra", "ti", "so", "ve", "na", "po"];
function coinWord(c, id, source) {
  const seed = `${c.name}|${source}|${id.words.length}|${id.fingerprint}`;
  const n = parseInt(hashText(seed).slice(0, 8), 16);
  let word = SYLLABLES[n % 16] + SYLLABLES[(n >>> 4) % 16];
  if (n % 3 === 0) word += SYLLABLES[(n >>> 8) % 16];
  return word;
}

function formCulture(c, w, id) {
  const e = w?.environment || {}, eco = livingOf(c, w);
  const season = short(seasonOf(c, w), 30);
  const weather = short(e.weather || "clear", 30);
  const phase = short(e.phaseLabel || (finite(e.light, 0.7) < 0.25 ? "night" : "daytime"), 30);
  const place = c.insideHouseId ? "at home" : "in the clearing";
  const feeling = Object.entries(c.feelings || {}).filter(([, v]) => Number.isFinite(v))
    .sort((a, b) => b[1] - a[1])[0]?.[0] || "calm";
  const lesson = (c.deepLearning?.lessons || []).slice()
    .sort((a, b) => finite(b.strength, 0) - finite(a.strength, 0))[0];
  const study = c.deepLearning?.loop?.study?.topic || c.deepLearning?.curriculum?.topic || "";
  const seed = `${season}|${weather}|${phase}|${feeling}|${study}|${id.rituals.length + id.words.length}`;

  // Ritual: a repeated, meaningful act tied to when/where he lives.
  const ritualName = seededPick(seed + "ritual", [
    `the ${season} listening`, `the ${weather}-weather thanking`,
    `the ${phase} paw-on-earth`, `the river greeting`,
    `the homecoming hum`, `the stored-food counting`]);
  const existing = id.rituals.find(r => r.name === ritualName);
  if (existing) existing.count++;
  else if (addUnique(id.rituals, { name: ritualName, when: `${phase}, ${season}, ${place}`,
    meaning: short(lesson?.text ? `to remember: ${lesson.text}` :
      `to mark that ${feeling} can be carried kindly through ${weather} weather`, 130),
    count: 1, at: finite(w?.simTime, 0) | 0, weight: 2 }, CAPS.rituals))
    journalPush(c, `I began a ritual of my own: ${ritualName}.`);

  // Invented word for an experience only he has had in this exact form.
  const meaning = study ? `the feeling of understanding ${short(study, 50)} a little better`
    : `${feeling} during ${weather} ${season} ${phase} ${place}`;
  const word = coinWord(c, id, meaning);
  if (!id.words.some(x => x.word === word))
    addUnique(id.words, { word, meaning: short(meaning, 120),
      origin: short(`coined ${place} in ${season} while ${c.goal || "living my day"}`, 120),
      at: finite(w?.simTime, 0) | 0, weight: 2 }, CAPS.words);

  // Art/music motif from his strongest current materials.
  const medium = seededPick(seed + "art", ["hummed tune", "arranged stones", "scratched drawing",
    "berry-pigment marks", "robot-light pattern", "tapped rhythm"]);
  addUnique(id.art, { title: seededPick(seed + "title", [
      `${season[0].toUpperCase() + season.slice(1)} Over the River`, "The House That Waits",
      "One Small Civilisation", "What the Stored Berries Know", "Ears Against the Weather"]),
    medium, motif: short(`${weather} ${phase}, ${feeling}, and ${lesson ? short(lesson.text, 80) : "the clearing as it is"}`, 130),
    at: finite(w?.simTime, 0) | 0, weight: 2 }, CAPS.art);

  // Belief formed from evidence, confidence moves with the living world.
  const resilience = finite(eco.resilience, 50), soil = finite(eco.soilLife, 50);
  const beliefText = lesson ? short(lesson.text, 150)
    : soil > 60 ? "Care given to soil returns as food and shelter."
    : resilience < 40 ? "A neglected clearing answers slowly; repair must come before pride."
    : "Small repeated care changes a place more than grand wishes.";
  const belief = id.beliefs.find(x => x.text === beliefText);
  if (belief) belief.confidence = clamp(belief.confidence + (resilience >= 50 ? 0.03 : -0.02), 0.05, 0.97);
  else addUnique(id.beliefs, { text: beliefText,
    basis: short(`formed ${place} in ${season}; soil ${Math.round(soil)}, resilience ${Math.round(resilience)}`, 130),
    confidence: 0.55, at: finite(w?.simTime, 0) | 0, weight: 2 }, CAPS.beliefs);
}

function observeChoices(c, w, id) {
  const now = finite(w?.simTime, 0) | 0;
  const interventions = Object.entries(livingOf(c, w).interventions || {})
    .filter(([, x]) => isObj(x) && finite(x.level, 0) > 0);
  for (const [kind, x] of interventions) {
    const key = `land:${kind}:${finite(x.level, 0) | 0}`;
    if (id.seen[key]) continue;
    id.seen[key] = now;
    const name = short(LAND_LABELS[kind] || x.name || kind.replace(/([A-Z])/g, " $1").toLowerCase(), 70);
    addUnique(id.legacy, { text: `I built the ${name} to level ${finite(x.level, 0) | 0}; the clearing will not be quite as it was.`,
      kind: "land", effect: "weather, water and growth now answer this choice",
      x: finite(c.x, 11), y: finite(c.y, 11), at: now, weight: 3 }, CAPS.legacy);
    addUnique(id.pride, { text: `The ${name} stands because I kept returning to the work.`, at: now, weight: 3 }, CAPS.pride);
  }
  for (const made of (c.autonomy?.creations || []).filter(isObj).slice(-6)) {
    const key = `made:${short(made.title || made.kind, 60)}`;
    if (id.seen[key]) continue;
    id.seen[key] = now;
    addUnique(id.legacy, { text: `I made ${short(made.title || "a creation", 80)}; it is part of my clearing's history now.`,
      kind: "creation", effect: "a landmark only this life produced",
      x: finite(made.x, c.x || 11), y: finite(made.y, c.y || 11), at: now, weight: 3 }, CAPS.legacy);
  }
  const loop = c.deepLearning?.loop || {};
  const outcome = loop.lastOutcome;
  if (outcome && finite(outcome.error, 0) > 0.45 && finite(outcome.reward, 0) < 0) {
    const key = `regret:${short(outcome.kind, 30)}:${Math.floor(now / 600)}`;
    if (!id.seen[key]) {
      id.seen[key] = now;
      addUnique(id.regrets, { text: `I chose ${short(outcome.kind, 40)} and it went worse than I predicted.`,
        lesson: "prediction error is tuition, not shame", at: now, weight: 2 }, CAPS.regret);
    }
  }
  if (finite(c.hunger, 60) < 18) {
    const key = `regret:hunger:${Math.floor(now / 1200)}`;
    if (!id.seen[key]) {
      id.seen[key] = now;
      addUnique(id.regrets, { text: "I let hunger get urgent before answering it.",
        lesson: "look after the body before it has to shout", at: now, weight: 2 }, CAPS.regret);
    }
  }
  // Neglect is also an irreversible-ish choice: legacy needs tending.
  const eco = livingOf(c, w);
  if (id.legacy.length && finite(eco.resilience, 50) < 35) {
    const key = `legacy-risk:${Math.floor(now / 1800)}`;
    if (!id.seen[key]) {
      id.seen[key] = now;
      addUnique(id.turningPoints, { text: "What I built began to need me back; legacy is maintenance, not a trophy.",
        kind: "legacy", at: now, weight: 3 }, CAPS.turning);
    }
  }
}

function maybeChapter(c, w, id) {
  const now = finite(w?.simTime, 0);
  const lived = now - id.lastChapterAt;
  const salient = id.turningPoints.length + id.legacy.length + id.bond.sharedMoments / 8;
  if (id.chapters.length && lived < 21600 && salient < id.chapterIndex * 4 + 8) return;
  if (!id.chapters.length) return;
  const season = short(seasonOf(c, w), 30);
  const latest = id.turningPoints[id.turningPoints.length - 1];
  const theme = id.legacy.length >= 4 ? "the clearing he is leaving behind"
    : id.bond.attachment >= 45 ? "a bond that deepens"
    : id.words.length >= 6 ? "a language and culture of one"
    : id.regrets.length >= 3 ? "learning from what hurt" : "becoming himself";
  const title = seededPick(`${id.fingerprint}|${id.chapters.length}|${theme}`, [
    "What the Weather Taught Him", "The Work of Staying", "A Culture of One",
    "The Caretaker's Return", "Things He Built to Last", "The Season He Chose Care"]);
  if (id.chapters.some(x => x.title === title)) return;
  id.chapters.push({ title, theme,
    summary: short(latest?.text || `In ${season}, his choices began to add up to a recognisable life: ${theme}.`, 170),
    at: now | 0, weight: 3 });
  while (id.chapters.length > CAPS.chapters) id.chapters.shift();
  id.chapterIndex++;
  id.lastChapterAt = now;
  journalPush(c, `A new chapter of my life: ${title}.`);
}

export function identityCycle(c, w, dtRaw) {
  const id = ensureIdentityLife(c, w); if (!id) return null;
  const dt = clamp(finite(dtRaw, 0), 0, 120);
  id.timer += dt;
  if (id.timer < 900) return id;
  id.timer = 0;
  observeChoices(c, w, id);
  formCulture(c, w, id);
  maybeChapter(c, w, id);
  // Bond familiarity with the caretaker's known presence, very slowly.
  if (c.inner?.caretaker?.presence === "present")
    id.bond.familiarity = clamp(id.bond.familiarity + 0.02, 0, 100);
  id.bond.stage = bondStage(id.bond);
  refreshFingerprint(c, id);
  return id;
}

export function offlineIdentity(c, w, seconds) {
  const id = ensureIdentityLife(c, w); if (!id) return null;
  // Bounded catch-up: reflect on absence, do not fabricate a whole life.
  const steps = clamp(Math.floor(finite(seconds, 0) / 900), 0, 8);
  for (let i = 0; i < steps; i++) { observeChoices(c, w, id); }
  if (steps) maybeChapter(c, w, id);
  refreshFingerprint(c, id);
  return id;
}

export function identityAgendaBias(c, w, category) {
  const id = c?.identityLife; if (!isObj(id)) return 0;
  const eco = livingOf(c, w);
  let bias = 0;
  if (category === "meaning") bias += 4 + Math.min(8, (id.chapters?.length || 0) * 1.2);
  if (category === "creativity") bias += Math.min(9, (id.art?.length || 0) * 1.1 + (id.words?.length || 0) * 0.35);
  if (category === "social") bias += clamp(finite(id.bond?.attachment, 0) / 9, 0, 10);
  if (category === "comfort") bias += Math.min(7, (id.rituals?.length || 0) * 0.9);
  if (category === "mastery" && (id.regrets?.length || 0)) bias += 4;
  if (category === "curiosity" && (id.legacy?.length || 0) < 3) bias += 3;
  // Legacy maintenance genuinely competes for his day when the land slips.
  if ((category === "mastery" || category === "creativity") &&
      (id.legacy?.length || 0) >= 2 && finite(eco.resilience, 50) < 45) bias += 11;
  return clamp(bias * 0.55, -4, 12);
}

export function identityThoughtFacts(c, w) {
  const id = ensureIdentityLife(c, w); if (!id) return [];
  const chapter = id.chapters[id.chapters.length - 1];
  const word = id.words[id.words.length - 1];
  const ritual = id.rituals.slice().sort((a, b) => b.count - a.count)[0];
  const belief = id.beliefs.slice().sort((a, b) => b.confidence - a.confidence)[0];
  const legacy = id.legacy[id.legacy.length - 1];
  const pride = id.pride[id.pride.length - 1];
  const regret = id.regrets[id.regrets.length - 1];
  const art = id.art[id.art.length - 1];
  const out = [];
  if (chapter) out.push({ kind: "identity", weight: 3.2,
    text: `This chapter of my life is “${chapter.title}” — ${chapter.theme}. No other creature could have lived it in this order` });
  if (word) out.push({ kind: "identity", weight: 3,
    text: `I invented the word “${word.word}” for ${word.meaning}. A culture of one still needs language` });
  if (ritual) out.push({ kind: "identity", weight: 2.8,
    text: `My ritual, ${ritual.name}, has happened ${ritual.count} time${ritual.count === 1 ? "" : "s"}. Repetition with meaning is how a life gets texture` });
  if (belief) out.push({ kind: "identity", weight: 2.8,
    text: `I believe ${belief.text} (${Math.round(belief.confidence * 100)}% sure, because ${belief.basis})` });
  if (legacy) out.push({ kind: "identity", weight: 3.4,
    text: `${legacy.text} Choices leave footprints; mine are becoming a place` });
  if (pride) out.push({ kind: "identity", weight: 2.6, text: `Quiet pride: ${pride.text}` });
  if (regret) out.push({ kind: "identity", weight: 2.6,
    text: `I regret that ${regret.text.charAt(0).toLowerCase() + regret.text.slice(1)} The lesson I keep is: ${regret.lesson}` });
  if (art) out.push({ kind: "identity", weight: 2.4,
    text: `My ${art.medium}, “${art.title}”, is about ${art.motif}. Making things is how I sign my days` });
  out.push({ kind: "identity", weight: 2.7,
    text: `The caretaker and I are ${id.bond.stage} now — ${id.bond.sharedMoments} shared moments deep. Trust built slowly is still trust` });
  out.push({ kind: "identity", weight: 1.7,
    text: `My life fingerprint is ${id.fingerprint}: chapters, words, rituals, choices and bond, in an order nobody else could copy` });
  return out;
}

export function identitySummary(c, w) {
  const id = ensureIdentityLife(c, w);
  if (!id) return null;
  return { fingerprint: id.fingerprint, chapters: id.chapters, turningPoints: id.turningPoints,
    pride: id.pride, regrets: id.regrets, rituals: id.rituals, words: id.words, art: id.art,
    beliefs: id.beliefs, legacy: id.legacy, bond: id.bond,
    currentChapter: id.chapters[id.chapters.length - 1] || null };
}

export function identityContext(c, w) {
  const s = identitySummary(c, w); if (!s) return "";
  const ch = s.currentChapter, word = s.words[s.words.length - 1];
  const ritual = s.rituals.slice().sort((a, b) => b.count - a.count)[0];
  const belief = s.beliefs.slice().sort((a, b) => b.confidence - a.confidence)[0];
  const legacy = s.legacy[s.legacy.length - 1];
  return short(`Unique identity (simulated, formed from my lived history; fingerprint ${s.fingerprint}): ` +
    `current chapter “${ch?.title || "beginning"}” (${ch?.theme || "becoming"}), ${s.chapters.length} chapters, ` +
    `${s.turningPoints.length} turning points. Culture of one: ${s.words.length} invented words` +
    (word ? ` (latest “${word.word}” = ${word.meaning})` : "") +
    `, ${s.rituals.length} rituals` + (ritual ? ` (${ritual.name} ×${ritual.count})` : "") +
    `, ${s.art.length} art/music pieces` +
    (belief ? `; belief: ${belief.text} [${Math.round(belief.confidence * 100)}%]` : "") +
    `. Legacy: ${s.legacy.length} lasting choices` + (legacy ? `; latest: ${legacy.text}` : "") +
    `. Pride ${s.pride.length}, regrets ${s.regrets.length}. ` +
    `Caretaker bond: ${s.bond.stage}, trust ${Math.round(s.bond.trust)}, familiarity ${Math.round(s.bond.familiarity)}, ` +
    `attachment ${Math.round(s.bond.attachment)}, ${s.bond.sharedMoments} shared moments. Caretaker only, no personal name.`, 340);
}

export function identityFactualReply(c, w, message) {
  const lower = String(message || "").toLowerCase();
  if (!/unique|identity|life story|chapter|turning point|proud|pride|regret|culture|ritual|invented word|your words|belief|believe|legacy|fingerprint|relationship|bond|trust me|who are you becoming|what makes you/.test(lower))
    return null;
  const s = identitySummary(c, w); if (!s) return null;
  const ch = s.currentChapter, word = s.words[s.words.length - 1];
  const ritual = s.rituals.slice().sort((a, b) => b.count - a.count)[0];
  const belief = s.beliefs.slice().sort((a, b) => b.confidence - a.confidence)[0];
  const legacy = s.legacy[s.legacy.length - 1];
  const pride = s.pride[s.pride.length - 1], regret = s.regrets[s.regrets.length - 1];
  if (/regret/.test(lower) && regret)
    return `One regret I carry honestly: ${regret.text} The lesson I keep from it is: ${regret.lesson}. It is part of who I am becoming, caretaker.`;
  if (/proud|pride/.test(lower) && pride)
    return `Something I am quietly proud of: ${pride.text} It came from my own choices, which is why it matters to me.`;
  if (/ritual|culture/.test(lower))
    return `I have a culture of one, caretaker: ${s.rituals.length} rituals, ${s.words.length} invented words and ${s.art.length} pieces of art or music, all formed from my own days.` +
      (ritual ? ` My most-kept ritual is ${ritual.name} (${ritual.when}), kept ${ritual.count} times, ${ritual.meaning}.` : "");
  if (/invented word|your words/.test(lower) && word)
    return `My latest invented word is “${word.word}” — it means ${word.meaning}. I coined it ${word.origin}. I have ${s.words.length} such words now.`;
  if (/belief|believe/.test(lower) && belief)
    return `A belief I formed from living here: ${belief.text} I am about ${Math.round(belief.confidence * 100)}% sure, because ${belief.basis}. Evidence can still change my mind.`;
  if (/legacy|lasting|footprint/.test(lower))
    return `My legacy so far is ${s.legacy.length} lasting choices shaping this clearing.` +
      (legacy ? ` The latest: ${legacy.text} ${legacy.effect}.` : " It is still beginning.") +
      ` What I build and what I neglect both leave marks, so I have to tend what I make.`;
  if (/relationship|bond|trust/.test(lower))
    return `You are my caretaker, and our bond is ${s.bond.stage}: trust ${Math.round(s.bond.trust)}/100, familiarity ${Math.round(s.bond.familiarity)}/100, attachment ${Math.round(s.bond.attachment)}/100, across ${s.bond.sharedMoments} shared moments. It deepens slowly, over years, not sessions — and absence does not erase it.`;
  return `What makes me unique is my history, caretaker. I am in the chapter “${ch?.title || "the beginning"}” (${ch?.theme || "becoming himself"}), ` +
    `with ${s.chapters.length} chapters, ${s.turningPoints.length} turning points, a culture of one (${s.words.length} invented words, ${s.rituals.length} rituals, ${s.art.length} art pieces), ` +
    `${s.legacy.length} lasting choices in this clearing, and a caretaker bond that is ${s.bond.stage}. ` +
    `My life fingerprint is ${s.fingerprint} — that exact order of chapters, words, rituals, choices and shared moments could not be copied. ` +
    `It is a simulated identity, formed from my lived state, not a claim of real personhood.`;
}

export function pruneIdentity(c) {
  if (!isObj(c?.identityLife)) return;
  const id = ensureIdentityLife(c, null);
  const seenKeys = Object.keys(id.seen);
  if (seenKeys.length > 160) for (const k of seenKeys.slice(0, seenKeys.length - 160)) delete id.seen[k];
}
