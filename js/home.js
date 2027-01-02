import { SIZE, bridgeBuilt } from "./clearing.js?v=193";
// Home knowledge (simulated, internal only): Tommy understands what a
// home means — safety, warmth, cosiness, belonging, rituals, storage and
// improving his own house — the way a person understands having a home.
// There is deliberately NO visual/interior/player-facing side to this:
// the house and world look exactly as before. It is noticeable only
// through Tommy's thoughts, choices, journal and chat replies.
// Everything runs locally; no extra cloud calls.
import { recordInnerEpisode } from "./consciousness.js?v=193";
import { phaseName } from "./embodiment.js?v=193";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const finite = (v, f) => Number.isFinite(v) ? v : f;
const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
// Diminishing growth toward 1: values deepen, never saturate instantly.
const growTo1 = (v, gain) => clamp(v + gain * (1 - clamp(v, 0, 1)), 0, 1);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const short = (s, n = 160) => {
  const t = String(s ?? "").replace(/\s+/g, " ").trim();
  return t.length <= n ? t : t.slice(0, n - 1).trimEnd() + "…";
};

// Prolonged-storm survival: sheltering is right for a short storm, but
// hunger/thirst keep rising indoors. Past the severe thresholds (and
// only then) a bounded excursion to berries/river outranks shelter,
// ending once he is fed/watered enough to shelter and repair again
// (hunger >= 62, thirst <= 45 — the bodyCanGather thresholds), or at
// the time bound, after which shelter and a retry delay apply.
const STORM_HUNGER_START = 38;
const STORM_HUNGER_DONE = 62;
const STORM_THIRST_START = 68;
const STORM_THIRST_DONE = 45;
const STORM_EXCURSION_MAX = 300;
const STORM_EXCURSION_RETRY = 180;
const STORM_EXCURSION_RETRY_CRITICAL = 45; // hunger/thirst near limits: shelter briefly, retry soon
const STORM_EXCURSION_MAX_CRITICAL = 900; // total cap when a critical need extends an excursion

const UPGRADES = [
  { kind: "insulation", title: "tuck soft moss into the walls so the cold stays outside",
    stat: "insulation", thought: "If I tuck the walls snug, winter and rain will have to stay outside where they belong." },
  { kind: "bed", title: "make my sleeping place softer",
    stat: "bed", thought: "A softer bed would make my dreams kinder. Home should hold me gently." },
  { kind: "fireplace", title: "tend the little fireplace so home stays warm",
    stat: "fireplace", thought: "A warm hearth is the heart of a house. I will look after ours." },
  { kind: "storage", title: "make a tidy store corner for food and treasures",
    stat: "storageSpace", thought: "A proper store corner means future-me will not go hungry. That is a kind thing to do for myself." },
  { kind: "cosy-corner", title: "make a cosy thinking corner",
    stat: "softness", thought: "Every home needs one corner that is just for being cosy and thinking big thoughts." },
  { kind: "tv-corner", title: "make my TV corner cosier for film nights",
    stat: "tvCorner", thought: "A cosy TV corner, blanket and stored berries: film night is a home ritual now." },
  { kind: "repairs", title: "check the roof and walls after the weather",
    stat: "condition", thought: "Looking after my house is looking after myself. A mended roof is peace of mind." },
];

function journalPush(c, text) {
  c.journal = Array.isArray(c.journal) ? c.journal : [];
  const clean = short(text, 220);
  if (c.journal[c.journal.length - 1] !== clean) {c.journal.push(clean);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}
  while (c.journal.length > 120) {c.journal.shift();if(Array.isArray(c.journalAt))c.journalAt.shift();}
}
export function houseOf(c, w) {
  return (Array.isArray(w?.houses) ? w.houses : [])
    .filter(h => h && Number.isFinite(h.x) && Number.isFinite(h.y))
    .slice().sort((a, b) =>
      Math.hypot(a.x - finite(c.x, 0), a.y - finite(c.y, 0))
      - Math.hypot(b.x - finite(c.x, 0), b.y - finite(c.y, 0)))[0] || null;
}
function houseDistance(c, w) {
  const house = houseOf(c, w);
  return house && Number.isFinite(house.x) && Number.isFinite(house.y)
    ? Math.hypot(house.x - finite(c.x, 0), house.y - finite(c.y, 0)) : Infinity;
}

// Honest interior description from the actual simulated values:
// a cold, damp house is never described as warm and dry.
export function interiorFeel(h) {
  const i = h?.interior || {};
  const warmth = clamp(finite(i.warmth, 62), 0, 100);
  const dryness = clamp(finite(i.dryness, 85), 0, 100);
  const warmWord = warmth >= 65 ? "warm" : warmth >= 48 ? "mildly warm"
    : warmth >= 32 ? "cool" : "cold";
  const dryWord = dryness >= 70 ? "dry" : dryness >= 48 ? "mostly dry"
    : dryness >= 32 ? "a bit damp" : "damp";
  return { warmth, dryness, warmWord, dryWord,
    text: `${warmWord} (${Math.round(warmth)}/100) and ${dryWord} (${Math.round(dryness)}/100)` };
}

export function ensureHome(c, w) {
  if (!isObj(c.home)) c.home = {};
  const h = c.home;
  h.v = 1;
  const house = houseOf(c, w);
  const now = finite(w?.simTime, NaN);
  h.houseId = finite(h.houseId, house?.id ?? 1);
  h.name = typeof h.name === "string" && h.name ? short(h.name, 60) : (house?.name || "my little house");
  // What home means to him — values that grow with lived experience.
  if (!isObj(h.values)) h.values = {};
  for (const [key, base] of Object.entries({
    safety: 0.55, warmth: 0.55, cosiness: 0.5, belonging: 0.45,
    privacy: 0.35, continuity: 0.4, gratitude: 0.4, pride: 0.3, attachment: 0.45,
  })) h.values[key] = clamp(finite(h.values[key], base), 0, 1);
  for (const key of Object.keys(h.values))
    if (!["safety", "warmth", "cosiness", "belonging", "privacy", "continuity",
      "gratitude", "pride", "attachment"].includes(key)) delete h.values[key];
  // The interior as he knows it from inside — state, never rendered.
  if (!isObj(h.interior)) h.interior = {};
  for (const [key, base] of Object.entries({
    warmth: 62, dryness: 85, softness: 45, light: 55, quiet: 70,
    comfort: 58, fireplace: 35, insulation: 35, bed: 40,
    storageSpace: 40, condition: 86, tvCorner: 30,
  })) h.interior[key] = clamp(finite(h.interior[key], base), 0, 100);
  for (const key of Object.keys(h.interior))
    if (!["warmth", "dryness", "softness", "light", "quiet", "comfort", "fireplace",
      "insulation", "bed", "storageSpace", "condition", "tvCorner"].includes(key))
      delete h.interior[key];
  if (!isObj(h.storage)) h.storage = {};
  h.storage.food = clamp(finite(h.storage.food, 2), 0, 35);
  h.storage.treasures = clamp(finite(h.storage.treasures, 0), 0, 35);
  h.storage.materials = clamp(finite(h.storage.materials, 1), 0, 35);
  h.storage.lastCheckedAt = finite(h.storage.lastCheckedAt, -1);
  for (const key of Object.keys(h.storage))
    if (!["food", "treasures", "materials", "lastCheckedAt"].includes(key)) delete h.storage[key];
  if (!isObj(h.feelings)) h.feelings = {};
  for (const key of ["homesickness", "relief", "contentment", "longing", "security"]) {
    h.feelings[key] = clamp(finite(h.feelings[key], key === "security" ? 0.5 : 0.15), 0, 1);
  }
  for (const key of Object.keys(h.feelings))
    if (!["homesickness", "relief", "contentment", "longing", "security"].includes(key))
      delete h.feelings[key];
  if (!isObj(h.rituals)) h.rituals = {};
  const counts = {};
  if (isObj(h.rituals.counts)) for (const key of ["morning", "evening", "bedtime", "rainy-day"])
    if (Number.isFinite(h.rituals.counts[key]))
      counts[key] = clamp(h.rituals.counts[key] | 0, 0, 9999);
  h.rituals.counts = counts;
  h.rituals.last = typeof h.rituals.last === "string" ? short(h.rituals.last, 40) : "";
  h.rituals.lastAt = finite(h.rituals.lastAt, -9999);
  for (const key of Object.keys(h.rituals))
    if (!["counts", "last", "lastAt"].includes(key)) delete h.rituals[key];
  // Upgrade shape: a known kind with sane progress, else re-choose.
  const upgradeType = isObj(h.upgrade) ? UPGRADES.find(u => u.kind === h.upgrade.kind) : null;
  h.upgrade = upgradeType ? {
    kind: upgradeType.kind, title: upgradeType.title, stat: upgradeType.stat,
    progress: clamp(finite(h.upgrade.progress, 0), 0, clamp(finite(h.upgrade.target, 5), 1, 20)),
    target: clamp(finite(h.upgrade.target, 5), 1, 20),
    startedAt: finite(h.upgrade.startedAt, Number.isFinite(now) ? Math.round(now) : 0),
  } : null;
  h.upgradesDone = (Array.isArray(h.upgradesDone) ? h.upgradesDone : [])
    .filter(k => UPGRADES.some(u => u.kind === k)).slice(-8);
  if (!isObj(h.knowledge)) h.knowledge = {};
  h.knowledge.insideOutside = clamp(finite(h.knowledge.insideOutside, 0.45), 0, 1);
  h.knowledge.weatherPreparedness = clamp(finite(h.knowledge.weatherPreparedness, 0.4), 0, 1);
  h.knowledge.reservesValue = clamp(finite(h.knowledge.reservesValue, 0.45), 0, 1);
  h.knowledge.lesson = typeof h.knowledge.lesson === "string" && h.knowledge.lesson
    ? short(h.knowledge.lesson, 200)
    : "Home is where the outside cannot follow me: sheltered, safe, and mine.";
  for (const key of Object.keys(h.knowledge))
    if (!["insideOutside", "weatherPreparedness", "reservesValue", "lesson"].includes(key))
      delete h.knowledge[key];
  h.timer = clamp(finite(h.timer, 1), 0, 300);
  // Satiation: after a proper cosy stay, the pull of home fades for a
  // while — he has had his home time and feels like being out. It decays
  // slowly while away, so longing can genuinely build again.
  h.satiation = clamp(finite(h.satiation, 0), 0, 1);
  h.lastExitAt = finite(h.lastExitAt, -9999);
  h.insideSince = finite(h.insideSince, -1);
  h.wasInside = !!h.wasInside;
  h.awaySince = finite(h.awaySince, -1);
  h.lastReturnAt = finite(h.lastReturnAt, -1);
  // Migration sanity: a future awaySince is nonsense, and a missing one
  // while outside means "away from now", not "away forever" — longing
  // and whim gates must build genuinely after a load.
  if (Number.isFinite(now)) {
    if (h.awaySince > now) h.awaySince = c.insideHouseId ? -1 : Math.round(now);
    else if (h.awaySince < 0 && !c.insideHouseId && !h.wasInside)
      h.awaySince = h.lastExitAt > -9999 && h.lastExitAt <= now
        ? Math.round(h.lastExitAt) : Math.round(now);
    if (h.lastExitAt > now) h.lastExitAt = -9999;
  }
  // Rituals must not fire on the first cycle after load/migration:
  // initialise phase/weather to the present instead of "".
  const phases = ["night", "dawn", "daytime", "dusk", "evening"];
  h.lastPhase = phases.includes(h.lastPhase) ? h.lastPhase
    : w ? phaseName(w.environment?.phase ?? 0.34) : "";
  h.lastWeather = typeof h.lastWeather === "string" && h.lastWeather
    ? h.lastWeather : (w?.environment?.weather || "");
  h.lastThought = typeof h.lastThought === "string" ? short(h.lastThought, 200) : "";
  // v160: a real materials trip for a home upgrade — leave, gather at a
  // source, carry materials home and store them. Sanitised like the
  // rest of home state so an old/corrupt save can never wedge him.
  if (!isObj(h.materialsTrip)) h.materialsTrip = null;
  else {
    const t = h.materialsTrip;
    const phases = ["to-source", "gathering", "return"];
    h.materialsTrip = phases.includes(t.phase) && Number.isFinite(t.x) && Number.isFinite(t.y) ? {
      phase: t.phase, x: clamp(t.x, 0.8, SIZE-0.8), y: clamp(t.y, 0.8, SIZE-0.8),
      sourceLabel: short(typeof t.sourceLabel === "string" ? t.sourceLabel : "the trees", 40),
      upgradeKind: UPGRADES.some(u => u.kind === t.upgradeKind) ? t.upgradeKind : (h.upgrade?.kind || ""),
      startedAt: finite(t.startedAt, Number.isFinite(now) ? Math.round(now) : 0),
      gatherTimer: clamp(finite(t.gatherTimer, 0), 0, 60),
      carried: clamp(finite(t.carried, 0), 0, 5),
      travelTime: clamp(finite(t.travelTime, 0), 0, 900),
    } : null;
  }
  // Storm-survival excursion latch, sanitised like the materials trip
  // so an old save (no field) or a corrupt one can never wedge him out
  // in a storm or lock him in hungry/thirsty.
  if (!isObj(h.stormExcursion)) h.stormExcursion = null;
  else {
    const x = h.stormExcursion;
    const startedAt = finite(x.startedAt, NaN);
    const until = finite(x.until, NaN);
    const retryAt = finite(x.retryAt, -9999);
    h.stormExcursion = Number.isFinite(startedAt) && Number.isFinite(until)
      && until >= startedAt ? {
        startedAt: Math.round(startedAt),
        until: Math.round(Math.min(until, startedAt + STORM_EXCURSION_MAX)),
        retryAt: Math.round(clamp(retryAt, -9999, startedAt + STORM_EXCURSION_MAX + STORM_EXCURSION_RETRY)),
      } : null;
  }
  h.materialsGathered = clamp(finite(h.materialsGathered, 0) | 0, 0, 99999);
  h.materialsTrips = clamp(finite(h.materialsTrips, 0) | 0, 0, 99999);
  h.inside = !!c.insideHouseId;
  h.distance = Math.round(Math.min(99, houseDistance(c, w)) * 10) / 10;
  for (const key of Object.keys(h))
    if (!["v", "houseId", "name", "values", "interior", "storage", "feelings",
      "rituals", "upgrade", "upgradesDone", "knowledge", "timer", "satiation",
      "lastExitAt", "insideSince", "wasInside", "awaySince", "lastReturnAt",
      "lastPhase", "lastWeather", "lastThought", "inside", "distance", "lastStoredEatAt",
      "materialsTrip", "materialsGathered", "materialsTrips", "stormExcursion"].includes(key))
      delete h[key];
  if (!h.upgrade) chooseUpgrade(c, w);
  return h;
}

export function pruneHome(c) {
  const h = ensureHome(c);
  for (const group of [h.values, h.feelings, h.knowledge]) {
    for (const key of Object.keys(group)) {
      if (typeof group[key] === "number") group[key] = Math.round(group[key] * 1000) / 1000;
    }
  }
  for (const key of Object.keys(h.interior)) h.interior[key] = Math.round(h.interior[key] * 10) / 10;
  h.storage.food = Math.round(h.storage.food * 10) / 10;
  h.storage.treasures = Math.round(h.storage.treasures * 10) / 10;
  h.storage.materials = Math.round(h.storage.materials * 10) / 10;
  h.upgradesDone = h.upgradesDone.slice(-8).map(u => short(u, 80));
  h.knowledge.lesson = short(h.knowledge.lesson, 160);
  h.lastThought = short(h.lastThought, 160);
  h.rituals.last = short(h.rituals.last, 120);
  if (h.upgrade) {
    h.upgrade = { kind: h.upgrade.kind, title: short(h.upgrade.title, 100),
      stat: h.upgrade.stat,
      progress: Math.round(clamp(finite(h.upgrade.progress, 0), 0, h.upgrade.target || 5) * 100) / 100,
      target: h.upgrade.target, startedAt: h.upgrade.startedAt | 0 };
  }
  h.satiation = Math.round(h.satiation * 1000) / 1000;
  if (h.materialsTrip) {
    h.materialsTrip.x = Math.round(h.materialsTrip.x * 100) / 100;
    h.materialsTrip.y = Math.round(h.materialsTrip.y * 100) / 100;
    h.materialsTrip.carried = Math.round(h.materialsTrip.carried * 10) / 10;
    h.materialsTrip.gatherTimer = Math.round(h.materialsTrip.gatherTimer * 10) / 10;
  }
  return h;
}

function chooseUpgrade(c, w) {
  const h = c.home;
  // He improves whichever part of home life feels weakest — his choice.
  const ranked = UPGRADES.map(u => ({
    u, need: 100 - (h.interior[u.stat] ?? 50) + Math.random() * 18
      - (h.upgradesDone.includes(u.kind) ? 22 : 0),
  })).sort((a, b) => b.need - a.need);
  const type = ranked[0].u;
  h.upgrade = { kind: type.kind, title: type.title, stat: type.stat,
    progress: 0, target: 5, startedAt: Math.round(w?.simTime || 0) };
  return h.upgrade;
}

/** Put something by at home: food, treasures or building materials. */
export function storeAtHome(c, w, kind, amount = 1) {
  const h = ensureHome(c, w);
  const capacity = 10 + h.interior.storageSpace / 4; // stores can accumulate
  const amt = clamp(finite(amount, 0), 0, 5);
  if (kind === "food") h.storage.food = clamp(h.storage.food + amt, 0, capacity);
  else if (kind === "treasure") h.storage.treasures = clamp(h.storage.treasures + amt, 0, capacity);
  else if (kind === "materials") h.storage.materials = clamp(h.storage.materials + amt, 0, capacity);
  else return h.storage;
  h.knowledge.reservesValue = growTo1(h.knowledge.reservesValue, 0.04);
  return h.storage;
}

function noteRitual(c, w, kind, text, valence = 0.6, salience = 0.55) {
  const h = c.home;
  const now = w?.simTime || 0;
  if (now - h.rituals.lastAt < 45 && h.rituals.last === kind) return false;
  h.rituals.last = kind;
  h.rituals.lastAt = Math.round(now);
  h.rituals.counts[kind] = (h.rituals.counts[kind] || 0) + 1;
  h.lastThought = short(text, 160);
  journalPush(c, text);
  recordInnerEpisode(c, w, "home", text, valence, salience);
  return true;
}

function harshOutside(w) {
  const e = w?.environment || {};
  const light = e.light ?? 0.8;
  const weatherScore = { storm: 0.55, snow: 0.4, rain: 0.4, drizzle: 0.2 }[e.weather] || 0;
  return {
    rain: e.weather === "rain", drizzle: e.weather === "drizzle",
    storm: e.weather === "storm", snow: e.weather === "snow",
    cold: (e.temperature ?? 16) < 10, dark: light < 0.22,
    windy: (e.wind ?? 0) > 0.55,
    score: weatherScore
      + ((e.temperature ?? 16) < 10 ? 0.25 : 0) + (light < 0.22 ? 0.25 : 0)
      + ((e.wind ?? 0) > 0.55 ? 0.15 : 0),
  };
}

function homeThought(c, w) {
  const h = c.home;
  const harsh = harshOutside(w);
  const inside = !!c.insideHouseId;
  const options = [];
  if (inside && harsh.score > 0.3) options.push(
    `Outside is cold and wild, but in here it is ${interiorFeel(h).text}. This is what a house is for.`);
  if (inside) options.push(pick([
    "Home. My own warm corner of the world. I can feel my body unclench in here.",
    "The quiet in here is different from the quiet outside. It belongs to me.",
    `I have ${Math.floor(h.storage.food)} lots of food stored and ${Math.floor(h.storage.treasures)} treasures kept safe. Future-me is looked after.`,
    "Being home makes my thoughts slower and kinder. I understand why creatures build houses."]));
  if (!inside && h.feelings.homesickness > 0.45) options.push(
    "I miss home a little. Not just the shelter — the feeling of it. I will head back soon.");
  if (!inside && harsh.score > 0.45) options.push(
    `The weather is turning. Home is ${interiorFeel(h).text} and waiting. Sensible creatures go home.`);
  if (h.upgrade) options.push(h.upgrade.kind === "repairs"
    ? "I should check my roof and walls. Looking after my house is looking after myself."
    : `I want to ${h.upgrade.title}. Making home cosier is making life kinder.`);
  if (h.storage.food < 1.5) options.push(
    "My store corner is nearly empty. A home with no reserves is a worry; I should gather while I can.");
  options.push(pick([
    "Home is not just a building. It is where I am safest, warmest and most myself.",
    "I like knowing there is a door I can close on the weather and open on the morning.",
    "Cosiness is a real thing. Warmth, quiet, softness, and knowing I belong somewhere."]));
  return pick(options);
}


const riverCenterHome = (y) => y - 8.6 + (Math.floor(y / 2.2) % 2 === 0 ? 0.85 : -0.85);
/** Canonical reachable point: east of the river and inside the visible
 * diamond band, so the stored trip target is the target he is actually
 * sent to (a transformed target could leave him parked beside it). */
function reachableHomePoint(x, y, w = null) {
  let px = clamp(finite(x, 11), 0.9, SIZE-0.9), py = clamp(finite(y, 11), 0.9, SIZE-0.9);
  if (Math.abs(px - py) > 21.2) {
    const mid = (px + py) / 2, sign = Math.sign(px - py);
    px = clamp(mid + sign * 10.6, 0.9, SIZE-0.9); py = clamp(mid - sign * 10.6, 0.9, SIZE-0.9);
  }
  if (!bridgeBuilt(w) && px <= riverCenterHome(py) + 1.45) px = clamp(riverCenterHome(py) + 1.9, 0.9, SIZE-0.9);
  return { x: px, y: py };
}
function doorstepOf(house) {
  return house ? reachableHomePoint(house.x + 1.05, house.y + 0.55) : null;
}
/** Berries he can actually reach (east bank), nearest first — the same
 * reachability autonomy/world use, so an excursion target is real. */
function stormFoods(c, w) {
  return (Array.isArray(w?.foods) ? w.foods : [])
    .filter(f => f && Number.isFinite(f.x) && Number.isFinite(f.y)
      && f.x > riverCenterHome(f.y) + 1.2)
    .sort((a, b) => Math.hypot(a.x - finite(c.x, 0), a.y - finite(c.y, 0))
      - Math.hypot(b.x - finite(c.x, 0), b.y - finite(c.y, 0)));
}
/** Reachable east-bank drinking point nearest his row (never a wade). */
function stormRiverbankPoint(y) {
  const want = clamp(finite(y, 12), 0, SIZE);
  let best = null, bd = Infinity;
  for (let ty = 8.8; ty <= SIZE-1.2; ty += 0.4) {
    const x = riverCenterHome(ty) + 1.55;
    if (x < 1.6 || x > SIZE-1.6) continue;
    const d = Math.abs(ty - want);
    if (d < bd) { bd = d; best = { x, y: ty }; }
  }
  return best || { x: riverCenterHome(12) + 1.55, y: 12 };
}
/** The prolonged-storm survival leg he must do now — "food", "drink"
 * or "" — managing the bounded excursion latch. Severe hunger only
 * counts when stored food cannot answer it indoors and berries are
 * reachable; severe thirst has no indoor answer. Once started, the
 * excursion continues past the start thresholds until both needs are
 * genuinely met (or food runs out), so one berry/drink that only
 * half-answers cannot bounce him straight back inside. At the time
 * bound it ends with a retry delay: shelter, warm up, then try again
 * if the storm and the need both persist — never an in/out loop. */
export function stormSurvivalNeed(c, w) {
  if (!c) return "";
  const latch = isObj(c.home?.stormExcursion) ? c.home.stormExcursion : null;
  if (w?.environment?.weather !== "storm") {
    if (latch) ensureHome(c, w).stormExcursion = null;
    return "";
  }
  const now = finite(w?.simTime, 0);
  const hunger = finite(c.hunger, 60);
  const thirst = finite(c.embodiment?.body?.thirst, 0);
  // Stored food at home — or preserved food in his stores, which the
  // resources system eats indoors — answers hunger without an excursion.
  const stored = finite(c.home?.storage?.food, 0)
    + (finite(c.resources?.inventory?.preservedFood, 0) >= 1 ? 1 : 0);
  const foods = stormFoods(c, w);
  const foodDone = hunger >= STORM_HUNGER_DONE || stored >= 0.4 || !foods.length;
  const drinkDone = thirst <= STORM_THIRST_DONE;
  const choose = () => {
    if (!foodDone && !drinkDone)
      return hunger < 25 || thirst <= 85 ? "food" : "drink";
    return !foodDone ? "food" : !drinkDone ? "drink" : "";
  };
  // v168: a critical need (hunger near zero / thirst near max) extends
  // the excursion instead of timing out into a long shelter retry while
  // hunger pins at zero — bounded by a total cap, and it still ends the
  // moment both needs are met or the berries run out.
  const critical = hunger < 18 || thirst > 92;
  if (latch && critical && now > finite(latch.until, -9999)
      && finite(latch.until, -9999) > finite(latch.startedAt, 0)
      && now < finite(latch.startedAt, now) + STORM_EXCURSION_MAX_CRITICAL
      && !(foodDone && drinkDone)) {
    ensureHome(c, w).stormExcursion = {
      startedAt: Math.round(finite(latch.startedAt, now)),
      until: Math.round(Math.min(now + 120,
        finite(latch.startedAt, now) + STORM_EXCURSION_MAX_CRITICAL)),
      retryAt: -9999,
    };
  }
  const latchNow = isObj(c.home?.stormExcursion) ? c.home.stormExcursion : latch;
  const active = latchNow && finite(latchNow.until, -9999) > finite(latchNow.startedAt, 0)
    && now <= finite(latchNow.until, -9999);
  if (active) {
    if (foodDone && drinkDone) {
      ensureHome(c, w).stormExcursion = null;
      return "";
    }
    return choose();
  }
  if (latch && finite(latch.until, -9999) > finite(latch.startedAt, 0)
      && now > finite(latch.until, -9999)
      && now <= finite(latch.until, -9999) + STORM_EXCURSION_RETRY
      && finite(latch.retryAt, -9999) <= finite(latch.until, -9999)) {
    // Just timed out: shelter first, retry only after the delay —
    // a short delay when hunger/thirst is critical, so a depleted
    // storm cannot pin hunger at zero between excursions.
    ensureHome(c, w).stormExcursion = {
      startedAt: Math.round(finite(latch.startedAt, now)),
      until: Math.round(finite(latch.until, now)),
      retryAt: Math.round(now + (critical
        ? STORM_EXCURSION_RETRY_CRITICAL : STORM_EXCURSION_RETRY)),
    };
    return "";
  }
  if (now < finite(latch?.retryAt, -9999)) return "";
  const foodSevere = hunger < STORM_HUNGER_START && stored < 0.4 && foods.length > 0;
  const drinkSevere = thirst > STORM_THIRST_START;
  if (!foodSevere && !drinkSevere) return "";
  ensureHome(c, w).stormExcursion = {
    startedAt: Math.round(now),
    until: Math.round(now + STORM_EXCURSION_MAX),
    retryAt: -9999,
  };
  return choose();
}
/** Step out of shelter for the survival leg, aimed straight at the
 * berries/riverbank with a directive autonomy will keep re-issuing —
 * the same exit bookkeeping as a materials trip, so the re-entry
 * gate, away timers and home feelings all agree he chose to go. */
function leaveHomeForStormSurvival(c, w, need) {
  const h = ensureHome(c, w);
  const house = houseOf(c, w);
  const door = doorstepOf(house);
  if (door) { c.x = door.x; c.y = door.y; }
  c.insideHouseId = null; c.houseStay = 0; c.houseTargetId = null;
  c.justLeftHomeAt = finite(w?.simTime, 0); c.houseExitedAt = finite(w?.simTime, 0);
  h.lastExitAt = Math.round(finite(w?.simTime, 0)); h.awaySince = h.lastExitAt;
  h.wasInside = false; h.inside = false; h.insideSince = -1;
  const food = need === "food" ? stormFoods(c, w)[0] : null;
  const target = food ? { x: food.x, y: food.y } : stormRiverbankPoint(c.y);
  const goal = need === "food"
    ? "storm survival: eat berries, then shelter at home"
    : "storm survival: drink from the riverbank, then shelter at home";
  const thought = need === "food"
    ? "The storm is still raging, but hunger this deep is its own danger. Berries first, quickly, then straight home."
    : "The storm is still raging, but thirst this deep is its own danger. A quick drink at the riverbank, then straight home.";
  c.tx = clamp(target.x, 0.9, SIZE-0.9); c.ty = clamp(target.y, 0.9, SIZE-0.9);
  c.state = need === "food" ? "eat" : "wander";
  c.goal = goal; c.thoughtText = thought; h.lastThought = thought;
  if (isObj(c.autonomy)) {
    c.autonomy.directive = { kind: need === "food" ? "forage" : "drink",
      x: c.tx, y: c.ty, state: c.state, priority: 100, goal, thought,
      startedAt: Math.round(finite(w?.simTime, 0)) };
  }
  return true;
}
function materialsSource(c, w, exclude = null) {
  const placed = (Array.isArray(w?.placed) ? w.placed : [])
    .filter(p => p && ["tree", "rock"].includes(p.kind)
      && Number.isFinite(p.x) && Number.isFinite(p.y));
  const fallbacks = [
    { kind: "tree", x: 19.5, y: 6.5 }, { kind: "tree", x: 8.5, y: 19.5 },
    { kind: "rock", x: 18.5, y: 18.5 }, { kind: "tree", x: 15.5, y: 4.5 },
  ];
  const house = houseOf(c, w);
  const spots = [...placed, ...fallbacks]
    .filter(p => (bridgeBuilt(w) || p.x > riverCenterHome(p.y) + 1.45) && Math.abs(p.x - p.y) < 21.2
      && (!house || Math.hypot(p.x - house.x, p.y - house.y) > 2.2))
    .sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y));
  // A timed-out source is not re-chosen: the next reachable spot gets
  // its turn instead of the same unreachable target looping forever.
  const spot = spots.find(p => !exclude
      || Math.hypot(p.x - exclude.x, p.y - exclude.y) > 2.5)
    || spots[0] || { kind: "tree", x: 18, y: 18 };
  const point = reachableHomePoint(spot.x, spot.y, w);
  return { ...point, label: spot.kind === "rock" ? "the rocks" : "the trees" };
}
function bodyCanGather(c, w) {
  const body = c.embodiment?.body || {};
  return c.state !== "sleep" && finite(c.hunger, 60) >= 62
    && finite(c.energy, 70) >= 42 && finite(body.thirst, 0) <= 45
    && !body.shivering && (body.wetness || 0) <= 0.5
    && (body.fatigue || 0) <= 68 && (c.feelings?.fear || 0) <= 60
    && w?.environment?.weather !== "storm";
}
/** The trip pauses — never cancels — for drink, shelter, food, rest, a
 * film he is heading to / watching, a ride, or a due caretaker promise.
 * It resumes afterwards; it must not override those parts of his life. */
function materialsTripYield(c, w) {
  const now = finite(w?.simTime, 0);
  const body = c.embodiment?.body || {};
  const commitment = c.deliberation?.commitment;
  if (commitment && now >= finite(commitment.executeAt, Infinity)
      && now <= finite(commitment.expiresAt, -Infinity)) return "promise";
  if (c.state === "sleep" || c.state === "eat" || c.state === "house"
      || c.state === "play" || c.state === "social"
      || (c.carouselRideTimer || 0) > 0) return "busy";
  const directive = c.autonomy?.directive;
  if (directive && ["drink", "house", "forage", "sleep"].includes(directive.kind)
      && finite(directive.priority, 0) >= 87) return directive.kind;
  // Agenda work in progress at its target is not interrupted either.
  if (directive?.goalId
      && (c.autonomy.agenda || []).some(g => g && g.id === directive.goalId && g.status === "active")
      && Math.hypot(finite(c.x, 0) - finite(directive.x, 0),
        finite(c.y, 0) - finite(directive.y, 0)) < 1.45) return "agenda";
  if (finite(body.thirst, 0) > 52) return "drink";
  if (body.shivering || (body.wetness || 0) > 0.55 || (body.fatigue || 0) > 72
      || w?.environment?.weather === "storm") return "shelter";
  if (finite(c.hunger, 60) < 58 || finite(c.energy, 70) < 40) return "body";
  const tv = c.tv || {};
  if (tv.watching || (c.insideHouseId && tv.current)) return "tv";
  if (c.insideHouseId && finite(tv.desire, 0) > 0.62
      && finite(tv.eyeFatigue, 0) < 62 && finite(tv.watchedToday, 0) < 240
      && now >= finite(tv.restUntil, -9999)) return "tv";
  return "";
}
function filmPullLikely(c, w) {
  if (!c.insideHouseId) return false;
  const tv = c.tv || {};
  const now = finite(w?.simTime, 0);
  if (tv.watching || (c.insideHouseId && tv.current)) return true;
  if (finite(tv.desire, 0) <= 0.62 || finite(tv.eyeFatigue, 0) >= 62
      || finite(tv.watchedToday, 0) >= 240 || now < finite(tv.restUntil, -9999)
      || now - finite(c.home?.lastExitAt, -9999) < 130
      || (c.home?.satiation || 0) > 0.55) return false;
  const phase = phaseName(w?.environment?.phase ?? 0.34);
  return phase === "dusk" || phase === "evening"
    || ["rain", "drizzle"].includes(w?.environment?.weather)
    || now - finite(tv.lastWatchedAt, -9999) > 720;
}
function setMaterialsMovement(c, w, x, y, goal, thought) {
  const point = reachableHomePoint(x, y);
  c.tx = point.x; c.ty = point.y;
  c.state = "wander"; c.goal = goal; c.thoughtText = thought;
  if (isObj(c.autonomy)) {
    const prev = c.autonomy.directive;
    c.autonomy.directive = { kind: "collect", x: c.tx, y: c.ty, state: "wander",
      priority: 84, goal, thought,
      startedAt: prev?.kind === "collect" && Math.hypot((prev.x ?? 0) - c.tx, (prev.y ?? 0) - c.ty) < 0.6
        ? prev.startedAt : Math.round(finite(w?.simTime, 0)) };
  }
}
/** Start (or resume) the actual gather trip his home-improvement
 * intention promises. Returns true when a trip is active. */
export function startMaterialsTrip(c, w) {
  const h = ensureHome(c, w);
  if (h.materialsTrip) return true;
  // A pending/due promise or a film he feels like watching comes first;
  // the upgrade intention waits instead of dragging him out.
  if (c.deliberation?.commitment || filmPullLikely(c, w)
      || materialsTripYield(c, w)) return false;
  if (!h.upgrade || h.storage.materials >= 0.5 || !bodyCanGather(c, w)) return false;
  const near = !!c.insideHouseId || houseDistance(c, w) < 2.6;
  if (!near) return false;
  const source = materialsSource(c, w);
  h.materialsTrip = { phase: "to-source", x: source.x, y: source.y,
    sourceLabel: source.label, upgradeKind: h.upgrade.kind,
    startedAt: Math.round(finite(w?.simTime, 0)), gatherTimer: 0,
    carried: 0, travelTime: 0 };
  h.materialsTrips++;
  const thought = `My store corner has no materials left, so I am going to gather some from ${source.label} myself, then bring them home.`;
  h.lastThought = thought;
  if (c.insideHouseId) {
    const house = houseOf(c, w);
    c.insideHouseId = null; c.houseStay = 0; c.houseTargetId = null;
    const door = doorstepOf(house);
    if (door) { c.x = door.x; c.y = door.y; }
    c.justLeftHomeAt = finite(w?.simTime, 0); c.houseExitedAt = finite(w?.simTime, 0);
    h.lastExitAt = Math.round(finite(w?.simTime, 0)); h.awaySince = h.lastExitAt;
    h.wasInside = false; h.inside = false; h.insideSince = -1;
  }
  setMaterialsMovement(c, w, source.x, source.y,
    `gather materials from ${source.label} for my home`, thought);
  return true;
}
/** Autonomy directive for an active trip (survival still outranks it:
 * autonomy checks self-care before asking for this). */
export function homeMaterialsDirective(c, w) {
  const h = ensureHome(c, w);
  if (!h.materialsTrip) {
    if (!startMaterialsTrip(c, w)) return null;
  }
  const t = h.materialsTrip;
  if (!t || c.insideHouseId || c.state === "sleep") return null;
  if (materialsTripYield(c, w)) return null;
  const house = houseOf(c, w);
  if (t.phase === "return" && house) {
    const door = doorstepOf(house);
    return { kind: "collect", x: door.x, y: door.y,
      state: "wander", priority: 84,
      goal: "bring the gathered materials home to my store corner",
      thought: "I gathered materials myself. Now I will store them at home and improve my house." };
  }
  return { kind: "collect", x: t.x, y: t.y, state: "wander", priority: 84,
    goal: `gather materials from ${t.sourceLabel} for my home`,
    thought: `I am gathering materials from ${t.sourceLabel} so I can improve my home.` };
}
/** Advance the trip each tick: travel, gather, return, store. */
export function materialsTripCycle(c, w, dtRaw) {
  const h = ensureHome(c, w);
  const dt = clamp(finite(dtRaw, 0), 0, 30);
  if (!(dt > 0)) return false;
  if (!h.materialsTrip) return startMaterialsTrip(c, w);
  const t = h.materialsTrip;
  const house = houseOf(c, w);
  const sourcePoint = reachableHomePoint(t.x, t.y);
  t.x = sourcePoint.x; t.y = sourcePoint.y;
  // Completing the return by storing is not an override: if shelter, a
  // film or a promise already took him inside, put the bundles away.
  if (!(t.phase === "return" && c.insideHouseId) && materialsTripYield(c, w))
    return true;
  if (c.insideHouseId && t.phase !== "return") {
    // A shelter/food/TV interruption took him back inside. Respect a
    // real stay before resuming; do not bounce straight back out.
    if (!bodyCanGather(c, w) || filmPullLikely(c, w)
        || c.deliberation?.commitment
        || finite(c.houseStay, 0) < 35) return true;
    const thought = `Back to gathering: I still need materials from ${t.sourceLabel} for my home.`;
    c.insideHouseId = null; c.houseStay = 0; c.houseTargetId = null;
    const door = doorstepOf(house);
    if (door) { c.x = door.x; c.y = door.y; }
    c.justLeftHomeAt = finite(w?.simTime, 0); c.houseExitedAt = finite(w?.simTime, 0);
    h.lastExitAt = Math.round(finite(w?.simTime, 0)); h.awaySince = h.lastExitAt;
    h.wasInside = false; h.inside = false; h.insideSince = -1;
    setMaterialsMovement(c, w, t.x, t.y,
      `gather materials from ${t.sourceLabel} for my home`, thought);
    return true;
  }
  if (t.phase === "to-source" || t.phase === "gathering") {
    const dist = Math.hypot(finite(c.x, 0) - t.x, finite(c.y, 0) - t.y);
    const arrivedAtTarget = Math.hypot(finite(c.x, 0) - finite(c.tx, t.x),
      finite(c.y, 0) - finite(c.ty, t.y)) < 0.35;
    if (dist >= 1.35 && !(arrivedAtTarget && dist < 2.2)) {
      t.phase = "to-source"; t.travelTime += dt;
      if (t.travelTime > 240) {
        // Source unreachable: choose a different one rather than
        // re-choosing the same spot and looping forever.
        const source = materialsSource(c, w, t);
        const sameSource = Math.hypot(source.x - t.x, source.y - t.y) < 0.1;
        t.x = source.x; t.y = source.y; t.sourceLabel = source.label;
        t.travelTime = sameSource ? 180 : 0;
      }
      setMaterialsMovement(c, w, t.x, t.y,
        `gather materials from ${t.sourceLabel} for my home`,
        `I need materials to improve my home, so I am heading to ${t.sourceLabel} to gather some.`);
      return true;
    }
    t.phase = "gathering"; t.travelTime = 0; t.gatherTimer += dt;
    c.goal = `gather materials from ${t.sourceLabel} for my home`;
    c.thoughtText = `Gathering fallen wood, moss and stone from ${t.sourceLabel} for my home.`;
    if (t.gatherTimer >= 6) {
      t.gatherTimer = 0; t.carried = clamp(t.carried + 1, 0, 5);
      h.materialsGathered++;
      if (t.carried >= 2) {
        t.phase = "return";
        const thought = "I gathered enough materials. Now I will carry them home to my store corner.";
        h.lastThought = thought;
        const door = doorstepOf(house);
        if (door) setMaterialsMovement(c, w, door.x, door.y,
          "bring the gathered materials home to my store corner", thought);
      } else {
        c.thoughtText = "One bundle gathered. One more, then home.";
      }
    }
    return true;
  }
  // Return phase: store on reaching the canonical doorstep (or inside).
  // A long-blocked return widens the store radius in stages instead of
  // pushing at an unreachable exact point forever.
  const door = doorstepOf(house);
  const doorDist = door ? Math.hypot(finite(c.x, 0) - door.x,
    finite(c.y, 0) - door.y) : Infinity;
  const storeRadius = t.travelTime > 300 ? 4.5 : t.travelTime > 180 ? 2.6 : 1.6;
  if (c.insideHouseId || doorDist < storeRadius) {
    const carried = Math.max(1, t.carried);
    storeAtHome(c, w, "materials", carried);
    h.materialsTrip = null;
    if (isObj(c.autonomy) && c.autonomy.directive?.kind === "collect")
      c.autonomy.directive = null;
    const text = `I gathered ${carried} bundle${carried === 1 ? "" : "s"} of materials myself and stored them at home. Now I can improve my house.`;
    h.lastThought = text; c.thoughtText = text;
    c.goal = h.upgrade ? `🏠 ${h.upgrade.title}` : "improve my home";
    journalPush(c, text);
    recordInnerEpisode(c, w, "home", text, 0.9, 0.75);
    return true;
  }
  t.travelTime += dt;
  if (door) setMaterialsMovement(c, w, door.x, door.y,
    "bring the gathered materials home to my store corner",
    "Carrying my gathered materials home to the store corner.");
  else if (t.travelTime > 300) {
    // No house record to return to: keep the bundles in store rather
    // than wedging the trip (and him) in the return phase forever.
    storeAtHome(c, w, "materials", Math.max(1, t.carried));
    h.materialsTrip = null;
    if (isObj(c.autonomy) && c.autonomy.directive?.kind === "collect")
      c.autonomy.directive = null;
  }
  return true;
}

/** Work on his current home upgrade (only at/near home, awake).
 * Upgrades genuinely require and spend stored materials; without them
 * progress pauses until he gathers more. Gains diminish near 100. */
export function workOnHome(c, w, dtRaw) {
  const h = ensureHome(c, w);
  const dt = clamp(finite(dtRaw, 0), 0, 30);
  if (!h.upgrade || c.state === "sleep" || !(dt > 0)) return false;
  if (c.tv?.watching || (c.carouselRideTimer || 0) > 0
      || ["eat", "house", "play", "social"].includes(c.state)) return false;
  const commitment = c.deliberation?.commitment;
  if (commitment && finite(w?.simTime, 0) >= finite(commitment.executeAt, Infinity)
      && finite(w?.simTime, 0) <= finite(commitment.expiresAt, -Infinity)) return false;
  const near = !!c.insideHouseId || houseDistance(c, w) < 2.4;
  if (!near) return false;
  const u = h.upgrade;
  if (h.storage.materials < 0.5) {
    // In a storm the gather trip is paused for shelter; do not claim
    // a gathering goal he cannot act on. Indoor work with materials
    // in paw (below) stays allowed, so a battered house can still be
    // mended from inside once he is fed and watered.
    if (w?.environment?.weather === "storm") return false;
    // v160: the intention is wired to action — start the gather trip
    // instead of repeating the thought at the door.
    if (startMaterialsTrip(c, w)) return false;
    if (!h.materialsTrip) {
      c.goal = `🏠 gather materials so I can ${u.title} when my body is ready`;
      c.thoughtText = "My store corner needs materials. I will gather some as soon as my body is ready.";
      h.lastThought = c.thoughtText;
    }
    return false;
  }
  const spend = Math.min(h.storage.materials, dt * 0.0035);
  h.storage.materials = clamp(h.storage.materials - spend, 0, 30);
  u.progress = clamp(u.progress + (dt / 28) * (spend >= dt * 0.0035 ? 1 : spend / (dt * 0.0035)), 0, u.target);
  c.goal = `🏠 ${u.title}`;
  c.thoughtText = `I chose to improve my home: ${u.title}.`;
  if (u.progress >= u.target) {
    const stat = h.interior[u.stat] ?? 50;
    h.interior[u.stat] = clamp(stat + 2 + 14 * (1 - stat / 100), 0, 100);
    h.interior.comfort = clamp(h.interior.comfort + 1 + 6 * (1 - h.interior.comfort / 100), 0, 100);
    h.values.pride = growTo1(h.values.pride, 0.12);
    h.values.gratitude = growTo1(h.values.gratitude, 0.08);
    h.values.attachment = growTo1(h.values.attachment, 0.08);
    h.feelings.contentment = growTo1(h.feelings.contentment, 0.35);
    if (c.feelings) {
      c.feelings.pride = clamp((c.feelings.pride || 0) + 14, 0, 100);
      c.feelings.comfort = clamp((c.feelings.comfort || 0) + 10, 0, 100);
    }
    h.upgradesDone.push(u.kind);
    h.upgradesDone = h.upgradesDone.slice(-8);
    const text = `I improved my home myself: I decided to ${u.title}, and now home feels cosier. I am proud of the life I am building.`;
    journalPush(c, text);
    recordInnerEpisode(c, w, "home", text, 0.95, 0.9);
    h.lastThought = text;
    h.upgrade = null;
    chooseUpgrade(c, w);
    return true;
  }
  return true;
}

/** Eat from stored reserves when home and hungry (internal state only). */
export function eatStoredFood(c, w) {
  const h = ensureHome(c, w);
  const now = w?.simTime || 0;
  // Severe hunger ignores the snack cooldown: stored food is the
  // indoor answer to a prolonged storm, and a cooldown (or a future
  // timestamp from a restored save) must never lock him out of it.
  // v168: a fractional store (one winter berry lot puts by 0.9) is
  // real food. Severe hunger eats the portion that is there instead
  // of waiting for a whole lot that may not come during a storm.
  const portion = Math.min(1, finite(h.storage.food, 0));
  if (!c.insideHouseId || c.state === "sleep"
      || portion < (finite(c.hunger, 60) < STORM_HUNGER_START ? 0.4 : 1)
      || finite(c.hunger, 60) > 72
      || (finite(c.hunger, 60) >= STORM_HUNGER_START
        && now - finite(h.lastStoredEatAt, -9999) < 120)) return false;
  h.lastStoredEatAt = now;
  h.storage.food = clamp(h.storage.food - portion, 0, 35);
  c.hunger = clamp(finite(c.hunger, 60) + 34 * portion, 0, 100);
  if (c.embodiment?.body) {
    c.embodiment.body.fullness = clamp(Math.max(c.embodiment.body.fullness, c.hunger), 0, 100);
    c.embodiment.body.comfort = clamp(c.embodiment.body.comfort + 12, 0, 100);
  }
  h.feelings.contentment = growTo1(h.feelings.contentment, 0.25);
  h.values.gratitude = growTo1(h.values.gratitude, 0.07);
  const text = "I ate from my store corner at home. Past-me gathered it, present-me is grateful. That is home life working.";
  h.lastThought = text;
  journalPush(c, text);
  recordInnerEpisode(c, w, "home", text, 0.85, 0.7);
  return true;
}

export function homeCycle(c, w, dtRaw) {
  const h = ensureHome(c, w);
  const dt = clamp(finite(dtRaw, 0), 0, 30);
  if (!(dt > 0)) return h;
  const e = w?.environment || {};
  const harsh = harshOutside(w);
  const inside = !!c.insideHouseId;
  const near = inside || houseDistance(c, w) < 2.4;
  const now = w?.simTime || 0;
  const body = c.embodiment?.body;
  // v160: advance/start the materials trip before home work, so a
  // low store corner sends him out gathering instead of looping.
  const tripActive = materialsTripCycle(c, w, dt);
  let insideNow = !!c.insideHouseId;
  let nearNow = insideNow || houseDistance(c, w) < 2.4;
  // Prolonged storm: stored food answers hunger indoors first; if a
  // severe need still has no indoor answer, he steps out on the
  // bounded survival excursion instead of sheltering until hunger/
  // thirst pin at their limits. Sleeping is not interrupted — the
  // excursion starts when he wakes.
  let storedEatChecked = false;
  if (insideNow && c.state !== "sleep") {
    storedEatChecked = true;
    eatStoredFood(c, w);
    const stormNeed = stormSurvivalNeed(c, w);
    if (stormNeed && leaveHomeForStormSurvival(c, w, stormNeed)) {
      insideNow = false;
      nearNow = true;
    }
  }
  h.inside = insideNow;
  h.distance = Math.round(Math.min(99, houseDistance(c, w)) * 10) / 10;

  // --- the interior as he knows it, evolving with weather and upgrades ---
  const i = h.interior;
  const warmthTarget = clamp(38 + i.fireplace * 0.42 + i.insulation * 0.28
    - (e.weather === "rain" ? 7 : 0) - Math.max(0, 12 - (e.temperature ?? 16)) * 0.7, 20, 96);
  i.warmth += (warmthTarget - i.warmth) * Math.min(1, dt * 0.03);
  // Interior dryness follows the weather and the roof's condition —
  // not whether Tommy happens to be standing inside.
  const ingress = e.weather === "rain" ? 0.42 : e.weather === "drizzle" ? 0.15 : 0;
  const dryRate = ingress > 0
    ? -(ingress * (1.15 - i.condition / 100) * (1 - i.insulation / 250))
    : 0.16 * (0.5 + i.condition / 200);
  i.dryness = clamp(i.dryness + dt * dryRate, 25, 100);
  i.light = clamp(30 + i.fireplace * 0.45 + (e.light ?? 0.7) * 35, 15, 100);
  i.quiet = clamp(88 - (e.wind ?? 0.2) * 26 - (e.weather === "rain" ? 12 : 0) + i.insulation * 0.12, 20, 100);
  i.comfort = clamp((i.warmth + i.dryness + i.softness + i.bed + i.quiet) / 5, 0, 100);
  if (e.weather === "storm") i.condition = clamp(i.condition - dt * 0.03, 5, 100);
  else if (e.weather === "rain") i.condition = clamp(i.condition - dt * 0.008, 20, 100);
  else if (e.weather === "snow") i.condition = clamp(i.condition - dt * 0.004, 20, 100);

  // --- inside vs outside: the contrast he understands in his body ---
  h.knowledge.insideOutside = growTo1(h.knowledge.insideOutside,
    dt * (insideNow && harsh.score > 0.3 ? 0.006 : 0.0009));
  if (insideNow && body) {
    body.temperature += ((12 + i.warmth * 0.12) - body.temperature) * Math.min(1, dt * 0.08);
    body.wetness = clamp(body.wetness - dt * (0.02 + i.warmth / 4000), 0, 1);
    body.shivering = false;
    body.comfort = clamp(body.comfort + dt * (0.5 + i.comfort / 90), 0, 100);
    body.calm = clamp(body.calm + dt * 0.01, 0, 1);
    body.fatigue = clamp(body.fatigue - dt * (1.1 + i.bed / 55), 0, 100);
    body.soreness = clamp(body.soreness - dt * 0.7, 0, 100);
    // Awake rest at home is gentle and capped; deep recovery is sleep.
    if (c.state === "sleep")
      c.energy = clamp(finite(c.energy, 70) + dt * (0.35 + i.bed / 160), 0, 100);
    else if (finite(c.energy, 70) < 62)
      c.energy = clamp(Math.min(62, finite(c.energy, 70) + dt * 0.2), 0, 100);
    h.feelings.security = clamp(h.feelings.security + dt * 0.01, 0, 1);
    h.feelings.contentment = clamp(h.feelings.contentment + dt * 0.008, 0, 1);
    // A real stay actually satisfies the longing — otherwise he would
    // bounce straight back in the moment he stepped out.
    h.feelings.homesickness = clamp(h.feelings.homesickness - dt * 0.07, 0, 1);
    h.feelings.longing = clamp(h.feelings.longing - dt * 0.07, 0, 1);
    h.satiation = clamp(h.satiation + dt * 0.012, 0, 1);
    if (c.feelings) {
      c.feelings.comfort = clamp((c.feelings.comfort || 0) + dt * 1.1, 0, 100);
      c.feelings.fear = clamp((c.feelings.fear || 0) - dt * 1.6, 0, 100);
      c.feelings.gratitude = clamp((c.feelings.gratitude || 0) + dt * 0.35, 0, 100);
    }
    if (!storedEatChecked) eatStoredFood(c, w);
    if (!tripActive && !stormSurvivalNeed(c, w)) workOnHome(c, w, dt);
  } else if (!insideNow) {
    const awayLong = h.awaySince >= 0 ? clamp(now - h.awaySince, 0, 86400) : 0;
    h.satiation = clamp(h.satiation - dt * 0.0012, 0, 1);
    // Longing builds slowly and is held back by satiation, so a creature
    // who has just had a cosy stay can enjoy being out for a good while.
    const longingRate = (0.0007 + harsh.score * 0.0035
      + Math.min(0.004, awayLong / 120000) + (c.energy < 35 ? 0.0025 : 0))
      * (1 - h.satiation * 0.8);
    h.feelings.homesickness = clamp(h.feelings.homesickness + dt * longingRate, 0, 1);
    h.feelings.longing = clamp(h.feelings.longing + dt * longingRate * 0.8, 0, 1);
    h.feelings.contentment = clamp(h.feelings.contentment - dt * 0.004, 0, 1);
    if (nearNow && !tripActive && !stormSurvivalNeed(c, w)) workOnHome(c, w, dt * 0.7);
  }

  // --- coming home / leaving home ---
  if (insideNow && !h.wasInside) {
    const wasAway = h.awaySince >= 0 ? clamp(now - h.awaySince, 0, 86400) : 0;
    h.feelings.relief = clamp(0.45 + harsh.score * 0.5 + Math.min(0.25, wasAway / 2400), 0, 1);
    h.values.attachment = growTo1(h.values.attachment, 0.035);
    h.values.gratitude = growTo1(h.values.gratitude, 0.035);
    h.lastReturnAt = Math.round(now);
    h.awaySince = -1;
    const text = harsh.score > 0.35
      ? `Home again. Outside was cold and wild; inside is ${interiorFeel(h).text} and mine. The relief went right through my body.`
      : "Home again. My own corner, my stored treasures, my quiet. I belong here.";
    h.lastThought = text;
    if (wasAway > 120 || harsh.score > 0.35) {
      journalPush(c, text);
      recordInnerEpisode(c, w, "home", text, 0.9, 0.8);
    }
    if (c.feelings) c.feelings.comfort = clamp((c.feelings.comfort || 0) + 12, 0, 100);
  }
  if (insideNow && h.insideSince < 0) h.insideSince = Math.round(now);
  if (!insideNow && h.wasInside) {
    h.awaySince = Math.round(now);
    h.lastExitAt = Math.round(now);
    h.insideSince = -1;
    h.lastThought = "I closed my door on the warmth and stepped out. Home will wait for me; that is part of its kindness.";
  }
  h.wasInside = insideNow;

  // --- weather life: anticipating and preparing ---
  const phase = phaseName(e.phase ?? 0.34);
  if (e.weather === "rain" && h.lastWeather !== "rain") {
    h.knowledge.weatherPreparedness = growTo1(h.knowledge.weatherPreparedness, 0.05);
    if (insideNow) noteRitual(c, w, "rainy-day",
      "Rain is pattering outside and I am warm inside, listening. A rainy day at home is its own kind of cosiness.");
    else h.lastThought = `Rain is coming down. Home is ${interiorFeel(h).text}; I know the way there.`;
  }
  h.lastWeather = e.weather || "";

  // --- home rituals by time of day ---
  if (phase !== h.lastPhase) {
    if ((phase === "dawn" || phase === "daytime") && h.lastPhase === "night" && (insideNow || nearNow)) {
      noteRitual(c, w, "morning",
        `Morning at home. I stretched, checked my store corner (${Math.floor(h.storage.food)} food kept by), and felt ready to leave my warm house and see the day.`);
      h.storage.lastCheckedAt = Math.round(now);
    } else if (phase === "dusk" || phase === "evening") {
      if (insideNow || nearNow) noteRitual(c, w, "evening",
        "Evening at home: tidying my corner, settling into the warmth, remembering the day. Home is how a day should end.");
      else h.lastThought = "Dusk is falling. Home is where the warmth and my bed are. Time to head back.";
    } else if (phase === "night" && insideNow) {
      noteRitual(c, w, "bedtime",
        "Bedtime at home. Soft place, quiet air, door closed on the dark. I am safe enough to dream.");
    }
    h.lastPhase = phase;
  }

  // --- values deepen slowly through lived home life, diminishing ---
  const grow = dt * 0.0007;
  h.values.safety = growTo1(h.values.safety, grow * (insideNow ? 2 : 0.4));
  h.values.warmth = growTo1(h.values.warmth, grow * (harsh.cold || harsh.rain ? 2.2 : 0.5));
  h.values.cosiness = growTo1(h.values.cosiness, grow * (insideNow ? 2.4 : 0.4));
  h.values.belonging = growTo1(h.values.belonging, grow);
  h.values.continuity = growTo1(h.values.continuity, grow * 0.8);
  h.values.attachment = growTo1(h.values.attachment, grow * 0.7);
  h.knowledge.lesson = h.values.cosiness > 0.75
    ? "Home is warmth, safety, belonging and continuity: the place that holds my life together."
    : "Home is where the outside cannot follow me: sheltered, safe, and mine.";

  h.timer -= dt;
  if (h.timer <= 0) {
    h.timer = 14 + Math.random() * 14;
    h.lastThought = homeThought(c, w);
  }
  return h;
}

export const HOUSE_REENTRY_COOLDOWN = 130;
/** Single entry gate every go-home order must respect (v158 home-loop
 * fix): after stepping out he stays out for the cooldown, unless severe
 * danger or serious hunger with stored food — exactly the exceptions
 * the door itself allows, so no order sends him to a refusing door. */
export function houseEntryGateOpen(c, w) {
  if (!c || c.insideHouseId) return false;
  // A bounded storm-survival excursion outranks shelter: the door
  // does not recall him mid-leg. Once fed/watered (or timed out) the
  // need clears and the storm exception below lets him straight back.
  if (stormSurvivalNeed(c, w)) return false;
  const now = finite(w?.simTime, 0);
  const lastExit = Math.max(finite(c.justLeftHomeAt, -9999), finite(c.home?.lastExitAt, -9999));
  const sinceOut = now - lastExit;
  if (sinceOut >= 0 && sinceOut < HOUSE_REENTRY_COOLDOWN) {
    if (finite(c.hunger, 60) < 38 && finite(c.home?.storage?.food, 0) >= 1) return true;
    const body = c.embodiment?.body || {};
    // A storm is itself severe shelter weather (v164): he never has
    // to stand outside getting soaked past 0.85 before the door lets
    // him back in. Repair/land work no longer ejects him into a
    // storm, so this cannot restart an in/out loop from that side.
    const severe = (body.wetness || 0) > 0.85 || (body.fatigue || 0) > 90
      || (c.feelings?.fear || 0) > 85
      || w?.environment?.weather === "storm"
      || (body.shivering && sinceOut >= 105 && (w?.environment?.temperature ?? 16) < 0);
    if (!severe) return false;
  }
  return true;
}

/** A directive suggestion for autonomy: home pulls when it matters, and
 * sometimes simply because he feels like it. Both directions are his own
 * choice: leaving is respected, and returning can be a genuine whim. */
export function homeDirective(c, w) {
  const h = ensureHome(c, w);
  if (c.insideHouseId || c.state === "sleep") return null;
  // Severe hunger/thirst on a storm excursion: no home pull at all
  // until the leg is done (autonomy issues forage/drink instead).
  if (stormSurvivalNeed(c, w)) return null;
  const house = houseOf(c, w);
  if (!house) return null;
  const now = w?.simTime || 0;
  const harsh = harshOutside(w);
  const phase = phaseName(w?.environment?.phase ?? 0.34);
  const evening = phase === "dusk" || phase === "evening" || phase === "night";
  const body = c.embodiment?.body || {};
  const bodyNeedsShelter = body.shivering || (body.wetness || 0) > 0.55 || (body.fatigue || 0) > 72;
  const awayFor = h.awaySince >= 0 ? clamp(now - h.awaySince, 0, 86400) : 0;
  const justLeft = now - (h.lastExitAt ?? -9999) < 130;
  const door = doorstepOf(house);
  // Respect the entry gate: never order him home while the door would
  // refuse him (severe danger / stored-food hunger already pass it).
  if (!houseEntryGateOpen(c, w)) return null;
  // Genuine shelter need wins — but non-severe shivering alone does
  // not cut a fresh outing short (v162 in/out cycling): he gets a
  // proper spell outside first. Wet, exhausted, storm or below-
  // freezing cold still bring him straight home.
  const shiverOnly = body.shivering && !((body.wetness || 0) > 0.55)
    && !((body.fatigue || 0) > 72) && harsh.score < 0.8
    && (w?.environment?.temperature ?? 16) >= 0 && awayFor < 270;
  if ((bodyNeedsShelter && !shiverOnly) || harsh.score >= 0.8)
    return { kind: "house", ...door, state: "house", priority: 93,
      goal: "go home to shelter",
      thought: `Outside is harsh; home is ${interiorFeel(h).text} and mine. I know what a house is for.` };
  // A kept promise to come outside is respected for a while.
  if (now < (c.deliberation?.graceUntil ?? -9999)) return null;
  // He chose to step out: respect that choice for a while. Only real
  // need (above) or serious hunger with stores nearby overrides it.
  if (justLeft && !(finite(c.hunger, 60) < 38 && h.storage.food >= 1)) return null;
  if (finite(c.hunger, 60) < 45 && h.storage.food >= 1 && houseDistance(c, w) < 6.5)
    return { kind: "house", ...door, state: "house", priority: 89,
      goal: "eat from my store corner at home",
      thought: "I kept food by at home for exactly this. Past-me was wise." };
  // Roaming drive: on a fair winter daytime the home pull is weaker —
  // cold alone does not drag him back inside; real harshness still does.
  const fairDaytime = (w?.environment?.light ?? 0.8) > 0.45 && !harsh.rain && !harsh.storm;
  if (harsh.score >= (fairDaytime ? 0.78 : 0.55) && h.satiation < 0.55)
    return { kind: "house", ...door, state: "house", priority: 88,
      goal: "go home to shelter",
      thought: `The weather has turned. Home is ${interiorFeel(h).text} and mine.` };
  if (evening && awayFor > 100 && h.satiation < 0.5
      && (h.feelings.homesickness > 0.5 || finite(c.energy, 70) < 52))
    return { kind: "house", ...door, state: "house", priority: 87,
      goal: "head home for the evening",
      thought: "Evening is for home: warmth, my bed, and remembering the day." };
  // The whim: no need, no schedule — he simply feels like home for a
  // while (cosiness, solitude, his corner, a film). It only arises
  // after real time away and once satiation has faded, so it is a
  // choice, never a trap.
  const cosyMood = h.feelings.longing > 0.58 || h.feelings.homesickness > 0.66
    || ((c.feelings?.loneliness || 0) > 62 && h.values.cosiness > 0.6);
  if (cosyMood && awayFor > (fairDaytime ? 340 : 170) && h.satiation < 0.38)
    return { kind: "house", ...door, state: "house", priority: fairDaytime ? 60 : 68,
      goal: "go home for a while, just because I feel like it",
      thought: "No reason, really. I just feel like my warm corner for a while." };
  return null;
}

export function homeActionBias(c, kind) {
  const h = c.home;
  if (!isObj(h) || !isObj(h.feelings) || !isObj(h.values) || !isObj(h.storage)) return 0;
  const homesick = clamp(finite(h.feelings.homesickness, 0), 0, 1);
  const satiation = clamp(finite(h.satiation, 0), 0, 1);
  let bias = 0;
  if (kind === "house" || kind === "home") {
    bias += homesick * 8 + clamp(finite(h.values.attachment, 0), 0, 1) * 3
      + clamp(finite(h.values.cosiness, 0), 0, 1) * 2
      + (finite(h.storage.food, 0) >= 1 && finite(c.hunger, 60) < 58 ? 5 : 0)
      - satiation * 16;
  }
  if (kind === "explore" || kind === "migrate")
    bias -= homesick * 4 - satiation * 5;
  return finite(bias, 0);
}

/** One compact chat-context part: home as he understands it. */
export function homeContext(c, w) {
  const h = ensureHome(c, w);
  const inside = !!c.insideHouseId;
  return short(
    `Home knowledge (simulated, internal): my house ${h.name} means safety, warmth, cosiness and belonging to me. ` +
    `Inside is ${interiorFeel(h).text}, quiet and mine; outside can be cold, wet and dark. ` +
    `I am ${inside ? "home now, feeling relief and contentment" : `${h.distance} from home, homesickness ${Math.round(h.feelings.homesickness * 100)}%`}. ` +
    `Stored at home: ${Math.floor(h.storage.food)} food, ${Math.floor(h.storage.treasures)} treasures, ${Math.floor(h.storage.materials)} materials. ` +
    (h.materialsTrip ? `I am on a materials trip (${h.materialsTrip.phase}) for my home. ` : "") +
    (h.upgrade ? `I am improving home myself: ${h.upgrade.title} (${Math.round(h.upgrade.progress)}/${h.upgrade.target}). ` : "") +
    `Lesson: ${h.knowledge.lesson}`, 230);
}
