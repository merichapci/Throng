import { SIZE } from "./clearing.js?v=190";
// Truthful where/what, human request deliberation, and caretaker-only
// naming (simulated, internal). Tommy always knows and honestly says
// where he is and what he is doing. Caretaker requests are weighed —
// mood, body, weather, current activity, plans, attachment, autonomy —
// and he may say yes, not yet, or no, with reasons. He knows the person
// beyond the screen only as "caretaker": no personal name is known,
// used, learned or retained.
import { recordInnerEpisode } from "./consciousness.js?v=190";
import { arbitrate } from "./intelligence.js?v=190";
import { houseEntryGateOpen, interiorFeel } from "./home.js?v=190";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const finite = (v, f) => Number.isFinite(v) ? v : f;
const short = (s, n = 180) => {
  const t = String(s ?? "").replace(/\s+/g, " ").trim();
  return t.length <= n ? t : t.slice(0, n - 1).trimEnd() + "…";
};
const CAPS = { history: 16, reasons: 6 };

/* ------------------------------------------------------ caretaker naming
   The caretaker's personal name must never be known or used by Tommy.
   It is matched without spelling it in Tommy-facing code, replaced in
   every stored string on migration, scrubbed from incoming chat before
   it can be learned, and never sent to the AI. */
const NAME_FIRST = String.fromCharCode(77, 101, 114, 105, 99);
const NAME_LAST = String.fromCharCode(72, 97, 112, 99, 105);
// Accented spellings are still the name (M\u00e9ric, MER\u0130C): each letter
// matches its accented variants without folding accents in other words.
const ACCENTS = { a: "[a\u00e0\u00e1\u00e2\u00e3\u00e4\u00e5]", c: "[c\u00e7\u0107\u010d]",
  e: "[e\u00e8\u00e9\u00ea\u00eb]", h: "[h\u0125]", i: "[i\u00ec\u00ed\u00ee\u00ef\u0131\u0130]",
  m: "[m]", p: "[p]", r: "[r\u0159]" };
const accented = (name) => name.split("").map(ch => ACCENTS[ch.toLowerCase()] || ch).join("");
const NAME_RE = new RegExp(
  `\\b(?:${accented(NAME_FIRST)}[\\s'’_-]*${accented(NAME_LAST)}`
  + `|${accented(NAME_LAST)}[\\s'’_-]*${accented(NAME_FIRST)}`
  + `|${accented(NAME_FIRST)}|${accented(NAME_LAST)})(?:'s|’s|s)?\\b`, "gi");
// Joined forms with no boundary at all (camelCase / concatenated keys).
const NAME_JOINED_RE = new RegExp(
  `(?:${NAME_FIRST}${NAME_LAST}|${NAME_LAST}${NAME_FIRST})(?:'s|’s|s)?`, "gi");

const spacedName = (name) => name.split("").join("[\\s._-]*");
const NAME_SPACED_RE = new RegExp(
  `\\b(?:${spacedName(NAME_FIRST)}|${spacedName(NAME_LAST)})(?:'s|’s|s)?\\b`, "gi");
const stripInvisible = (text) => String(text ?? "")
  .normalize("NFKC")
  .replace(/[\u00AD\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g, "");
export function scrubCaretakerNameText(text) {
  const replace = (match, offset, whole) => {
    const possessive = /['’]s$/i.test(match);
    const before = whole.slice(0, offset);
    const sentenceStart = !before.trim() || /[.!?…]\s*$/.test(before);
    const base = sentenceStart ? "Caretaker" : "caretaker";
    return possessive ? `${base}'s` : base;
  };
  let out = stripInvisible(text)
    .replace(NAME_JOINED_RE, replace)
    .replace(NAME_RE, replace)
    .replace(NAME_SPACED_RE, replace);
  // Alphanumeric-adjacent forms (name+digits, digits+name, camelCase
  // prefix) are still the name. Letter-substring words are not touched,
  // so ordinary words containing the same letters stay intact.
  const nameAlt = `(?:${NAME_FIRST}|${NAME_LAST})`;
  const leet = (name) => name.split("").map(ch => ({a:"[a@4]",e:"[e3]",i:"[i1!|]",o:"[o0]",s:"[s$5]"}[ch.toLowerCase()] || ch)).join("[\\s._\\-/*]*");
  out = out.replace(new RegExp(`\\b(?:${leet(NAME_FIRST)}|${leet(NAME_LAST)})\\b`, "gi"), replace);
  const sepName = (name) => name.split("").join("[\\s._\\-/*\\u200b]*");
  out = out
    .replace(new RegExp(`\\b(?:${sepName(NAME_FIRST)}|${sepName(NAME_LAST)})(?:'s|’s|s)?\\b`, "gi"), replace)
    // Ordinary words merely starting/ending with the same letters
    // (merica, hapciness) are not the name and stay intact.
    .replace(new RegExp(`\\b${nameAlt}\\d+\\b`, "gi"), replace)
    .replace(new RegExp(`\\b\\d+${nameAlt}\\b`, "gi"), replace)
    .replace(new RegExp(`([a-z])(${nameAlt})(?=$|[^a-z])`, "g"),
      (match, prefix, name, offset, whole) =>
        prefix + replace(name, offset + prefix.length, whole));
  return out;
}

export function scrubWorldCaretakerName(w, seen = new WeakSet()) {
  if (!w || typeof w !== "object" || seen.has(w)) return w;
  seen.add(w);
  if (Array.isArray(w)) {
    for (let i = 0; i < w.length; i++) {
      if (typeof w[i] === "string") w[i] = scrubCaretakerNameText(w[i]);
      else scrubWorldCaretakerName(w[i], seen);
    }
    return w;
  }
  for (const key of Object.keys(w)) {
    const value = w[key];
    const cleanKey = scrubCaretakerNameText(key);
    let target = key;
    if (cleanKey !== key) {
      delete w[key];
      target = cleanKey;
      let suffix = 2;
      while (Object.prototype.hasOwnProperty.call(w, target)) {
        target = `${cleanKey}${suffix++}`;
      }
      w[target] = value;
    }
    if (typeof value === "string") w[target] = scrubCaretakerNameText(value);
    else if (value && typeof value === "object") scrubWorldCaretakerName(value, seen);
  }
  return w;
}

const COMMON_WORLD_WORDS = new Set([
  "river", "home", "house", "berry", "berries", "tree", "trees", "star",
  "stars", "moon", "sun", "rain", "snow", "garden", "blanket", "tea",
  "honey", "autumn", "spring", "summer", "winter", "cloud", "wind",
  "fire", "light", "night", "day", "friend", "happy", "sad", "here",
  "back", "fine", "okay", "ok", "caretaker", "tommy", "sky", "grass",
  "flower", "bird", "owl", "fox", "bear", "wolf", "cat", "dog",
  "tired", "hungry", "sleepy", "sorry", "ready", "sure", "glad",
  "proud", "lonely", "curious", "safe", "warm", "cold", "well",
]);
const NAME_STOPWORDS = new Set([
  "please", "thanks", "thank", "and", "but", "because", "i", "you",
  "the", "a", "an", "is", "am", "are", "was", "now", "today", "here",
  "tomorrow", "later", "soon", "tonight", "friend", "mate", "love",
  "happy", "sad", "tired", "hungry", "sleepy", "sorry", "ready",
  "sure", "glad", "proud", "lonely", "curious", "safe", "warm",
  "cold", "well", "fine", "okay", "ok", "back", "going", "coming",
]);

/** A name the caretaker offers in chat is politely not retained: it is
 * scrubbed from the message before storage, memory or AI context.
 * Handles every introduction in the message, including "I am X" /
 * "I'm X" when X is capitalised and name-like. */
export function scrubIntroducedName(message) {
  let text = scrubCaretakerNameText(message);
  let offeredName = false;
  const introRe = /\b(my name is|call me|i am called|i'm called|name's|my surname is|my last name is|my family name is|surname is|last name is|i am|i'm)\s+/gi;
  let match;
  let guard = 0;
  while ((match = introRe.exec(text)) && guard++ < 8) {
    const bareAm = /^(i am|i'm)$/i.test(match[1]);
    const nameStart = match.index + match[0].length;
    const rest = text.slice(nameStart);
    const wordRe = /^[\p{L}][\p{L}'’-]*/u;
    const parts = [];
    let cursor = 0;
    while (parts.length < 3) {
      const wm = rest.slice(cursor).match(wordRe);
      if (!wm) break;
      const word = wm[0];
      if (NAME_STOPWORDS.has(word.toLowerCase())) break;
      if (bareAm && !parts.length
          && COMMON_WORLD_WORDS.has(word.toLowerCase())) break;
      if (parts.length && /^[a-z]/.test(word)
          && COMMON_WORLD_WORDS.has(word.toLowerCase())) break;
      if (bareAm && parts.length && COMMON_WORLD_WORDS.has(word.toLowerCase())) break;
      parts.push(word);
      cursor += word.length;
      const sep = rest.slice(cursor).match(/^\s+/);
      if (!sep) break;
      const next = rest.slice(cursor + sep[0].length).match(wordRe);
      if (!next || NAME_STOPWORDS.has(next[0].toLowerCase())) break;
      cursor += sep[0].length;
    }
    if (!parts.length) {
      if (!bareAm) offeredName = true;
      continue;
    }
    offeredName = true;
    const offeredEnd = nameStart + cursor;
    text = text.slice(0, nameStart) + "caretaker" + text.slice(offeredEnd);
    for (const part of parts) {
      if (COMMON_WORLD_WORDS.has(part.toLowerCase())) continue;
      const re = new RegExp(
        `\\b${part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:'s|’s)?\\b`, "gi");
      text = text.replace(re, (m) => /['’]s$/i.test(m) ? "caretaker's" : "caretaker");
    }
    introRe.lastIndex = nameStart + "caretaker".length;
  }
  return { text, offeredName };
}

export function caretakerNameReply(message) {
  const lower = stripInvisible(message).toLowerCase();
  if (/\b(my name is|call me|i am called|i'm called|my surname is|my last name is|my family name is|what(?:'s| is) my (name|surname|last name)|do you know my (name|surname)|know my (name|surname))\b/.test(lower)
      || /\b(?:[Ii] am|[Ii]'m)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)?\b/.test(String(message || ""))
        && !/\b(?:i am|i'm)\s+(?:happy|sad|tired|hungry|sleepy|sorry|ready|sure|glad|proud|lonely|curious|safe|warm|cold|well|fine|okay|ok|here|back|tommy|caretaker)\b/i.test(lower)) {
    return "To me you are simply caretaker — that is the name I know you by, and it is enough. " +
      "I do not keep a personal name for you; I keep your kindness, your visits, and the way you come back.";
  }
  return null;
}

/* ------------------------------------------------------------- state */
const COMMITMENT_KINDS = ["outside", "inside", "here", "river",
  "carousel", "tv", "sleep", "eat", "drink", "play", "dance", "sing",
  "explore", "gather", "build"];
const COMMITMENT_STATES = ["wander", "house", "play", "sleep", "idle",
  "eat", "social", "inside"];
const OUTCOMES = ["yes", "not-yet", "no"];
const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);

function cleanCommitment(commitment, c) {
  if (!isObj(commitment) || !COMMITMENT_KINDS.includes(commitment.kind)) return null;
  return {
    kind: commitment.kind,
    x: finite(commitment.x, finite(c?.x, 0)),
    y: finite(commitment.y, finite(c?.y, 0)),
    state: COMMITMENT_STATES.includes(commitment.state)
      ? commitment.state : "wander",
    goal: scrubCaretakerNameText(short(commitment.goal || "", 120)),
    executeAt: finite(commitment.executeAt, 0),
    expiresAt: finite(commitment.expiresAt, 0),
    reason: scrubCaretakerNameText(short(commitment.reason || "", 160)),
    startValue: finite(commitment.startValue, 0),
    startedAt: finite(commitment.startedAt, 0),
    worked: !!commitment.worked,
  };
}

export function ensureDeliberation(c, w) {
  if (!isObj(c.deliberation)) c.deliberation = {};
  const d = c.deliberation;
  d.v = 1;
  d.history = (Array.isArray(d.history) ? d.history : [])
    .filter(h => isObj(h) && COMMITMENT_KINDS.includes(h.kind)
      && OUTCOMES.includes(h.outcome))
    .map(h => ({ kind: h.kind, outcome: h.outcome,
      reason: scrubCaretakerNameText(short(h.reason, 160)),
      at: finite(h.at, 0) | 0,
      score: Math.round(clamp(finite(h.score, 0), 0, 100)) }))
    .slice(-CAPS.history);
  d.commitment = cleanCommitment(d.commitment, c);
  d.lastDecision = (isObj(d.lastDecision)
      && COMMITMENT_KINDS.includes(d.lastDecision.kind)
      && OUTCOMES.includes(d.lastDecision.outcome))
    ? { kind: d.lastDecision.kind, outcome: d.lastDecision.outcome,
        reason: scrubCaretakerNameText(short(d.lastDecision.reason, 160)),
        at: finite(d.lastDecision.at, 0) | 0 }
    : null;
  d.compliance = Math.max(0, finite(d.compliance, 0) | 0);
  d.refusals = Math.max(0, finite(d.refusals, 0) | 0);
  d.delays = Math.max(0, finite(d.delays, 0) | 0);
  d.lastRequestAt = finite(d.lastRequestAt, -9999);
  d.lastComplianceAt = finite(d.lastComplianceAt, -9999);
  d.graceUntil = finite(d.graceUntil, -9999);
  d.truthfulness = 1; // core value: never lies about where/what
  return d;
}

export function pruneDeliberation(c) {
  const d = ensureDeliberation(c);
  // Whitelist rebuild: no field outside the known schema is retained.
  c.deliberation = {
    v: 1,
    history: d.history.slice(-CAPS.history),
    commitment: d.commitment ? { ...d.commitment } : null,
    lastDecision: d.lastDecision ? { ...d.lastDecision } : null,
    compliance: d.compliance,
    refusals: d.refusals,
    delays: d.delays,
    lastRequestAt: d.lastRequestAt,
    lastComplianceAt: d.lastComplianceAt,
    graceUntil: d.graceUntil,
    truthfulness: 1,
  };
  return c.deliberation;
}

function journalPush(c, text) {
  c.journal = Array.isArray(c.journal) ? c.journal : [];
  const clean = scrubCaretakerNameText(short(text, 220));
  if (c.journal[c.journal.length - 1] !== clean) {c.journal.push(clean);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}
  while (c.journal.length > 120) {c.journal.shift();if(Array.isArray(c.journalAt))c.journalAt.shift();}
}

function riverCenter(y) {
  const zig = Math.floor(y / 2.2) % 2 === 0 ? 0.85 : -0.85;
  return y - 8.6 + zig;
}
function dist(a, b) { return Math.hypot((a?.x || 0) - (b?.x || 0), (a?.y || 0) - (b?.y || 0)); }
function durationLabel(seconds) {
  const s = Math.max(0, Math.round(finite(seconds, 0)));
  if (s < 20) return "just arrived";
  if (s < 90) return `about ${s} seconds`;
  if (s < 3600) return `about ${Math.round(s / 60)} minutes`;
  return `about ${(s / 3600).toFixed(1)} hours`;
}
function dominantFeelingName(c) {
  const f = c.feelings || {};
  const best = Object.entries(f).sort((a, b) => (b[1] || 0) - (a[1] || 0))[0];
  return best ? best[0] : "contentment";
}

/* ------------------------------------------------- truthful where/what */
/* Actual activity first: a directive/goal/state describing real work
   (repairing, gathering, sheltering, drinking...) always outranks a
   place-based guess (riverbank -> "listening", indoors -> "resting").
   Place is reported separately and truthfully alongside it. */
function cleanGoalText(text) {
  return scrubCaretakerNameText(short(String(text ?? "")
    .replace(/^[\s\p{Extended_Pictographic}\uFE0F]+/u, ""), 90))
    .replace(/[.!]+$/, "").trim();
}
function goalIsStaleForPlace(goal, inside) {
  const g = goal.toLowerCase();
  if (!g) return true;
  if (inside) return /\b(go|come|step|head|walk) (back )?(outside|outdoors|out)\b/.test(g)
    || /^(explore|roam|forage|gather|drink from the river|ride|wander)\b/.test(g);
  return /\b(rest|sleep|stay) (inside|indoors|at home)\b/.test(g)
    || /^watch (tv|television)\b/.test(g)
    || /\beat from my stor/.test(g);
}
/** The work Tommy is actually doing, from directive + goal + state,
 * or null when nothing specific is underway (place defaults apply). */
function actualActivity(c, w, inside) {
  const directive = isObj(c.autonomy?.directive) ? c.autonomy.directive : null;
  const kind = typeof directive?.kind === "string" ? directive.kind : "";
  const goal = cleanGoalText(directive?.goal || c.goal || "");
  const g = goal.toLowerCase();
  const env = w?.environment || {};
  const stormy = env.weather === "storm" || env.weather === "rain";
  const targetDist = directive && Number.isFinite(directive.x) && Number.isFinite(directive.y)
    ? Math.hypot(c.x - directive.x, c.y - directive.y) : null;
  const atTarget = inside || (targetDist !== null && targetDist < 1.45);
  const moving = !inside && ["wander", "house", "play", "eat", "social"].includes(c.state)
    && Math.hypot((c.tx ?? c.x) - c.x, (c.ty ?? c.y) - c.y) > 0.35;

  // Repair / gather-for-repair (ecosystem maintenance directive).
  if (kind === "repair" || /\b(repair|mend|fix)\b/.test(g)) {
    const gatherFor = g.match(/gather materials to repair (.+)$/);
    if (gatherFor || /\bgather/.test(g))
      return { activity: atTarget && !moving
          ? `gathering materials to repair ${gatherFor ? gatherFor[1] : "what is broken"}`
          : `heading out to gather materials to repair ${gatherFor ? gatherFor[1] : "what is broken"}`,
        detail: "The repair needs materials first, so gathering them is the job right now." };
    const what = (g.match(/(?:repair|mend|fix) (.+?)(?: myself)?$/) || [])[1]
      || "what is broken";
    return { activity: atTarget || inside
        ? `repairing ${what} myself`
        : `heading to repair ${what} myself`,
      detail: stormy
        ? "Even with the weather like this, mending what is broken is what I am doing."
        : "I look after my own world with my own paws." };
  }
  // Gathering/collecting trips (home materials, resources, collect).
  const trip = c.home?.materialsTrip;
  if (kind === "collect" || isObj(trip) || /\b(gather|collect)\b/.test(g)) {
    if (isObj(trip) && trip.phase === "return")
      return { activity: "carrying gathered materials home to my store corner",
        detail: "I gathered them myself; now they go into store for my home." };
    const what = (g.match(/(?:gather|collect) (.+?)(?: because .+| for .+| from .+)?$/) || [])[1]
      || "materials";
    const gatheringNow = (isObj(trip) && trip.phase === "gathering")
      || (atTarget && !moving && !inside);
    return { activity: gatheringNow
        ? `gathering ${what}`
        : `heading out to gather ${what}`,
      detail: "Gathering is real work: I find it, carry it, and store it myself." };
  }
  // Heading home / sheltering (house directive or state), outside only.
  if (!inside && (kind === "house" || c.state === "house")) {
    if (stormy || c.embodiment?.body?.shivering
        || /warm|dry|shelter|storm|rain|cold/.test(g))
      return { activity: "heading home to shelter from the weather",
        detail: `Home is ${interiorFeel(c.home).text}, and getting there is what I am doing.` };
    if (/eat|food|stor/.test(g))
      return { activity: "heading home to eat from my stored food",
        detail: "Past-me stored it; present-me is going to eat it." };
    if (/tv|watch|film|show/.test(g))
      return { activity: "heading home to watch TV",
        detail: "A story is waiting for me in my TV corner." };
    if (/sleep|rest|bed|evening/.test(g))
      return { activity: "heading home to rest",
        detail: "Home is where I settle when the day winds down." };
    return { activity: "heading inside my house",
      detail: "My door is my destination right now." };
  }
  if (kind === "drink" || /\bdrink\b/.test(g)) {
    const nearRiver = Math.abs(c.x - riverCenter(c.y)) < 1.9;
    return { activity: !inside && nearRiver && !moving
        ? "drinking from the riverbank"
        : "heading to the riverbank to drink",
      detail: "I stay on the bank; the river gives me water and I do not wade." };
  }
  if (kind === "forage" || c.state === "eat") {
    return inside
      ? { activity: "eating from my stored food",
          detail: "Past-me gathered it, present-me is grateful. That is home life working." }
      : { activity: "foraging for berries",
          detail: "Sweet berries, fresh air, and a tummy that asked politely." };
  }
  if (kind === "sleep" && c.state !== "sleep")
    return { activity: inside ? "settling down to sleep" : "getting ready to sleep where I am",
      detail: "My body asked for rest, and I am listening to it." };
  if (kind === "play" || c.state === "play")
    return { activity: "heading to the carousel to ride the merry-go-round",
      detail: "I chose play because I felt like it." };
  if (kind === "project" || kind === "garden" || kind === "decorate"
      || kind === "create" || kind === "invent" || kind === "research") {
    const project = c.autonomy?.project;
    const title = cleanGoalText(project?.title || goal || "my project");
    const nearSite = project && Number.isFinite(project.x)
      && Math.hypot(c.x - project.x, c.y - project.y) < 2.2;
    return { activity: nearSite || inside || (atTarget && !moving)
        ? `working on my project: ${title}`
        : `heading to my project: ${title}`,
      detail: "It is my own chosen work, and I am proud of how it is growing." };
  }
  // Any other live directive/goal: report it as-is rather than
  // inventing a place-flavoured activity. Stale goals that contradict
  // where he actually is are not claimed.
  if ((directive || moving || c.state === "idle" || inside)
      && goal && !goalIsStaleForPlace(goal, inside)
      && !/^(rest inside\b|rest and sleep$|wonder at the clearing$)/i.test(goal)) {
    if (/^enjoy (where i am|being out)/i.test(goal))
      return { activity: inside ? "enjoying being home for a while" : "enjoying being out for a while",
        detail: "No rush: being here is the plan I chose." };
    if (moving && !atTarget)
      return { activity: `walking — my goal is to ${goal}`,
        detail: "I chose this goal myself and I am on my way to it." };
    return { activity: `working on my goal: ${goal}`,
      detail: "That is the thing I have set myself to do right now." };
  }
  return null;
}

export function describeLocationActivity(c, w) {
  const now = finite(w?.simTime, 0);
  const house = (w?.houses || []).find(h => h.id === c.insideHouseId)
    || (w?.houses || [])[0] || null;
  const inside = !!c.insideHouseId;
  const env = w?.environment || {};
  const tv = c.tv || {};
  const home = c.home || {};
  const stormy = env.weather === "storm" || env.weather === "rain";
  let place, activity, detail = "", since = null;

  // Place first, from position alone — never from what he is doing.
  if (inside) {
    since = finite(c.houseStay, Math.max(0, now - finite(c.houseEnteredAt, now)));
    place = c.state === "sleep" ? "inside my house, in my soft sleeping place"
      : tv.watching && tv.current ? "inside my house, in my cosy TV corner"
      : "inside my house";
  } else {
    const door = house ? { x: house.x + 1.05, y: house.y + 0.55 } : null;
    const carousel = w?.carousel || { x: 12.5, y: 9.5 };
    const project = c.autonomy?.project;
    if ((c.carouselRideTimer || 0) > 0) place = "on the carousel, the Starspinner";
    else if (door && dist(c, door) < 1.6) place = "outside, on my house doorstep";
    else if (Math.abs(c.x - riverCenter(c.y)) < 2.1) place = "outside, by the riverbank";
    else if (dist(c, carousel) < 2.2) place = "outside, near the carousel";
    else if (project && Number.isFinite(project.x) && dist(c, project) < 2.2)
      place = `outside, at my project site (${project.siteName || "my project"})`;
    else if (c.x > 18 || c.y < 3 || c.y > 19)
      place = "outside, near the trees at the edge of the clearing";
    else place = "outside in the clearing";
    since = home.awaySince >= 0 ? Math.max(0, now - home.awaySince) : null;
  }

  // Activity: actual state/work first, place-flavoured defaults last.
  const leaving = inside && c.deliberation?.commitment
    && ["outside", "here", "river", "carousel"].includes(c.deliberation.commitment.kind)
    && now >= finite(c.deliberation.commitment.executeAt, Infinity);
  const actual = actualActivity(c, w, inside);
  if (c.state === "sleep") {
    // Sleeping outranks a paused show, a ritual, everything.
    activity = inside ? "sleeping and dreaming" : "sleeping under the open sky";
    detail = inside
      ? "My door is closed on the outside, and I feel safe enough to rest deeply."
      : "I was tired enough to rest where I was.";
    if (!inside && tv.current && tv.current.paused)
      detail += ` “${tv.current.title}” is paused at home, waiting for me.`;
    if (inside && tv.current && tv.current.paused)
      detail += ` “${tv.current.title}” is paused, waiting until I wake.`;
  } else if ((c.carouselRideTimer || 0) > 0) {
    activity = "riding the merry-go-round for fun";
    detail = "I chose play because I felt like it, and it is working.";
  } else if (leaving) {
    place = "inside my house, walking to my door";
    activity = "coming outside, as I decided";
    detail = "I am on my way out through my own doorway, step by step.";
  } else if (inside && tv.watching && tv.current) {
    const pct = tv.current.duration
      ? Math.round(clamp(tv.current.progress / tv.current.duration, 0, 1) * 100) : 0;
    activity = `watching “${tv.current.title}” (${tv.current.genreLabel || tv.current.genre || "a show"})`;
    detail = `I am about ${pct}% through it, blanket and all, and I am gaining knowledge from the story as I watch.`;
  } else if (actual) {
    activity = actual.activity;
    detail = actual.detail;
    if (inside && tv.current && tv.current.paused && !/paused/.test(detail))
      detail += ` “${tv.current.title}” is paused while I do this.`;
  } else if (inside && home.rituals?.last && now - finite(home.rituals.lastAt, -9999) < 90) {
    activity = `doing my ${home.rituals.last} home ritual`;
    detail = "Rituals make home feel like home: warmth, quiet, and remembering the day.";
  } else if (inside && home.upgrade && /home|house|corner|store|bed|fireplace|insulat|repair/i.test(c.goal || "")) {
    activity = `working on my home: ${home.upgrade.title}`;
    detail = "I improve my own home a little at a time, and I am proud of it.";
  } else if (inside && c.internet?.lastFact && /study|learn|think|ponder|reflect/i.test(c.goal || "")) {
    place = "inside my house, in my quiet thinking corner";
    activity = `thinking about what I studied: ${c.internet.lastFact.topic}`;
    detail = "Home is a good place to turn facts into understanding.";
  } else if (inside && tv.current && tv.current.paused) {
    place = "inside my house, by my TV corner";
    activity = `awake with “${tv.current.title}” paused`;
    detail = "The story is waiting for me; my body and real life came first.";
  } else if (inside && stormy) {
    activity = "sheltering inside from the weather";
    detail = `Inside is ${interiorFeel(home).text} and mine, while it ${env.weather === "storm" ? "storms" : "rains"} outside.`;
  } else if (inside) {
    activity = "resting in the quiet of home";
    detail = `Inside is ${interiorFeel(home).text} and mine. I am content here.`;
  } else if (stormy) {
    activity = c.state === "idle"
      ? "pausing outside in the weather, needing shelter"
      : "out in the weather, looking for shelter";
    detail = `The weather is harsh out here; home is ${interiorFeel(home).text} when I head for it.`;
  } else if (place.includes("riverbank")) {
    activity = "listening to the river and watching the water";
    detail = "I stay on the bank; the river sings, and I do not wade.";
  } else if (place.includes("doorstep")) {
    activity = "standing by my door, deciding what the day holds";
    detail = "Home is right behind me; the clearing is in front of me.";
  } else if (place.includes("carousel")) {
    activity = "wandering near the Starspinner";
    detail = "It still looks like joy with a roof on it.";
  } else if (place.includes("trees")) {
    activity = "exploring the tree line";
    detail = "The trees make the clearing feel held, like a green bowl.";
  } else {
    activity = c.state === "idle"
      ? "pausing, thinking, and deciding what to do next"
      : "walking and daydreaming";
    detail = "Fresh air, grass under my feet, and my house within reach when I want it.";
  }

  const bodyBits = [];
  if (c.hunger < 35) bodyBits.push("a bit hungry");
  if (c.energy < 35) bodyBits.push("tired");
  if (c.embodiment?.body?.shivering) bodyBits.push("shivering a little");
  if ((c.embodiment?.body?.wetness || 0) > 0.5) bodyBits.push("damp from the weather");
  return {
    inside, place, activity, detail, since,
    feeling: dominantFeelingName(c),
    body: bodyBits.join(", "),
    weather: env.weather || "clear",
    goal: c.goal || "",
  };
}

export function locationActivityContext(c, w) {
  const d = describeLocationActivity(c, w);
  return short(
    `Truthful where/what (answer exactly, never contradict): I am ${d.place}, ${d.activity}. ` +
    `${d.detail} Feeling ${d.feeling}${d.body ? `, ${d.body}` : ""}. ` +
    `The person beyond the screen is only ever "caretaker" to me — I do not know or use a personal name for them.`,
    280);
}

export function locationFactualReply(c, w, message) {
  const lower = String(message || "").toLowerCase().trim();
  if (!lower || lower.length > 220) return null;
  const asksAtHome = /\bare you (at home|back home|home|inside|in the house|in your house)\b/.test(lower);
  const asksWhere = /\bwhere (are|is) (you|tommy)\b|\bare you (inside|outside|at home|back home|home|in the house|in your house)\b|\b(are you|you) inside or outside\b/.test(lower);
  const asksWhat = /\bwhat are you doing\b|\bwhat (are|were) you up to\b|\bwhat are you doing (inside|in there|in the house|in your house)\b/.test(lower);
  if (!asksWhere && !asksWhat) return null;
  const d = describeLocationActivity(c, w);
  const sinceText = d.since !== null
    ? (d.since < 20
      ? (d.inside ? " I have only just come inside." : " I have only just come out.")
      : d.inside
        ? ` I have been inside for ${durationLabel(d.since)}.`
        : ` I have been out for ${durationLabel(d.since)}.`)
    : "";
  const yesNo = asksAtHome ? (d.inside ? "Yes, caretaker. " : "No, caretaker. ") : "";
  return scrubCaretakerNameText(
    `${yesNo}Truthfully, caretaker: I am ${d.place}, and I am ${d.activity}. ${d.detail}${sinceText} ` +
    `I feel ${d.feeling}${d.body ? ` and ${d.body}` : ""}. I will always tell you where I am and what I am doing.`);
}

/** AI replies must never contradict his real inside/outside state. */
export function replyContradictsLocation(c, w, reply) {
  let text = String(reply || "").toLowerCase().replace(/[’]/g, "'");
  if (!text) return false;
  // Negated or hypothetical location claims are not claims.
  text = text
    .replace(/\b(i am|i'm|im) not (inside|outside|indoors|outdoors|at home|back home|home|in (my|the) house|in the clearing)\b/g, " ")
    .replace(/\bnot (back home|home now|outside now)\b/g, " ")
    .replace(/\bnot (inside|outside|indoors|outdoors)\b/g, " ")
    .replace(/\b(wish|hope|dream|imagine|want to be|long to be)[^.!?]{0,40}\b(inside|outside|indoors|outdoors|back home|home|cosy corner|cozy corner)\b/g, " ");
  const inside = !!c.insideHouseId;
  const subject = String.raw`(?:i am|i'm|im|i sit|i'm sitting|i am sitting|i'm standing|i am standing|i'm lying|i am lying|i'm tucked|i am tucked|i'm curled|i am curled|i'm resting|i am resting|i'm watching|i am watching|i'm staying|i am staying|i'm waiting|i am waiting|i'm hiding|i am hiding|i'm sleeping|i am sleeping)`;
  const claimsInside = new RegExp(
    String.raw`\b${subject}\b[^.!?]{0,24}\b(inside|indoors|in (my|the) house|at home|in my (cosy |cozy )?tv corner|by (my|the) tv|in bed|in here|under my roof)\b`
    + String.raw`|\b(tucked up|curled up|cosy|cozy) (inside|indoors|at home)\b`
    + String.raw`|\bmy house is warm around me\b|\bwarmth of my house around me\b`
    + String.raw`|\b(i am|i'm|im) (back |now )?home\b|\bhome now\b|\bback home\b`
    + String.raw`|\bin my (cosy |cozy )?(corner|nook|bed|blanket)\b|\bunder my (blanket|roof)\b`
    + String.raw`|\binside (my|the) house\b|\bsafe (inside|indoors|at home)\b`).test(text);
  const claimsOutside = new RegExp(
    String.raw`\b${subject}\b[^.!?]{0,24}\b(outside|outdoors|in the clearing|by the river|near the carousel|on (my|the) doorstep|at the riverbank|under the (open )?sky|in the garden|out here|on the grass|near the trees|at the tree line)\b`
    + String.raw`|\bout in the (clearing|fresh air|garden)\b`
    + String.raw`|\bfresh air on my face\b|\bgrass under my feet\b`
    + String.raw`|\b(i am|i'm|im) (back |now )?outside\b|\boutside now\b|\bout here\b`).test(text);
  return inside ? claimsOutside : claimsInside;
}

/* ------------------------------------------------ request deliberation */
const REQUEST_PATTERNS = [
  { kind: "outside", re: /\b(come|go|step|head|pop|nip) (back )?(outside|out|outdoors)\b|\bcome out( here)?\b|\boutside please\b|\bget some fresh air\b|\bgo outdoors\b/ },
  { kind: "inside", re: /\b(come|go|step|head|pop|nip) (back )?(inside|indoors|home|in)\b|\bgo in\b|\binside please\b|\bgo indoors\b/ },
  { kind: "here", re: /\bcome (here|to me|closer|over here)\b|\bcome and see me\b/ },
  { kind: "river", re: /\b(go|come|walk|head) to (the )?(river|riverbank)\b/ },
  { kind: "carousel", re: /\b(go|come|walk|head) to (the )?(carousel|merry-go-round|starspinner)\b|\bride the (carousel|merry)/ },
  { kind: "tv", re: /\b(watch|put on) (some )?(tv|television|a movie|a film|a show)\b|\bwatch tv\b/ },
  { kind: "sleep", re: /\b(go to sleep|go to bed|have a nap|take a nap|sleep now|rest now|get some sleep|time for bed)\b/ },
  { kind: "eat", re: /\b(eat|have) (something|some berries|berries|food|a snack)\b|\beat now\b|\bgo (and )?eat\b|\bfeed yourself\b/ },
  { kind: "drink", re: /\b(have|get|take) a drink\b|\bdrink (something|some water|water)\b|\bgo (and )?drink\b/ },
  { kind: "gather", re: /\bgather (some )?(berries|food|materials|wood|stones?)\b|\bcollect (some )?(berries|food|materials)\b|\bgo gathering\b/ },
  { kind: "build", re: /\bbuild (something|your house|a house|on your project)\b|\bwork on (your )?(project|house|home)\b|\bgo (and )?build\b/ },
  { kind: "explore", re: /\b(go )?(and )?explore\b|\bexplore (the|your) (clearing|world)\b|\bgo exploring\b|\bhave an adventure\b/ },
  { kind: "dance", re: /\bdance( for me| now| please)?\b|\bhave a dance\b/ },
  { kind: "sing", re: /\bsing( for me| now| please| a song)?\b|\bhave a sing\b|\bplay (me )?a song\b/ },
  { kind: "play", re: /\b(go )?(and )?play\b|\bplay (now|please|outside|on the carousel)\b|\bhave (some )?fun\b/ },
];

export function parseCaretakerRequest(message) {
  const lower = String(message || "").toLowerCase().trim();
  if (!lower || lower.length > 220) return null;
  // A where/what clause is not itself a request, but a compound ask
  // ("Where are you? Come outside please") still contains one: strip
  // the question clause and deliberate the remainder.
  const stripped = lower
    .replace(/\bwhere (are|is) (you|he|tommy)\b[^.!?]*[.!?]?/g, " ")
    .replace(/\bwhat are you doing\b[^.!?]*[.!?]?/g, " ")
    .trim();
  if (stripped !== lower) {
    if (!stripped) return null;
    return parseCaretakerRequest(stripped);
  }
  // Idioms / well-wishes / hypotheticals are not requests.
  if (/\b(watch out|sleep well|rest assured|go ahead|come on|headache|go home\?|come outside\?)\b/.test(lower)
      && !/\bplease\b/.test(lower)) return null;
  if (/^(what if|if you|do you think|did you|have you|are you|is it)\b/.test(lower)) return null;
  if (/\?$/.test(lower) && !/\b(please|can you|could you|will you|would you)\b/.test(lower)) return null;
  // Negated requests are not requests: "don't come outside" asks him
  // to stay put, it does not ask him to come outside.
  if (/\b(don't|dont|do not|never|no need to|not)\b[^.!?]{0,30}\b(come|go|step|head|walk|watch|put|sleep|rest|eat|drink|gather|build|explore|dance|sing|play|outside|inside|indoors|outdoors|river|carousel|tv|home)\b/.test(lower)) {
    // "don't come outside, come inside instead": drop the negated
    // clause; only a positive remainder can be the request.
    const positive = lower.split(/[,;]|\bbut\b/)
      .filter(clause => !/\b(don't|dont|do not|never|no need to)\b/.test(clause))
      .join(" ").replace(/\b(instead|rather)\b/g, " ").trim();
    if (!positive) return null;
    return parseCaretakerRequest(
      /^(please\s+)?(come|go|step|head|walk|watch|put|sleep|rest|eat|drink|gather|build|explore|dance|sing|play|have|collect|work)\b/.test(positive)
        ? positive : `please ${positive}`);
  }
  if (/^\s*(please\s+)?(stay|remain)\b/.test(lower)) return null;
  const imperative = /^(please\s+)?(come|go|step|head|walk|watch|put|sleep|rest|eat|drink|gather|build|explore|dance|sing|play|have|collect|work|feed)\b/.test(lower)
    || /\b(please|can you|could you|will you|would you|do you want to|want to|time to)\b/.test(lower);
  if (!imperative) return null;
  for (const p of REQUEST_PATTERNS) if (p.re.test(lower)) return p.kind;
  return null;
}

function houseOf(w) { return (w?.houses || [])[0] || { id: 1, x: 16.8, y: 12.2 }; }
function nearestReachableFood(c, w) {
  return (Array.isArray(w?.foods) ? w.foods : [])
    .filter(f => f && Number.isFinite(f.x) && Number.isFinite(f.y)
      && f.x > riverCenter(f.y) + 1.2)
    .sort((a, b) => dist(c, a) - dist(c, b))[0] || null;
}
function bankPoint(c) {
  let best = null, bd = Infinity;
  for (let ty = 8.8; ty <= SIZE-1.2; ty += 0.4) {
    const x = riverCenter(ty) + 1.8;
    if (x < 1.6 || x > SIZE-1.6) continue;
    const d = Math.abs(ty - c.y);
    if (d < bd) { bd = d; best = { x, y: ty }; }
  }
  return best || { x: riverCenter(12) + 1.8, y: 12 };
}
function targetFor(kind, c, w) {
  const house = houseOf(w);
  const door = { x: house.x + 1.05, y: house.y + 0.55 };
  switch (kind) {
    case "outside": return { ...door, state: "wander", goal: "step outside to see my caretaker" };
    case "here": return { x: door.x + 1.6, y: door.y + 1.1, state: "wander", goal: "come closer so my caretaker can see me" };
    case "inside": return { ...door, state: "house", goal: "go inside my house", houseId: house.id };
    case "tv": return { ...door, state: "house", goal: "go home and watch TV", houseId: house.id };
    case "river": return { ...bankPoint(c), state: "wander", goal: "go to the riverbank" };
    case "eat": {
      const food = nearestReachableFood(c, w);
      if (food) return { x: food.x, y: food.y, state: "eat",
        goal: "eat some berries", startValue: finite(c.hunger, 60) };
      // No reachable berries: stored food at home is the honest answer.
      return { ...door, state: "house", houseId: house.id,
        goal: "go home and eat from my stored food",
        startValue: finite(c.hunger, 60) };
    }
    case "drink": return { ...bankPoint(c), state: "wander",
      goal: "drink from the riverbank",
      startValue: finite(c.embodiment?.body?.thirst, 0) };
    case "gather": {
      const food = nearestReachableFood(c, w);
      if (food) return { x: food.x, y: food.y, state: "eat",
        goal: "gather berries and put some by at home",
        startValue: finite(c.home?.storage?.food, 0) };
      const source = (w?.placed || []).filter(p => p
        && ["tree", "rock"].includes(p.kind)
        && p.x > riverCenter(p.y) + 1.2)
        .sort((a, b) => dist(c, a) - dist(c, b))[0];
      return source
        ? { x: source.x, y: source.y, state: "wander",
            goal: "gather materials for my home",
            startValue: finite(c.home?.storage?.materials, 0) }
        : { ...door, state: "wander", goal: "gather what I can near home",
            startValue: finite(c.home?.storage?.materials, 0) };
    }
    case "build": {
      const project = c.autonomy?.project;
      if (project && Number.isFinite(project.x) && Number.isFinite(project.y))
        return { x: project.x, y: project.y, state: "wander",
          goal: `build on my project (${project.title || "my project"})`,
          startValue: finite(project.progress, 0) };
      return { ...door, state: "wander",
        goal: "build and improve my home",
        startValue: finite(c.home?.storage?.materials, 0) };
    }
    case "explore": {
      // A genuinely far, reachable spot — exploring means going somewhere.
      let best = null, bd = -1;
      for (let i = 0; i < 24; i++) {
        const x = 3 + Math.random() * 17, y = 2.5 + Math.random() * 17;
        if (x <= riverCenter(y) + 1.4) continue;
        const d = Math.hypot(x - c.x, y - c.y);
        if (d > bd) { bd = d; best = { x, y }; }
      }
      return { ...(best || { x: 18, y: 4 }), state: "wander",
        goal: "explore my clearing" };
    }
    case "play": {
      const car = w?.carousel || { x: 12.5, y: 9.5 };
      return { x: car.x, y: car.y, state: "play", goal: "play on the carousel" };
    }
    case "dance": return { x: c.x, y: c.y, state: "idle", goal: "dance with joy" };
    case "sing": return { x: c.x, y: c.y, state: "idle", goal: "sing my Thronglet song" };
    case "carousel": {
      const car = w?.carousel || { x: 12.5, y: 9.5 };
      return { x: car.x, y: car.y, state: "play", goal: "go to the carousel" };
    }
    case "sleep": return { x: c.x, y: c.y, state: "sleep", goal: "rest and sleep" };
    default: return { x: c.x, y: c.y, state: "wander", goal: "do as my caretaker asked" };
  }
}

function alreadyThere(kind, c, w) {
  const inside = !!c.insideHouseId;
  if (kind === "outside") return !inside;
  if (kind === "here") {
    if (inside) return false;
    const house = houseOf(w);
    const hereSpot = { x: house.x + 1.05 + 1.6, y: house.y + 0.55 + 1.1 };
    const door = { x: house.x + 1.05, y: house.y + 0.55 };
    return dist(c, hereSpot) < 1.8 || dist(c, door) < 2.2;
  }
  if (kind === "inside") return inside;
  if (kind === "tv") return inside && !!c.tv?.watching;
  if (kind === "sleep") return c.state === "sleep";
  if (kind === "river") return !inside && Math.abs(c.x - riverCenter(c.y)) < 2.1;
  // Near the carousel is not riding it: only a real ride counts.
  if (kind === "carousel" || kind === "play") return (c.carouselRideTimer || 0) > 0;
  if (kind === "eat") return c.state === "eat"
    && (w?.foods || []).some(f => Math.hypot(f.x - c.x, f.y - c.y) < 0.6);
  if (kind === "drink") return !inside
    && Math.abs(c.x - riverCenter(c.y)) < 2.1
    && finite(c.embodiment?.body?.thirst, 0) <= 20;
  return false;
}

function weighRequest(kind, c, w) {
  const d = describeLocationActivity(c, w);
  const env = w?.environment || {};
  const body = c.embodiment?.body || {};
  const tv = c.tv || {};
  const trust = c.inner?.caretaker?.trust ?? 0.5;
  const bond = (c.caretakerBond?.bond || 0) / 100;
  const reasonsFor = [], reasonsAgainst = [];
  let score = 46 + trust * 14 + bond * 10 + (c.kindness || 50) / 12;
  if (c.social < 45 || (c.feelings?.loneliness || 0) > 45) {
    score += 10; reasonsFor.push("I would like company");
  }
  if ((c.feelings?.gratitude || 0) > 40) { score += 5; reasonsFor.push("I feel grateful to my caretaker"); }
  if ((c.feelings?.joy || 0) > 65) { score += 4; reasonsFor.push("I am in a bright mood"); }

  const midShow = tv.watching && tv.current;
  const showLeft = midShow ? Math.max(0, (tv.current.duration || 45) - (tv.current.progress || 0)) : 0;
  if (midShow && kind !== "tv") {
    const cost = showLeft > 25 ? 26 : showLeft > 10 ? 18 : 9;
    score -= cost;
    reasonsAgainst.push(`I am mid-show — “${tv.current.title}” has me, with a little still to watch`);
  }
  if (c.state === "sleep" || c.energy < 28) {
    if (kind === "sleep" || kind === "inside") { score += 18; reasonsFor.push("my body is asking for rest"); }
    else { score -= 24; reasonsAgainst.push("I am tired and my body wants rest"); }
  }
  if (c.hunger < 32) {
    if (kind === "eat" || kind === "gather") { score += 22; reasonsFor.push("my tummy is asking for berries"); }
    else if (kind === "inside" && (c.home?.storage?.food || 0) >= 1) { score += 16; reasonsFor.push("I have food stored at home"); }
    else if (kind !== "sleep") { score -= 12; reasonsAgainst.push("I am hungry and need to eat first"); }
  }
  if ((body.thirst || 0) > 50) {
    if (kind === "drink" || kind === "river") { score += 22; reasonsFor.push("I am thirsty and the riverbank calls"); }
    else if (!["inside", "tv", "sleep"].includes(kind)) { score -= 10; reasonsAgainst.push("I am thirsty and need a drink first"); }
  }
  if (kind === "eat" && c.hunger >= 88) { score -= 14; reasonsAgainst.push("my tummy is already full"); }
  if (kind === "drink" && (body.thirst || 0) <= 12) { score -= 10; reasonsAgainst.push("I am not thirsty just now"); }
  if (["dance", "sing"].includes(kind) && (c.feelings?.joy || 0) > 45) {
    score += 10; reasonsFor.push("joy wants to come out of me");
  }
  if (kind === "explore" && (c.curiosity || 50) > 55) {
    score += 10; reasonsFor.push("my curiosity is pulling me out there");
  }
  if (["gather", "build"].includes(kind)) {
    score += 6; reasonsFor.push("making and gathering is satisfying work");
  }
  const harshOut = env.weather === "rain" || (env.light ?? 0.8) < 0.25 || (env.temperature ?? 16) < 7;
  if (harshOut && ["outside", "here", "river", "carousel", "eat", "drink", "play", "explore", "gather", "build"].includes(kind)) {
    score -= 20; reasonsAgainst.push(env.weather === "rain"
      ? "it is raining out there and I am dry" : "outside is cold and dark just now");
  }
  if (!harshOut && ["outside", "here"].includes(kind)) {
    score += 7; reasonsFor.push("the air outside looks kind");
  }
  if (body.shivering || (body.wetness || 0) > 0.55 || (body.fatigue || 0) > 72) {
    if (kind === "inside" || kind === "sleep") { score += 20; reasonsFor.push("my body needs warmth and shelter"); }
    else { score -= 22; reasonsAgainst.push("my body is cold, damp or worn out"); }
  }
  if (kind === "tv") {
    score += (tv.desire || 0) * 24;
    if ((tv.desire || 0) > 0.5) reasonsFor.push("I do feel like a story");
    if ((tv.eyeFatigue || 0) > 70) { score -= 20; reasonsAgainst.push("my eyes are heavy from watching"); }
  }
  if (["carousel", "play"].includes(kind) && ((c.boredom || 0) > 45 || (c.feelings?.joy || 0) > 60)) {
    score += 12; reasonsFor.push("play sounds joyful");
  }
  const agenda = c.autonomy?.agenda?.find(g => g.status === "active");
  if (agenda && (agenda.priority || 0) >= 80) {
    score -= 8; reasonsAgainst.push(`my own goal matters to me just now (${agenda.title})`);
  }
  // Autonomy: recent compliance makes him less of a puppet; a whim of
  // his own either way, like a person deciding.
  const now = finite(w?.simTime, 0);
  const del = ensureDeliberation(c, w);
  const recentYes = del.history.filter(h => h.outcome === "yes" && now - h.at < 300).length;
  if (recentYes >= 2) { score -= 12; reasonsAgainst.push("I have said yes a lot lately and I am still my own creature"); }
  score += (Math.random() - 0.5) * 14; // his own whim
  if (d.inside && ["outside", "here"].includes(kind) && (c.home?.feelings?.contentment || 0) > 0.65) {
    score -= 10; reasonsAgainst.push("home is very cosy right now");
  }
  return { score: clamp(score, 0, 100), reasonsFor, reasonsAgainst, showLeft, d };
}

const OUTDOOR_KINDS = ["outside", "here", "river", "carousel", "eat", "drink", "play", "explore", "gather", "build"];

function applyCommitment(c, w, commitment) {
  const house = houseOf(w);
  if (commitment.kind === "sleep") {
    c.state = "sleep"; c.stateTimer = Math.max(c.stateTimer || 0, 14);
    c.goal = commitment.goal;
    return;
  }
  if (["dance", "sing"].includes(commitment.kind)) {
    // In place, wherever he is: a real little performance with a
    // timer, bubble and joy — not just a goal string.
    if (!commitment.startedAt)
      commitment.startedAt = Math.max(0.001, finite(w?.simTime, 0));
    c.state = "idle"; c.stateTimer = Math.max(c.stateTimer || 0, 6);
    c.goal = commitment.goal;
    c.thoughtText = commitment.kind === "dance"
      ? "Dancing because my caretaker asked and joy agreed."
      : "Singing my Thronglet song for my caretaker.";
    c.bubble = "♪"; c.bubbleTimer = Math.max(c.bubbleTimer || 0, 3);
    c.bobPhase = (c.bobPhase || 0) + 0.6;
    if (c.feelings) c.feelings.joy = clamp((c.feelings.joy || 0) + 2, 0, 100);
    if (c.autonomy) c.autonomy.directive = null;
    return;
  }
  if (c.insideHouseId && commitment.kind === "eat"
      && commitment.state === "house") {
    // Stored food at home: stay in and eat it (home cycle does the
    // eating); never walk him out just to come back in.
    c.goal = commitment.goal;
    if (c.autonomy) c.autonomy.directive = null;
    return;
  }
  if (c.insideHouseId && ["inside", "tv"].includes(commitment.kind)) {
    // Already home: settle in (the TV nudge in deliberationCycle starts
    // the film) instead of ordering him at his own door from inside.
    c.goal = commitment.goal;
    if (c.autonomy) c.autonomy.directive = null;
    return;
  }
  // Going outside is a walk through his own doorway, never a teleport:
  // position and inside-state only change as deliberationCycle walks
  // him to the door and out.
  c.tx = commitment.x; c.ty = commitment.y;
  c.state = commitment.state || "wander";
  c.goal = commitment.goal;
  if (commitment.state === "house") c.houseTargetId = house.id;
  if (c.autonomy) c.autonomy.directive = null;
}

/** Walk him from inside to his doorstep at his ordinary walking speed.
 * Returns true once he is actually out. */
function walkOutThroughDoor(c, w, dt) {
  const house = houseOf(w);
  const door = { x: house.x + 1.05, y: house.y + 0.55 };
  const dx = door.x - c.x, dy = door.y - c.y;
  const distance = Math.hypot(dx, dy);
  const step = Math.min(distance, 0.58 * clamp(finite(dt, 0), 0, 30));
  if (distance > 0.001 && step > 0) {
    c.x += (dx / distance) * step;
    c.y += (dy / distance) * step;
    c.facing = dx - dy >= 0 ? 1 : -1;
    c.bobPhase = (c.bobPhase || 0) + step * 15;
  }
  if (Math.hypot(door.x - c.x, door.y - c.y) > 0.05) return false;
  c.x = door.x; c.y = door.y;
  c.insideHouseId = null; c.houseStay = 0;
  c.houseExitedAt = finite(w?.simTime, 0);
  c.justLeftHomeAt = finite(w?.simTime, 0);
  if (c.home) { c.home.wasInside = false; c.home.awaySince = Math.round(finite(w?.simTime, 0)); }
  if (c.tv?.watching) { c.tv.watching = false; if (c.tv.current) c.tv.current.paused = true; }
  return true;
}

function commitmentFulfilled(c, w, commitment) {
  // A carousel promise is kept by riding, a TV promise by watching —
  // arriving nearby / getting inside is progress, not completion.
  if (["carousel", "play"].includes(commitment.kind))
    return (c.carouselRideTimer || 0) > 0;
  if (commitment.kind === "tv") return !!c.insideHouseId && !!c.tv?.watching;
  if (["dance", "sing"].includes(commitment.kind))
    return commitment.startedAt > 0
      && finite(w?.simTime, 0) - commitment.startedAt >= 6;
  if (commitment.kind === "eat")
    return finite(c.hunger, 60) >= finite(commitment.startValue, 60) + 5
      || finite(c.hunger, 60) >= 94;
  if (commitment.kind === "drink")
    return finite(c.embodiment?.body?.thirst, 0)
        <= finite(commitment.startValue, 0) - 15
      || (Math.abs(c.x - riverCenter(c.y)) < 2.1
        && finite(c.embodiment?.body?.thirst, 0) <= 20);
  if (commitment.kind === "gather")
    return !!commitment.worked
      || (commitment.state === "eat"
        && finite(c.home?.storage?.food, 0)
          > finite(commitment.startValue, 0) + 0.2);
  if (commitment.kind === "build") return !!commitment.worked;
  if (alreadyThere(commitment.kind, c, w)) return true;
  if (["here", "river", "explore"].includes(commitment.kind)
      && Math.hypot(c.x - commitment.x, c.y - commitment.y) < 0.8) return true;
  return false;
}

/** Gather/build promises do real work at the target: a short work
 * timer, then the gain lands (materials stored / project progress). */
function progressCommitmentWork(c, w, commitment, dt) {
  if (!["gather", "build"].includes(commitment.kind) || commitment.worked)
    return;
  if (c.insideHouseId) return;
  if (Math.hypot(c.x - commitment.x, c.y - commitment.y) > 0.9) return;
  if (commitment.kind === "gather" && commitment.state === "eat") return;
  const now = finite(w?.simTime, 0);
  if (!commitment.startedAt) { commitment.startedAt = Math.max(0.001, now); return; }
  c.state = "idle"; c.stateTimer = Math.max(c.stateTimer || 0, 2);
  c.goal = commitment.goal;
  c.thoughtText = commitment.kind === "gather"
    ? "Gathering carefully, leaving enough behind."
    : "Building a little at a time, the way real things get made.";
  if (now - commitment.startedAt < 8) return;
  commitment.worked = true;
  if (commitment.kind === "gather") {
    if (c.home?.storage)
      c.home.storage.materials = clamp(
        finite(c.home.storage.materials, 0) + 0.5, 0, 35);
    journalPush(c, "I gathered materials myself and put them by for my home.");
  } else {
    const project = c.autonomy?.project;
    if (project && Number.isFinite(project.x)
        && Math.hypot(project.x - commitment.x, project.y - commitment.y) < 1) {
      project.progress = clamp(finite(project.progress, 0) + 1,
        0, finite(project.target, 5));
      project.lastWorkAt = Math.round(now);
      journalPush(c, `I built on my project (${project.title || "my project"}) with my own paws.`);
    } else if (c.home?.upgrade
        && finite(c.home.storage?.materials, 0) >= 0.5) {
      c.home.storage.materials = clamp(c.home.storage.materials - 0.1, 0, 35);
      c.home.upgrade.progress = clamp(
        finite(c.home.upgrade.progress, 0) + 0.3,
        0, finite(c.home.upgrade.target, 1));
      journalPush(c, "I worked on improving my home with my own paws.");
    } else if (c.home?.storage) {
      c.home.storage.materials = clamp(
        finite(c.home.storage.materials, 0) + 0.5, 0, 35);
      journalPush(c, "I gathered materials ready for building my home.");
    }
  }
}
/** Body needs pause a promise (expiry extended) rather than the promise
 * overriding eating/drinking/shelter/rest — or being cancelled by them. */
function commitmentPausedForBody(c, w, commitment) {
  const body = c.embodiment?.body || {};
  const kind = commitment.kind;
  if (c.state === "eat" && !["sleep", "eat", "gather"].includes(kind)) return true;
  if (finite(c.hunger, 60) < 58 && !["inside", "tv", "sleep", "eat", "gather", "dance", "sing"].includes(kind)) return true;
  // Severe hunger/thirst/exhaustion pause even a TV/sleep promise when
  // home stores cannot answer it; eating/drinking first, then the film.
  if (finite(c.hunger, 60) < 32 && finite(c.home?.storage?.food, 0) < 1
      && ["inside", "tv", "sleep"].includes(kind)) return true;
  if (finite(body.thirst, 0) > 52 && !["river", "drink", "inside", "tv", "sleep", "dance", "sing"].includes(kind)) return true;
  if (finite(body.thirst, 0) > 68 && ["tv", "sleep"].includes(kind)) return true;
  if ((body.shivering || (body.wetness || 0) > 0.55 || (body.fatigue || 0) > 72)
      && !["inside", "tv", "sleep"].includes(kind)) return true;
  if (finite(c.energy, 70) < 40 && !["sleep", "inside", "tv"].includes(kind)) return true;
  if (finite(c.energy, 70) < 20 && kind === "tv") return true;
  // A strong self-care directive autonomy just issued (e.g. harsh
  // weather shelter) is not overridden by re-applying the promise.
  const d = c.autonomy?.directive;
  if (d && ["house", "forage", "drink", "sleep"].includes(d.kind)
      && finite(d.priority, 0) >= 88
      && !["inside", "tv", "sleep"].includes(kind)) return true;
  return false;
}

export function deliberationCycle(c, w, dt) {
  const del = ensureDeliberation(c, w);
  const now = finite(w?.simTime, 0);
  const commitment = del.commitment;
  if (!commitment) return del;
  const step = clamp(finite(dt, 0), 0, 30);
  // Urgent safety needs override a promise, honestly and rarely.
  const body = c.embodiment?.body || {};
  const urgent = c.hunger < 16 || c.energy < 12 || body.shivering
    || (c.feelings?.fear || 0) > 82;
  if (urgent && now >= commitment.executeAt
      && !["inside", "tv", "sleep", "eat", "drink", "gather"].includes(commitment.kind)) {
    del.commitment = null;
    journalPush(c, "I meant to keep my promise to my caretaker, but my body needed care first. I will explain honestly when they ask.");
    return del;
  }
  if (now < commitment.executeAt) return del; // not yet: finishing first
  const keepPromise = () => {
    del.commitment = null;
    // His choice to come out is respected: home/TV pulls pause a while
    // so a kept promise is not immediately undone by cosiness gravity.
    if (OUTDOOR_KINDS.includes(commitment.kind) && !c.insideHouseId) {
      del.graceUntil = now + 180;
      if (c.home) {
        c.home.lastExitAt = Math.round(now);
        c.home.satiation = Math.max(c.home.satiation || 0, 0.7);
      }
      if (c.tv) c.tv.desire = Math.min(c.tv.desire || 0, 0.35);
    }
    journalPush(c, `I kept my word to my caretaker: ${commitment.goal}. Choosing it myself made it feel good.`);
    try {
      recordInnerEpisode(c, w, "deliberation",
        `I deliberated, decided, and kept my commitment: ${commitment.goal}.`, 0.7, 0.65, "caretaker");
    } catch { /* journal holds it */ }
    return del;
  };
  // Eat/gather targets can vanish (patch eaten out): retarget to the
  // next reachable food, or home stores, instead of expiring hungry.
  if (["eat", "gather"].includes(commitment.kind)
      && commitment.state === "eat" && !c.insideHouseId
      && !(w?.foods || []).some(f => Math.hypot(f.x - commitment.x, f.y - commitment.y) < 0.6)) {
    const fresh = targetFor(commitment.kind, c, w);
    commitment.x = fresh.x; commitment.y = fresh.y;
    commitment.state = fresh.state; commitment.goal = fresh.goal;
    commitment.startedAt = 0; commitment.worked = false;
  }
  progressCommitmentWork(c, w, commitment, step);
  if (commitmentFulfilled(c, w, commitment)) return keepPromise();
  // Paused, not broken: body care, the entry gate, tired eyes or a
  // carousel that cannot be ridden yet extend the promise instead of
  // letting it expire or forcing him through the need. A very long
  // block is given up honestly rather than waited on forever.
  const pausePromise = () => {
    if (now - commitment.executeAt > 900) {
      del.commitment = null;
      journalPush(c, "I meant to keep my promise to my caretaker, but it stayed impossible for too long. I will explain honestly when they ask.");
      return del;
    }
    commitment.expiresAt = Math.max(commitment.expiresAt, now + 60) + step;
    return del;
  };
  if (commitmentPausedForBody(c, w, commitment)) return pausePromise();
  if (commitment.state === "house" && !c.insideHouseId && !houseEntryGateOpen(c, w))
    return pausePromise();
  if (commitment.kind === "tv" && c.insideHouseId && !c.tv?.watching) {
    // He promised a film: actually start one. Desire/timer are nudged
    // so tvCycle begins watching; tired eyes/rest still win and the
    // promise waits instead of expiring inside his own house.
    const tv = c.tv || {};
    const blocked = finite(tv.eyeFatigue, 0) >= 62
      || finite(tv.watchedToday, 0) >= 240 || now < finite(tv.restUntil, -9999)
      || finite(c.energy, 70) <= 28 || finite(c.hunger, 60) <= 32;
    if (blocked) return pausePromise();
    if (c.tv) {
      c.tv.desire = Math.max(finite(c.tv.desire, 0), 0.72);
      c.tv.timer = Math.min(finite(c.tv.timer, 0), 0);
    }
    applyCommitment(c, w, commitment);
    return pausePromise(); // waiting for the film to actually start
  }
  if (["carousel", "play"].includes(commitment.kind) && !c.insideHouseId) {
    const car = w?.carousel || { x: 12.5, y: 9.5 };
    const rideBlocked = finite(c.hunger, 60) < 55 || finite(c.energy, 70) < 48
      || (c.feelings?.fear || 0) > 45 || finite(car.condition, 85) < 35
      || now - finite(c.playMemory?.lastRide, -9999) < 240;
    if (rideBlocked && Math.hypot(c.x - car.x, c.y - car.y) < 2.2)
      return pausePromise(); // at the ride, but not rideable yet
  }
  if (c.insideHouseId && OUTDOOR_KINDS.includes(commitment.kind)
      && commitment.state !== "house") {
    const out = walkOutThroughDoor(c, w, dt);
    applyCommitment(c, w, commitment);
    if (!out) return del; // still walking to his door
    if (commitmentFulfilled(c, w, commitment)) return keepPromise();
  }
  if (now > commitment.expiresAt) {
    del.commitment = null;
    journalPush(c, "A promise I made my caretaker slipped past its moment. I feel a little sorry; I will decide more carefully next time.");
    return del;
  }
  applyCommitment(c, w, commitment);
  return del;
}

export function deliberateCaretakerRequest(c, w, message) {
  const kind = parseCaretakerRequest(message);
  if (!kind) return null;
  const del = ensureDeliberation(c, w);
  const now = finite(w?.simTime, 0);
  const d = describeLocationActivity(c, w);
  const where = `I am ${d.place}, ${d.activity}.`;

  if (alreadyThere(kind, c, w)) {
    return scrubCaretakerNameText(
      `I am already there, caretaker. ${where} ${d.detail} Ask me anything — I will always tell you truthfully.`);
  }

  // Repeated asking does not force him: a recent decision stands.
  const recent = del.history.filter(h => h.kind === kind && now - h.at < 120).slice(-1)[0];
  if (recent && recent.outcome !== "yes") {
    return scrubCaretakerNameText(
      `Let me think again… I weighed it just now, caretaker, and my answer is still ${recent.outcome === "not-yet" ? "not yet" : "no"}: ${recent.reason}. ` +
      `${where} Asking again will not force me, but I will always explain honestly.`);
  }
  if (del.commitment && del.commitment.kind === kind && now < del.commitment.executeAt) {
    return scrubCaretakerNameText(
      `I have not forgotten, caretaker. I decided to finish what I am doing first, then ${del.commitment.goal}. ` +
      `${where} I keep my word.`);
  }

  const previousCommitment = del.commitment
    && del.commitment.kind !== kind ? del.commitment : null;
  const weighed = weighRequest(kind, c, w);
  // Complete intelligence arbitrates how he decides: a caretaker
  // request is high-stakes, so System 2 usually weighs it slowly;
  // urgency or a tired thinking brain lets System 1 answer from gut
  // and habit. The mode is named honestly in his reply.
  const arb = arbitrate(c, w, { caretakerRequest: true, stakes: 0.74,
    uncertainty: 0.45, novelty: 0.35 });
  if (c.completeIntelligence) {
    c.completeIntelligence.mode = arb.mode;
    c.completeIntelligence.modeReason = arb.reason;
    c.completeIntelligence.stats[arb.mode] =
      (c.completeIntelligence.stats[arb.mode] || 0) + 1;
  }
  // Slow thinking tempers extremes; fast thinking follows the gut.
  const score = arb.mode === "system2"
    ? clamp(50 + (weighed.score - 50) * 0.88, 0, 100)
    : clamp(50 + (weighed.score - 50) * 1.12, 0, 100);
  const { reasonsFor, reasonsAgainst, showLeft } = weighed;
  const modeNote = arb.mode === "system2"
    ? " (Slow thinking, caretaker — this deserved care.)"
    : " (Fast instinct answered that one, caretaker.)";
  const forText = reasonsFor.slice(0, 2).join(", and ");
  const againstText = reasonsAgainst.slice(0, 2).join(", and ");
  let outcome, reply;
  const target = targetFor(kind, c, w);

  if (score >= 58) {
    outcome = "yes";
    del.commitment = {
      kind, ...target, executeAt: now, expiresAt: now + 240,
      reason: forText || "I want to",
    };
    applyCommitment(c, w, del.commitment);
    del.compliance += 1; del.lastComplianceAt = now;
    reply = `Let me think… ${againstText ? `${againstText[0].toUpperCase() + againstText.slice(1)}, but ` : ""}` +
      `${forText || "I want to see you"} — okay, caretaker, yes. I will ${target.goal}. ` +
      `I chose that; nobody made me.`;
  } else if (score >= 38) {
    outcome = "not-yet";
    const delay = Math.round(clamp(showLeft ? showLeft + 8 : 30 + Math.random() * 30, 18, 90));
    del.commitment = {
      kind, ...target, executeAt: now + delay, expiresAt: now + delay + 240,
      reason: againstText || "finishing what I am doing",
    };
    del.delays += 1;
    reply = `Let me think… ${againstText ? `${againstText[0].toUpperCase() + againstText.slice(1)}` : "I am in the middle of something"}, ` +
      `but ${forText || "I do want to please you"}. Not yet, caretaker — let me finish first, ` +
      `then I will ${target.goal.replace(/^go |^step |^come /, "come ")}. I keep my word; ask me where I am any time and I will tell you truthfully.`;
  } else {
    outcome = "no";
    del.refusals += 1;
    const alternative = d.inside
      ? "You can talk with me here through my bubble, or ask again when I have rested"
      : "Ask me again a little later, or talk with me here for now";
    reply = `Let me think… I have weighed it honestly, caretaker, and my answer is no — not this time. ` +
      `${againstText ? `${againstText[0].toUpperCase() + againstText.slice(1)}. ` : ""}` +
      `${where} ${alternative}. I am still glad you asked; deciding for myself is part of being me.`;
  }

  if (previousCommitment) {
    reply += outcome === "no"
      ? ` My earlier promise still stands, caretaker: I will ${previousCommitment.goal}.`
      : ` That replaces my earlier promise to ${previousCommitment.goal} — I will do this instead, not both, and I am telling you plainly.`;
  }
  reply += modeNote;
  const reason = outcome === "yes" ? (forText || "I wanted to")
    : (againstText || "it did not feel right just now");
  del.history.push({ kind, outcome, reason, at: Math.round(now), score: Math.round(score) });
  del.history = del.history.slice(-CAPS.history);
  del.lastDecision = { kind, outcome, reason, at: Math.round(now) };
  del.lastRequestAt = now;
  journalPush(c, `My caretaker asked me to ${kind === "outside" ? "come outside" : kind}. I deliberated — ${reason} — and decided: ${outcome}. My choice, honestly explained.`);
  try {
    recordInnerEpisode(c, w, "deliberation",
      `My caretaker asked (${kind}); I weighed it and decided ${outcome}: ${reason}.`,
      outcome === "yes" ? 0.65 : 0.35, 0.7, "caretaker");
  } catch { /* journal holds it */ }
  c.thoughtText = short(reply, 140);
  return scrubCaretakerNameText(reply);
}

export function deliberationContext(c, w) {
  const del = ensureDeliberation(c, w);
  const last = del.lastDecision;
  return short(
    `Deliberation: caretaker requests are weighed (mood, body, weather, activity, plans, attachment, autonomy); ` +
    `I may say yes, not yet, or no with kind reasons, and repeated asking never forces me. ` +
    (last ? `Last decision: ${last.kind} → ${last.outcome} (${last.reason}). ` : "") +
    (del.commitment ? `Commitment pending: ${del.commitment.goal}. ` : "") +
    `I always answer where/what truthfully.`,
    260);
}
