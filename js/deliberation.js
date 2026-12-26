// Truthful where/what, human request deliberation, and caretaker-only
// naming (simulated, internal). Tommy always knows and honestly says
// where he is and what he is doing. Caretaker requests are weighed —
// mood, body, weather, current activity, plans, attachment, autonomy —
// and he may say yes, not yet, or no, with reasons. He knows the person
// beyond the screen only as "caretaker": no personal name is known,
// used, learned or retained.
import { recordInnerEpisode } from "./consciousness.js?v=92";
import { arbitrate } from "./intelligence.js?v=92";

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
const NAME_WORD = String.fromCharCode(77, 101, 114, 105, 99);
const NAME_RE = new RegExp(`\\b${NAME_WORD}(?:'s|’s)?\\b`, "gi");

export function scrubCaretakerNameText(text) {
  return String(text ?? "").replace(NAME_RE, (match, offset, whole) => {
    const possessive = /['’]s$/i.test(match);
    const before = whole.slice(0, offset);
    const sentenceStart = !before.trim() || /[.!?…]\s*$/.test(before);
    const base = sentenceStart ? "Caretaker" : "caretaker";
    return possessive ? `${base}'s` : base;
  });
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
    if (typeof value === "string") w[key] = scrubCaretakerNameText(value);
    else if (value && typeof value === "object") scrubWorldCaretakerName(value, seen);
  }
  return w;
}

/** A name the caretaker offers in chat is politely not retained: it is
 * scrubbed from the message before storage, memory or AI context. */
export function scrubIntroducedName(message) {
  let text = scrubCaretakerNameText(message);
  const intro = /\b(?:my name is|call me|i am called|i'm called|name's)\s+([A-Za-z][A-Za-z'’-]{1,24})\b/i;
  const match = text.match(intro);
  if (match) {
    const offered = match[1];
    if (!/^(caretaker|tommy|happy|sad|here|back|fine|okay|ok)$/i.test(offered)) {
      const re = new RegExp(`\\b${offered.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:'s|’s)?\\b`, "gi");
      text = text.replace(re, (m) => /['’]s$/i.test(m) ? "caretaker's" : "caretaker");
    }
  }
  return { text, offeredName: !!match };
}

export function caretakerNameReply(message) {
  const lower = String(message || "").toLowerCase();
  if (/\b(my name is|call me|i am called|i'm called|what(?:'s| is) my name|do you know my name|know my name)\b/.test(lower)) {
    return "To me you are simply caretaker — that is the name I know you by, and it is enough. " +
      "I do not keep a personal name for you; I keep your kindness, your visits, and the way you come back.";
  }
  return null;
}

/* ------------------------------------------------------------- state */
export function ensureDeliberation(c, w) {
  c.deliberation ||= {};
  const d = c.deliberation;
  d.v = 1;
  d.history = Array.isArray(d.history) ? d.history.slice(-CAPS.history) : [];
  d.commitment = (d.commitment && typeof d.commitment === "object" && d.commitment.kind)
    ? d.commitment : null;
  d.lastDecision = (d.lastDecision && typeof d.lastDecision === "object") ? d.lastDecision : null;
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
  d.history = d.history.map(h => h && typeof h === "object" ? {
    kind: short(h.kind, 24), outcome: short(h.outcome, 16),
    reason: short(h.reason, 160), at: finite(h.at, 0) | 0,
    score: Math.round(clamp(finite(h.score, 0), 0, 100)),
  } : null).filter(Boolean).slice(-CAPS.history);
  if (d.commitment) {
    d.commitment = {
      kind: short(d.commitment.kind, 24),
      x: finite(d.commitment.x, c.x), y: finite(d.commitment.y, c.y),
      state: short(d.commitment.state || "wander", 24),
      goal: short(d.commitment.goal || "", 120),
      executeAt: finite(d.commitment.executeAt, 0),
      expiresAt: finite(d.commitment.expiresAt, 0),
      reason: short(d.commitment.reason || "", 160),
    };
  }
  if (d.lastDecision) {
    d.lastDecision = {
      kind: short(d.lastDecision.kind, 24),
      outcome: short(d.lastDecision.outcome, 16),
      reason: short(d.lastDecision.reason, 160),
      at: finite(d.lastDecision.at, 0) | 0,
    };
  }
  return d;
}

function journalPush(c, text) {
  c.journal = Array.isArray(c.journal) ? c.journal : [];
  const clean = scrubCaretakerNameText(short(text, 220));
  if (c.journal[c.journal.length - 1] !== clean) c.journal.push(clean);
  while (c.journal.length > 35) c.journal.shift();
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
export function describeLocationActivity(c, w) {
  const now = finite(w?.simTime, 0);
  const house = (w?.houses || []).find(h => h.id === c.insideHouseId)
    || (w?.houses || [])[0] || null;
  const inside = !!c.insideHouseId;
  const env = w?.environment || {};
  const tv = c.tv || {};
  const home = c.home || {};
  let place, activity, detail = "", since = null;

  if (inside) {
    since = finite(c.houseStay, Math.max(0, now - finite(c.houseEnteredAt, now)));
    if (tv.watching && tv.current) {
      place = "inside my house, in my cosy TV corner";
      const pct = tv.current.duration
        ? Math.round(clamp(tv.current.progress / tv.current.duration, 0, 1) * 100) : 0;
      activity = `watching “${tv.current.title}” (${tv.current.genreLabel || tv.current.genre || "a show"})`;
      detail = `I am about ${pct}% through it, blanket and all, and I am gaining knowledge from the story as I watch.`;
    } else if (tv.current && tv.current.paused) {
      place = "inside my house, by my TV corner";
      activity = `resting with “${tv.current.title}” paused`;
      detail = "The story is waiting for me; my body and real life came first.";
    } else if (c.state === "sleep" || c.energy < 24) {
      place = "inside my house, in my soft sleeping place";
      activity = "sleeping and dreaming";
      detail = "My door is closed on the outside, and I feel safe enough to rest deeply.";
    } else if (home.rituals?.last && now - finite(home.rituals.lastAt, -9999) < 90) {
      place = "inside my house";
      activity = `doing my ${home.rituals.last} home ritual`;
      detail = "Rituals make home feel like home: warmth, quiet, and remembering the day.";
    } else if (home.upgrade && /home|house|corner|store|bed|fireplace|insulat|repair/i.test(c.goal || "")) {
      place = "inside my house";
      activity = `working on my home: ${home.upgrade.title}`;
      detail = "I improve my own home a little at a time, and I am proud of it.";
    } else if (c.hunger < 58 && (home.storage?.food || 0) >= 1) {
      place = "inside my house, by my store corner";
      activity = "eating from my stored food";
      detail = "Past-me gathered it, present-me is grateful. That is home life working.";
    } else if (c.internet?.lastFact && /study|learn|think|ponder|reflect/i.test(c.goal || "")) {
      place = "inside my house, in my quiet thinking corner";
      activity = `thinking about what I studied: ${c.internet.lastFact.topic}`;
      detail = "Home is a good place to turn facts into understanding.";
    } else {
      place = "inside my house";
      activity = "resting in the warmth and quiet";
      detail = `Inside is warm (${Math.round(home.interior?.warmth || 60)}/100), dry and mine. I am content here.`;
    }
  } else {
    const door = house ? { x: house.x + 1.05, y: house.y + 0.55 } : null;
    const carousel = w?.carousel || { x: 12.5, y: 9.5 };
    const riverDist = Math.abs(c.x - riverCenter(c.y));
    const nearestFood = (w?.foods || []).slice().sort((a, b) => dist(c, a) - dist(c, b))[0];
    const project = c.autonomy?.project;
    const site = project && Number.isFinite(project.x) ? project : null;
    if ((c.carouselRideTimer || 0) > 0) {
      place = "on the carousel, the Starspinner";
      activity = "riding the merry-go-round for fun";
      detail = "I chose play because I felt like it, and it is working.";
    } else if (c.state === "sleep") {
      place = "outside in the clearing";
      activity = "sleeping under the open sky";
      detail = "I was tired enough to rest where I was.";
    } else if (door && dist(c, door) < 1.6) {
      place = "outside, on my house doorstep";
      activity = c.state === "house" ? "about to go inside" : "standing by my door, deciding what the day holds";
      detail = "Home is right behind me; the clearing is in front of me.";
    } else if (riverDist < 2.1) {
      place = "outside, by the riverbank";
      activity = /drink/.test(c.goal || "") ? "drinking from the riverbank"
        : "listening to the river and watching the water";
      detail = "I stay on the bank; the river sings, and I do not wade.";
    } else if (dist(c, carousel) < 2.2) {
      place = "outside, near the carousel";
      activity = c.state === "play" ? "going to ride the merry-go-round" : "wandering near the Starspinner";
      detail = "It still looks like joy with a roof on it.";
    } else if (site && dist(c, site) < 2.2) {
      place = `outside, at my project site (${site.siteName || "my project"})`;
      activity = `working on my project: ${site.title}`;
      detail = "It is my own chosen work, and I am proud of how it is growing.";
    } else if (c.state === "eat" || (nearestFood && dist(c, nearestFood) < 1.4 && c.hunger < 62)) {
      place = "outside, by the berry bushes";
      activity = "foraging for berries";
      detail = "Sweet berries, fresh air, and a tummy that asked politely.";
    } else if (c.x > 18 || c.y < 3 || c.y > 19) {
      place = "outside, near the trees at the edge of the clearing";
      activity = "exploring the tree line";
      detail = "The trees make the clearing feel held, like a green bowl.";
    } else {
      place = "outside in the clearing";
      activity = c.state === "idle"
        ? "pausing, thinking, and deciding what to do next"
        : `walking — my goal is to ${short(c.goal || "wander and daydream", 80)}`;
      detail = "Fresh air, grass under my feet, and my house within reach when I want it.";
    }
    since = home.awaySince >= 0 ? Math.max(0, now - home.awaySince) : null;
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
  const asksWhere = /\bwhere (are|is) (you|tommy)\b|\bwhere are\b|\bare you (inside|outside|home|in the house|in your house)\b|\binside or outside\b/.test(lower);
  const asksWhat = /\bwhat are you doing\b|\bwhat (are|were) you up to\b|\bdoing (inside|in there|in the house|in your house)\b|\bwhat.*inside.*house\b/.test(lower);
  if (!asksWhere && !asksWhat) return null;
  const d = describeLocationActivity(c, w);
  const sinceText = d.since !== null
    ? (d.inside
      ? ` I have been inside for ${durationLabel(d.since)}.`
      : ` I have been out for ${durationLabel(d.since)}.`)
    : "";
  return scrubCaretakerNameText(
    `Truthfully, caretaker: I am ${d.place}, and I am ${d.activity}. ${d.detail}${sinceText} ` +
    `I feel ${d.feeling}${d.body ? ` and ${d.body}` : ""}. I will always tell you where I am and what I am doing.`);
}

/** AI replies must never contradict his real inside/outside state. */
export function replyContradictsLocation(c, w, reply) {
  const text = String(reply || "").toLowerCase();
  if (!text) return false;
  const inside = !!c.insideHouseId;
  const claimsInside = /\b(i am|i'm|im) (inside|indoors|in (my|the) house|at home)\b/.test(text);
  const claimsOutside = /\b(i am|i'm|im) (outside|outdoors|in the clearing|by the river|near the carousel)\b/.test(text);
  return inside ? claimsOutside : claimsInside;
}

/* ------------------------------------------------ request deliberation */
const REQUEST_PATTERNS = [
  { kind: "outside", re: /\b(come|go|step|head) (back )?(outside|out)\b|\bcome out\b|\boutside please\b/ },
  { kind: "inside", re: /\b(come|go|step|head) (back )?(inside|indoors|home)\b|\bgo in\b|\binside please\b/ },
  { kind: "here", re: /\bcome (here|to me|closer)\b|\bcome and see me\b/ },
  { kind: "river", re: /\b(go|come|walk|head) to (the )?river\b|\briverbank\b/ },
  { kind: "carousel", re: /\b(go|come|walk|head) to (the )?(carousel|merry-go-round|starspinner)\b|\bride the (carousel|merry)/ },
  { kind: "tv", re: /\b(watch|put on) (some )?(tv|television|a movie|a film|a show)\b|\bwatch tv\b/ },
  { kind: "sleep", re: /\b(go to sleep|go to bed|have a nap|take a nap|sleep now|rest now)\b/ },
];

export function parseCaretakerRequest(message) {
  const lower = String(message || "").toLowerCase().trim();
  if (!lower || lower.length > 220) return null;
  // Questions about where/what are not requests.
  if (/\bwhere (are|is)\b|\bwhat are you doing\b/.test(lower)) return null;
  const imperative = /^(please\s+)?(come|go|step|head|walk|watch|put|sleep|rest)\b/.test(lower)
    || /\b(please|can you|could you|will you|would you|do you want to|want to|time to)\b/.test(lower);
  if (!imperative) return null;
  for (const p of REQUEST_PATTERNS) if (p.re.test(lower)) return p.kind;
  return null;
}

function houseOf(w) { return (w?.houses || [])[0] || { id: 1, x: 16.8, y: 12.2 }; }
function targetFor(kind, c, w) {
  const house = houseOf(w);
  const door = { x: house.x + 1.05, y: house.y + 0.55 };
  switch (kind) {
    case "outside": return { ...door, state: "wander", goal: "step outside to see my caretaker" };
    case "here": return { x: door.x + 1.6, y: door.y + 1.1, state: "wander", goal: "come closer so my caretaker can see me" };
    case "inside": return { ...door, state: "house", goal: "go inside my house", houseId: house.id };
    case "tv": return { ...door, state: "house", goal: "go home and watch TV", houseId: house.id };
    case "river": return { x: riverCenter(c.y) + 1.8, y: Math.max(2, Math.min(20, c.y)), state: "wander", goal: "go to the riverbank" };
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
  if (kind === "outside" || kind === "here") return !inside && kind === "outside";
  if (kind === "inside") return inside;
  if (kind === "tv") return inside && !!c.tv?.watching;
  if (kind === "sleep") return c.state === "sleep";
  if (kind === "river") return !inside && Math.abs(c.x - riverCenter(c.y)) < 2.1;
  if (kind === "carousel") return (c.carouselRideTimer || 0) > 0
    || (!inside && dist(c, w?.carousel || { x: 12.5, y: 9.5 }) < 2.2);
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
    if (kind === "inside" && (c.home?.storage?.food || 0) >= 1) { score += 16; reasonsFor.push("I have food stored at home"); }
    else if (kind !== "sleep") { score -= 12; reasonsAgainst.push("I am hungry and need to eat first"); }
  }
  const harshOut = env.weather === "rain" || (env.light ?? 0.8) < 0.25 || (env.temperature ?? 16) < 7;
  if (harshOut && ["outside", "here", "river", "carousel"].includes(kind)) {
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
  if (kind === "carousel" && ((c.boredom || 0) > 45 || (c.feelings?.joy || 0) > 60)) {
    score += 12; reasonsFor.push("play sounds joyful");
  }
  if (kind === "river" && (body.thirst || 0) > 50) {
    score += 16; reasonsFor.push("I am thirsty and the riverbank calls");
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

function applyCommitment(c, w, commitment) {
  const house = houseOf(w);
  if (commitment.kind === "outside" || commitment.kind === "here"
      || commitment.kind === "river" || commitment.kind === "carousel") {
    if (c.insideHouseId) {
      c.x = house.x + 1.05; c.y = house.y + 0.55;
      c.insideHouseId = null; c.houseStay = 0;
      c.houseExitedAt = finite(w?.simTime, 0);
      c.justLeftHomeAt = finite(w?.simTime, 0);
      if (c.home) { c.home.wasInside = false; c.home.awaySince = Math.round(finite(w?.simTime, 0)); }
      if (c.tv?.watching) { c.tv.watching = false; if (c.tv.current) c.tv.current.paused = true; }
    }
  }
  if (commitment.kind === "sleep") {
    c.state = "sleep"; c.stateTimer = Math.max(c.stateTimer || 0, 14);
    c.goal = commitment.goal;
    return;
  }
  c.tx = commitment.x; c.ty = commitment.y;
  c.state = commitment.state || "wander";
  c.goal = commitment.goal;
  if (commitment.state === "house") c.houseTargetId = house.id;
  if (c.autonomy) c.autonomy.directive = null;
}

function commitmentFulfilled(c, w, commitment) {
  if (alreadyThere(commitment.kind, c, w)) return true;
  if (["here", "river", "carousel"].includes(commitment.kind)
      && Math.hypot(c.x - commitment.x, c.y - commitment.y) < 0.8) return true;
  return false;
}

export function deliberationCycle(c, w, dt) {
  const del = ensureDeliberation(c, w);
  const now = finite(w?.simTime, 0);
  const commitment = del.commitment;
  if (!commitment) return del;
  // Urgent safety needs override a promise, honestly and rarely.
  const body = c.embodiment?.body || {};
  const urgent = c.hunger < 16 || c.energy < 12 || body.shivering
    || (c.feelings?.fear || 0) > 82;
  if (urgent && now >= commitment.executeAt
      && !["inside", "sleep"].includes(commitment.kind)) {
    del.commitment = null;
    journalPush(c, "I meant to keep my promise to my caretaker, but my body needed care first. I will explain honestly when they ask.");
    return del;
  }
  if (now < commitment.executeAt) return del; // not yet: finishing first
  if (commitmentFulfilled(c, w, commitment)) {
    del.commitment = null;
    // His choice to come out is respected: home/TV pulls pause a while
    // so a kept promise is not immediately undone by cosiness gravity.
    if (["outside", "here", "river", "carousel"].includes(commitment.kind)) {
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
      `${forText || "I want to see you"} — okay, caretaker, yes. I am ${kind === "sleep" ? "settling down to rest" : "coming now"}. ` +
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
