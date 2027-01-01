// Home knowledge (simulated, internal only): Tommy understands what a
// home means — safety, warmth, cosiness, belonging, rituals, storage and
// improving his own house — the way a person understands having a home.
// There is deliberately NO visual/interior/player-facing side to this:
// the house and world look exactly as before. It is noticeable only
// through Tommy's thoughts, choices, journal and chat replies.
// Everything runs locally; no extra cloud calls.
import { recordInnerEpisode } from "./consciousness.js?v=158";
import { phaseName } from "./embodiment.js?v=158";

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
  if (c.journal[c.journal.length - 1] !== clean) c.journal.push(clean);
  while (c.journal.length > 120) c.journal.shift();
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
    : "Home is where the outside cannot follow me: warm, dry, safe, and mine.";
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
  h.inside = !!c.insideHouseId;
  h.distance = Math.round(Math.min(99, houseDistance(c, w)) * 10) / 10;
  for (const key of Object.keys(h))
    if (!["v", "houseId", "name", "values", "interior", "storage", "feelings",
      "rituals", "upgrade", "upgradesDone", "knowledge", "timer", "satiation",
      "lastExitAt", "insideSince", "wasInside", "awaySince", "lastReturnAt",
      "lastPhase", "lastWeather", "lastThought", "inside", "distance", "lastStoredEatAt"].includes(key))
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
    "Outside is cold and wild, but in here it is warm and dry. This is what a house is for.");
  if (inside) options.push(pick([
    "Home. My own warm corner of the world. I can feel my body unclench in here.",
    "The quiet in here is different from the quiet outside. It belongs to me.",
    `I have ${Math.floor(h.storage.food)} lots of food stored and ${Math.floor(h.storage.treasures)} treasures kept safe. Future-me is looked after.`,
    "Being home makes my thoughts slower and kinder. I understand why creatures build houses."]));
  if (!inside && h.feelings.homesickness > 0.45) options.push(
    "I miss home a little. Not just the shelter — the feeling of it. I will head back soon.");
  if (!inside && harsh.score > 0.45) options.push(
    "The weather is turning. Home is warm and dry and waiting. Sensible creatures go home.");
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

/** Work on his current home upgrade (only at/near home, awake).
 * Upgrades genuinely require and spend stored materials; without them
 * progress pauses until he gathers more. Gains diminish near 100. */
export function workOnHome(c, w, dtRaw) {
  const h = ensureHome(c, w);
  const dt = clamp(finite(dtRaw, 0), 0, 30);
  if (!h.upgrade || c.state === "sleep" || !(dt > 0)) return false;
  const near = !!c.insideHouseId || houseDistance(c, w) < 2.4;
  if (!near) return false;
  const u = h.upgrade;
  if (h.storage.materials < 0.05) {
    c.goal = `🏠 gather materials so I can ${u.title}`;
    c.thoughtText = "I want to improve my home, but my store corner has no materials left. I need to gather some first.";
    h.lastThought = c.thoughtText;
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
  if (!c.insideHouseId || c.state === "sleep" || h.storage.food < 1
      || finite(c.hunger, 60) > 72 || now - finite(h.lastStoredEatAt, -9999) < 120) return false;
  h.lastStoredEatAt = now;
  h.storage.food = clamp(h.storage.food - 1, 0, 35);
  c.hunger = clamp(finite(c.hunger, 60) + 34, 0, 100);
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
  h.inside = inside;
  h.distance = Math.round(Math.min(99, houseDistance(c, w)) * 10) / 10;
  const body = c.embodiment?.body;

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
    dt * (inside && harsh.score > 0.3 ? 0.006 : 0.0009));
  if (inside && body) {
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
    eatStoredFood(c, w);
    workOnHome(c, w, dt);
  } else if (!inside) {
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
    if (near) workOnHome(c, w, dt * 0.7);
  }

  // --- coming home / leaving home ---
  if (inside && !h.wasInside) {
    const wasAway = h.awaySince >= 0 ? clamp(now - h.awaySince, 0, 86400) : 0;
    h.feelings.relief = clamp(0.45 + harsh.score * 0.5 + Math.min(0.25, wasAway / 2400), 0, 1);
    h.values.attachment = growTo1(h.values.attachment, 0.035);
    h.values.gratitude = growTo1(h.values.gratitude, 0.035);
    h.lastReturnAt = Math.round(now);
    h.awaySince = -1;
    const text = harsh.score > 0.35
      ? "Home again. Outside was cold and wild; inside is warm, dry and mine. The relief went right through my body."
      : "Home again. My own warm corner, my stored treasures, my quiet. I belong here.";
    h.lastThought = text;
    if (wasAway > 120 || harsh.score > 0.35) {
      journalPush(c, text);
      recordInnerEpisode(c, w, "home", text, 0.9, 0.8);
    }
    if (c.feelings) c.feelings.comfort = clamp((c.feelings.comfort || 0) + 12, 0, 100);
  }
  if (inside && h.insideSince < 0) h.insideSince = Math.round(now);
  if (!inside && h.wasInside) {
    h.awaySince = Math.round(now);
    h.lastExitAt = Math.round(now);
    h.insideSince = -1;
    h.lastThought = "I closed my door on the warmth and stepped out. Home will wait for me; that is part of its kindness.";
  }
  h.wasInside = inside;

  // --- weather life: anticipating and preparing ---
  const phase = phaseName(e.phase ?? 0.34);
  if (e.weather === "rain" && h.lastWeather !== "rain") {
    h.knowledge.weatherPreparedness = growTo1(h.knowledge.weatherPreparedness, 0.05);
    if (inside) noteRitual(c, w, "rainy-day",
      "Rain is pattering outside and I am warm inside, listening. A rainy day at home is its own kind of cosiness.");
    else h.lastThought = "Rain is coming down. I know exactly where warm and dry lives: home.";
  }
  h.lastWeather = e.weather || "";

  // --- home rituals by time of day ---
  if (phase !== h.lastPhase) {
    if ((phase === "dawn" || phase === "daytime") && h.lastPhase === "night" && (inside || near)) {
      noteRitual(c, w, "morning",
        `Morning at home. I stretched, checked my store corner (${Math.floor(h.storage.food)} food kept by), and felt ready to leave my warm house and see the day.`);
      h.storage.lastCheckedAt = Math.round(now);
    } else if (phase === "dusk" || phase === "evening") {
      if (inside || near) noteRitual(c, w, "evening",
        "Evening at home: tidying my corner, settling into the warmth, remembering the day. Home is how a day should end.");
      else h.lastThought = "Dusk is falling. Home is where the warmth and my bed are. Time to head back.";
    } else if (phase === "night" && inside) {
      noteRitual(c, w, "bedtime",
        "Bedtime at home. Soft place, quiet air, door closed on the dark. I am safe enough to dream.");
    }
    h.lastPhase = phase;
  }

  // --- values deepen slowly through lived home life, diminishing ---
  const grow = dt * 0.0007;
  h.values.safety = growTo1(h.values.safety, grow * (inside ? 2 : 0.4));
  h.values.warmth = growTo1(h.values.warmth, grow * (harsh.cold || harsh.rain ? 2.2 : 0.5));
  h.values.cosiness = growTo1(h.values.cosiness, grow * (inside ? 2.4 : 0.4));
  h.values.belonging = growTo1(h.values.belonging, grow);
  h.values.continuity = growTo1(h.values.continuity, grow * 0.8);
  h.values.attachment = growTo1(h.values.attachment, grow * 0.7);
  h.knowledge.lesson = h.values.cosiness > 0.75
    ? "Home is warmth, safety, belonging and continuity: the place that holds my life together."
    : "Home is where the outside cannot follow me: warm, dry, safe, and mine.";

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
  const now = finite(w?.simTime, 0);
  const lastExit = Math.max(finite(c.justLeftHomeAt, -9999), finite(c.home?.lastExitAt, -9999));
  const sinceOut = now - lastExit;
  if (sinceOut >= 0 && sinceOut < HOUSE_REENTRY_COOLDOWN) {
    if (finite(c.hunger, 60) < 38 && finite(c.home?.storage?.food, 0) >= 1) return true;
    const body = c.embodiment?.body || {};
    const severe = (body.wetness || 0) > 0.85 || (body.fatigue || 0) > 90
      || (c.feelings?.fear || 0) > 85
      || ((w?.environment?.weather === "storm") && finite(c.energy, 70) < 28)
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
  const door = { x: house.x + 1.05, y: house.y + 0.55 };
  // Respect the entry gate: never order him home while the door would
  // refuse him (severe danger / stored-food hunger already pass it).
  if (!houseEntryGateOpen(c, w)) return null;
  // Genuine shelter need always wins, even straight after leaving.
  if (bodyNeedsShelter || harsh.score >= 0.8)
    return { kind: "house", ...door, state: "house", priority: 93,
      goal: "go home where it is warm and dry",
      thought: "Outside is harsh; home is warm, dry and mine. I know what a house is for." };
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
      goal: "go home where it is warm and dry",
      thought: "The weather has turned. Home is warm, dry and mine." };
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
    `Inside is warm (${Math.round(h.interior.warmth)}/100), dry, quiet and mine; outside can be cold, wet and dark. ` +
    `I am ${inside ? "home now, feeling relief and contentment" : `${h.distance} from home, homesickness ${Math.round(h.feelings.homesickness * 100)}%`}. ` +
    `Stored at home: ${Math.floor(h.storage.food)} food, ${Math.floor(h.storage.treasures)} treasures. ` +
    (h.upgrade ? `I am improving home myself: ${h.upgrade.title} (${Math.round(h.upgrade.progress)}/${h.upgrade.target}). ` : "") +
    `Lesson: ${h.knowledge.lesson}`, 230);
}
