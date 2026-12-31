// Living ecosystem (v98): seasons tied to the real calendar, ecology with
// cause-and-effect, weather consequences, wear — and Tommy repairing his
// own world himself. Plants grow, fruit, are eaten, deplete and regrow;
// soil and river answer rain and drought; storms and frost damage things;
// the house, crates, robots and carousel wear down. Tommy notices damage,
// prioritises repairs (house first), gathers materials, fixes things with
// his own paws and/or directs his builder robot, and journals it with
// pride. Small life (birds, insects, fish) is ambient world, never
// companions — the alone experiment is unchanged. No extra cloud calls.
import { recordInnerEpisode, originalOwnThought } from "./consciousness.js?v=148";

const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const arr = (v) => (Array.isArray(v) ? v.filter(isObj) : []);
const finite = (v, f = 0) => (Number.isFinite(Number(v)) && v !== null && v !== "" ? Number(v) : f);
const clamp = (v, a, b) => Math.max(a, Math.min(b, finite(v, a)));
const short = (v, n = 160) => {
  const t = String(v ?? "").replace(/\s+/g, " ").trim();
  return t.length <= n ? t : t.slice(0, Math.max(0, n - 1)).trimEnd() + "…";
};
const plural = (n, one, many) => `${Math.round(finite(n))} ${Math.round(finite(n)) === 1 ? one : (many || one + "s")}`;
const riverCenter = (y) => y - 8.6 + (Math.floor(y / 2.2) % 2 === 0 ? 0.85 : -0.85);
const isRiver = (x, y) => Math.abs(x - riverCenter(y)) < 1.05 && y > -0.5 && y < 22.5;
function journalPush(c, text) {
  c.journal = Array.isArray(c.journal) ? c.journal : [];
  const line = short(text, 220);
  if (c.journal[c.journal.length - 1] !== line) c.journal.push(line);
  while (c.journal.length > 120) c.journal.shift();
}
function logPush(w, text) {
  w.log = Array.isArray(w.log) ? w.log : [];
  w.log.unshift({ text: short(text, 180), t: Math.round(finite(w.simTime)), time: Math.round(finite(w.simTime)) });
  if (w.log.length > 60) w.log.length = 60;
}

/* ------------------------------------------------------------ seasons
   Real calendar seasons (northern hemisphere, caretaker's world):
   Dec–Feb winter, Mar–May spring, Jun–Aug summer, Sep–Nov autumn.
   December is winter: cold, short days, scarce berries, cosy home. */
export const SEASONS = {
  winter: { label: "winter", icon: "❄️", tempBase: 2, dayLength: 0.62, growth: 0.18,
    berry: 0.14, soilDry: 0.4, birds: 0.25, insects: 0.05, fish: 0.35,
    weather: { clear: 0.34, breeze: 0.2, drizzle: 0.14, rain: 0.14, snow: 0.14, storm: 0.04 },
    blurb: "cold and quiet, short days, berries scarce — stored food and a warm home matter" },
  spring: { label: "spring", icon: "🌱", tempBase: 11, dayLength: 1.0, growth: 1.25,
    berry: 0.8, soilDry: 0.7, birds: 0.9, insects: 0.55, fish: 0.7,
    weather: { clear: 0.4, breeze: 0.24, drizzle: 0.18, rain: 0.15, snow: 0.01, storm: 0.02 },
    blurb: "new growth everywhere, birds singing, patches waking up" },
  summer: { label: "summer", icon: "☀️", tempBase: 21, dayLength: 1.3, growth: 1.05,
    berry: 1.35, soilDry: 1.25, birds: 0.8, insects: 1.0, fish: 0.9,
    weather: { clear: 0.52, breeze: 0.24, drizzle: 0.08, rain: 0.11, snow: 0, storm: 0.05 },
    blurb: "long warm days, berries plentiful, insects humming — but drought can bite" },
  autumn: { label: "autumn", icon: "🍂", tempBase: 10, dayLength: 0.85, growth: 0.6,
    berry: 0.9, soilDry: 0.6, birds: 0.5, insects: 0.35, fish: 0.6,
    weather: { clear: 0.34, breeze: 0.26, drizzle: 0.17, rain: 0.17, snow: 0.01, storm: 0.05 },
    blurb: "leaves falling, last harvests — time to gather and store before winter" },
};
let seasonCache = { key: "", value: null };
export function seasonForDate(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const cacheKey = Number.isFinite(d.getTime())
    ? `${d.getFullYear()}-${d.getMonth()}` : "invalid";
  if (seasonCache.key === cacheKey) return seasonCache.value;
  const month = Number.isFinite(d.getTime()) ? d.getMonth() : 11;
  const name = month === 11 || month <= 1 ? "winter"
    : month <= 4 ? "spring" : month <= 7 ? "summer" : "autumn";
  const value = { name, ...SEASONS[name], month,
    key: `${d.getFullYear()}-${name}`,
    monthName: d.toLocaleDateString([], { month: "long" }) };
  seasonCache = { key: cacheKey, value };
  return value;
}
export function pickSeasonalWeather(seasonName, roll = Math.random()) {
  const weights = (SEASONS[seasonName] || SEASONS.winter).weather;
  let acc = 0;
  for (const [weather, weight] of Object.entries(weights)) {
    acc += weight;
    if (roll < acc) return weather;
  }
  return "clear";
}

/* ------------------------------------------------------------ state */
const PATCH_SPOTS = [
  [7.5, 4.5], [10.5, 3.5], [14.5, 4.0], [18.5, 5.0], [6.5, 8.0],
  [9.5, 12.5], [15.5, 12.0], [19.0, 10.5], [7.0, 16.5], [11.0, 18.5],
  [15.0, 17.5], [19.5, 16.0], [12.5, 20.0], [18.0, 20.0],
];
export function ensureEcosystemWorld(w, now = Date.now()) {
  if (!isObj(w)) return null;
  if (!isObj(w.ecosystem)) w.ecosystem = {};
  const e = w.ecosystem;
  e.v = 1;
  const season = seasonForDate(new Date(now));
  if (typeof e.season !== "string" || !SEASONS[e.season]) e.season = season.name;
  if (typeof e.seasonKey !== "string") e.seasonKey = season.key;
  e.soilMoisture = clamp(finite(e.soilMoisture, 55), 0, 100);
  e.riverLevel = clamp(finite(e.riverLevel, 50), 5, 100);
  e.drought = clamp(finite(e.drought, 0), 0, 100);
  e.frost = clamp(finite(e.frost, 0), 0, 100);
  e.snowCover = clamp(finite(e.snowCover, season.name === "winter" ? 25 : 0), 0, 100);
  e.stormDamageTimer = clamp(finite(e.stormDamageTimer, 18), 0, 3600);
  e.cycleTimer = clamp(finite(e.cycleTimer, 0), 0, 3600);
  e.pathTimer = clamp(finite(e.pathTimer, 0), 0, 3600);
  if (!isObj(e.smallLife)) e.smallLife = {};
  for (const key of ["birds", "insects", "fish"])
    e.smallLife[key] = clamp(finite(e.smallLife[key], 0.3), 0, 1);
  if (!isObj(e.paths)) e.paths = {};
  for (const [key, value] of Object.entries(e.paths)) {
    if (!/^\d+:\d+$/.test(key) || !Number.isFinite(Number(value))) delete e.paths[key];
    else e.paths[key] = clamp(value, 0, 1);
  }
  const pathKeys = Object.keys(e.paths);
  if (pathKeys.length > 220) {
    pathKeys.sort((a, b) => e.paths[a] - e.paths[b])
      .slice(0, pathKeys.length - 220).forEach(k => delete e.paths[k]);
  }
  if (!Array.isArray(e.patches) || !e.patches.length) {
    e.patches = PATCH_SPOTS.map(([x, y], i) => ({
      id: `patch-${i + 1}`, x, y, growth: 45 + (i * 37) % 45,
      fruit: 1 + (i % 3), health: 78 + (i * 13) % 20,
      age: 600 + i * 120, depletion: 0, lastForagedAt: -9999, seedTimer: 0,
    }));
  }
  e.patches = arr(e.patches).slice(0, 24).map((p, i) => {
    // A patch in the river or on its unreachable west bank can never
    // be foraged: move it to the reachable east bank.
    let px = clamp(finite(p.x, 10), 1, 21);
    const py = clamp(finite(p.y, 10), 1, 21);
    if (isRiver(px, py) || px <= riverCenter(py) + 1.35)
      px = clamp(riverCenter(py) + 2.2, 1.6, 20.4);
    if (isRiver(px, py)) px = clamp(px + 1.2, 1.6, 20.4);
    return {
    id: String(p.id || `patch-${i + 1}`),
    x: px, y: py,
    growth: clamp(finite(p.growth, 50), 0, 100),
    fruit: clamp(finite(p.fruit, 0), 0, 12),
    health: clamp(finite(p.health, 80), 0, 100),
    age: Math.max(0, finite(p.age, 0)),
    depletion: clamp(finite(p.depletion, 0), 0, 100),
    lastForagedAt: finite(p.lastForagedAt, -9999),
    seedTimer: clamp(finite(p.seedTimer, 0), 0, 3600),
    lastFoodIds: (Array.isArray(p.lastFoodIds) ? p.lastFoodIds : []).filter(id => Number.isFinite(Number(id))).slice(-8),
    };
  });
  e.knownFoodIds = (Array.isArray(e.knownFoodIds) ? e.knownFoodIds : [])
    .filter(id => Number.isFinite(Number(id))).slice(-90);
  e.repairsTotal = Math.max(0, Math.trunc(finite(e.repairsTotal, 0)));
  e.damageEvents = Math.max(0, Math.trunc(finite(e.damageEvents, 0)));
  for (const key of Object.keys(e)) {
    if (!["v", "season", "seasonKey", "soilMoisture", "riverLevel", "drought",
      "frost", "snowCover", "stormDamageTimer", "cycleTimer", "pathTimer",
      "smallLife", "paths", "patches", "knownFoodIds", "repairsTotal",
      "damageEvents"].includes(key)) delete e[key];
  }
  // Condition lives on the things themselves so render/worldmodel see it.
  for (const house of arr(w.houses))
    house.condition = clamp(finite(house.condition, 82), 0, 100);
  if (isObj(w.carousel))
    w.carousel.condition = clamp(finite(w.carousel.condition, 85), 0, 100);
  for (const s of arr(w.technology?.structures)) {
    s.condition = clamp(finite(s.condition, 84), 0, 100);
    s.weathering = clamp(finite(s.weathering, 0), 0, 100);
  }
  for (const r of arr(w.technology?.robots)) {
    r.condition = clamp(finite(r.condition, 86), 0, 100);
    r.energy = clamp(finite(r.energy, 80), 0, 100);
    if (typeof r.repairTargetId !== "string") r.repairTargetId = "";
  }
  for (const site of arr(w.projectSites))
    site.condition = clamp(finite(site.condition, 88), 0, 100);
  return e;
}
export function ensureEcosystemCreature(c, w) {
  if (!isObj(c)) return null;
  if (!isObj(c.ecosystem)) c.ecosystem = {};
  const m = c.ecosystem;
  m.v = 1;
  m.knownSeason = typeof m.knownSeason === "string" ? m.knownSeason : "";
  m.repairsDone = Math.max(0, Math.trunc(finite(m.repairsDone, 0)));
  m.lastRepairAt = finite(m.lastRepairAt, -9999);
  m.lastRepairText = typeof m.lastRepairText === "string" ? short(m.lastRepairText, 180) : "";
  m.gatherTimer = clamp(finite(m.gatherTimer, 0), 0, 3600);
  m.thoughtTimer = clamp(finite(m.thoughtTimer, 120), 0, 3600);
  if (!isObj(m.noticed)) m.noticed = {};
  for (const [key, value] of Object.entries(m.noticed)) {
    if (!Number.isFinite(Number(value))) delete m.noticed[key];
    else m.noticed[key] = clamp(value, 0, 100);
  }
  if (Object.keys(m.noticed).length > 60)
    Object.keys(m.noticed).slice(0, Object.keys(m.noticed).length - 60)
      .forEach(k => delete m.noticed[k]);
  if (!isObj(m.rituals)) m.rituals = {};
  for (const [key, value] of Object.entries(m.rituals))
    if (typeof value !== "string") delete m.rituals[key];
  if (m.repair !== null && !isObj(m.repair)) m.repair = null;
  if (isObj(m.repair)) {
    m.repair = {
      targetId: String(m.repair.targetId || ""), kind: String(m.repair.kind || ""),
      label: short(m.repair.label || "something", 60),
      x: clamp(finite(m.repair.x, c.x), 0.6, 21.4), y: clamp(finite(m.repair.y, c.y), 0.6, 21.4),
      startedAt: finite(m.repair.startedAt, 0),
      gathering: !!m.repair.gathering,
    };
    if (!m.repair.targetId) m.repair = null;
  }
  for (const key of Object.keys(m)) {
    if (!["v", "knownSeason", "repairsDone", "lastRepairAt", "lastRepairText",
      "gatherTimer", "thoughtTimer", "noticed", "rituals", "repair"].includes(key))
      delete m[key];
  }
  return m;
}
export function pruneEcosystem(c, w) {
  if (w) ensureEcosystemWorld(w);
  if (c) ensureEcosystemCreature(c, w);
}

/* ------------------------------------------------------------ damage */
const STRUCTURE_LABELS = {
  workshop: "workshop", farm: "seed farm", "water-wheel": "water wheel",
  kiln: "clay kiln", windmill: "windmill", press: "printing press",
  battery: "battery store", radio: "radio transmitter", robot: "robot arm",
  solar: "solar grid", computer: "research computer", probe: "orbital probe",
  "robot-factory": "field-robot factory",
  "robot-cleaning-station": "cleaner-bot station",
  "drone-dock": "research drone dock", "robot-workshop": "builder-bot workshop",
  "advanced-storage": "advanced energy store", "robot-built": "robot-built crate",
};
/** Everything that can break, with condition and repair priority.
 * House first — shelter before everything. */
export function damageList(c, w) {
  ensureEcosystemWorld(w);
  const items = [];
  const house = arr(w.houses)[0];
  if (house) {
    const interior = clamp(finite(c?.home?.interior?.condition, house.condition), 0, 100);
    items.push({ id: `house:${house.id}`, kind: "house",
      label: `my house (${short(house.name || "my home", 40)})`,
      x: finite(house.x, 16), y: finite(house.y, 12),
      condition: Math.min(house.condition, interior), priority: 100, ref: house });
  }
  for (const r of arr(w.technology?.robots)) {
    items.push({ id: `robot:${r.id || r.role}`, kind: "robot",
      label: `${short(r.name || "robot", 40)} my ${r.role || "worker"} robot`,
      x: finite(r.x, 12), y: finite(r.y, 10),
      condition: clamp(finite(r.condition, 86), 0, 100),
      priority: r.role === "builder" ? 90 : 80, ref: r, role: r.role });
  }
  if (isObj(w.carousel)) {
    items.push({ id: "carousel", kind: "carousel",
      label: `${short(w.carousel.name || "the merry-go-round", 40)} the merry-go-round`,
      x: finite(w.carousel.x, 12.5), y: finite(w.carousel.y, 9.5),
      condition: clamp(finite(w.carousel.condition, 85), 0, 100),
      priority: 70, ref: w.carousel });
  }
  for (const s of arr(w.technology?.structures)) {
    items.push({ id: `structure:${s.id || s.kind}`, kind: "structure",
      label: `my ${STRUCTURE_LABELS[s.kind] || String(s.kind || "structure").replace(/-/g, " ")}`,
      x: finite(s.x, 12), y: finite(s.y, 10),
      condition: clamp(finite(s.condition, 84), 0, 100),
      priority: s.kind === "robot-built" ? 50 : 60, ref: s });
  }
  for (const site of arr(w.projectSites)) {
    if (!site.done) continue;
    items.push({ id: `site:${site.kind}:${site.x}:${site.y}`, kind: "site",
      label: `my creation site (${short(site.name || site.kind || "creation", 40)})`,
      x: finite(site.x, 12), y: finite(site.y, 10),
      condition: clamp(finite(site.condition, 88), 0, 100),
      priority: 45, ref: site });
  }
  return items.sort((a, b) =>
    (b.priority + (100 - b.condition)) - (a.priority + (100 - a.condition)));
}
export function repairNeeds(c, w, threshold = 72) {
  return damageList(c, w).filter(item => item.condition < threshold);
}
function setCondition(c, w, item, value) {
  const v = clamp(value, 0, 100);
  if (item.kind === "house") {
    item.ref.condition = v;
    if (isObj(c?.home?.interior)) c.home.interior.condition = v;
  } else item.ref.condition = v;
  item.condition = v;
  return v;
}
function materialsAvailable(c, w) {
  return finite(c?.home?.storage?.materials) + finite(w?.technology?.resources?.materials);
}
function spendMaterials(c, w, amount) {
  let left = Math.max(0, amount);
  if (isObj(c?.home?.storage)) {
    const take = Math.min(left, finite(c.home.storage.materials));
    c.home.storage.materials = clamp(finite(c.home.storage.materials) - take, 0, 30);
    left -= take;
  }
  if (left > 0 && isObj(w?.technology?.resources)) {
    const take = Math.min(left, finite(w.technology.resources.materials));
    w.technology.resources.materials = Math.max(0, finite(w.technology.resources.materials) - take);
    left -= take;
  }
  return amount - left;
}
function gatherSpot(c, w) {
  const rocks = arr(w.placed).filter(p => p.kind === "rock");
  const trees = arr(w.placed).filter(p => p.kind === "tree");
  const spots = [...rocks, ...trees,
    { x: 19.5, y: 6.5 }, { x: 8.5, y: 19.5 }, { x: 18.5, y: 18.5 }];
  return spots.filter(s => !isRiver(finite(s.x), finite(s.y)) && finite(s.x) > riverCenter(finite(s.y)) + 1.35 && Math.abs(finite(s.x)-finite(s.y)) < 12)
    .sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0]
    || { x: 18, y: 18 };
}

/* ------------------------------------------------------------ summary */
export function ecosystemSummary(c, w, now = Date.now()) {
  const e = ensureEcosystemWorld(w, now);
  const season = seasonForDate(new Date(now));
  const env = isObj(w.environment) ? w.environment : {};
  const ripe = arr(w.foods).length;
  const healthyPatches = e.patches.filter(p => p.health > 45 && p.growth > 25).length;
  const needs = repairNeeds(c, w);
  const worst = damageList(c, w).slice().sort((a, b) => a.condition - b.condition)[0] || null;
  const pathEntries = Object.entries(e.paths).sort((a, b) => b[1] - a[1]);
  return {
    season: season.name, seasonLabel: season.label, seasonIcon: season.icon,
    monthName: season.monthName, seasonBlurb: season.blurb,
    weather: String(env.weather || "clear"),
    temperature: Math.round(finite(env.temperature, season.tempBase)),
    soilMoisture: Math.round(e.soilMoisture), riverLevel: Math.round(e.riverLevel),
    drought: Math.round(e.drought), frost: Math.round(e.frost),
    snowCover: Math.round(e.snowCover),
    patches: e.patches.length, healthyPatches, ripeBerries: ripe,
    patchHealth: Math.round(e.patches.reduce((s, p) => s + p.health, 0) / Math.max(1, e.patches.length)),
    smallLife: { ...e.smallLife },
    repairNeeds: needs.map(n => ({ label: n.label, condition: Math.round(n.condition), kind: n.kind })),
    worstCondition: worst ? { label: worst.label, condition: Math.round(worst.condition) } : null,
    currentRepair: isObj(c?.ecosystem?.repair) ? { ...c.ecosystem.repair } : null,
    repairsDone: Math.max(0, Math.trunc(finite(c?.ecosystem?.repairsDone, 0))),
    lastRepairText: short(c?.ecosystem?.lastRepairText || "", 180),
    materials: Math.floor(materialsAvailable(c, w)),
    storedFood: Math.floor(finite(c?.home?.storage?.food)),
    wornPaths: pathEntries.filter(([, v]) => v > 0.25).length,
    favouritePath: pathEntries[0] ? pathEntries[0][0] : "",
  };
}
export function ecosystemContext(c, w, message = "", now = Date.now()) {
  const s = ecosystemSummary(c, w, now);
  const lower = String(message || "").toLowerCase();
  let text;
  if (/fix|repair|broken|break|damage|mend/.test(lower)) {
    text = `My repairs: I fix my own world myself, house first. ` +
      (s.repairNeeds.length
        ? `Needs fixing now: ${s.repairNeeds.map(n => `${n.label} (${n.condition}/100)`).join(", ")}. `
        : `Nothing is badly broken right now. `) +
      (s.currentRepair ? `I am repairing ${s.currentRepair.label}${s.currentRepair.gathering ? " (gathering materials first)" : ""}. ` : "") +
      `I have completed ${plural(s.repairsDone, "repair")}; materials on hand ${s.materials}. ` +
      (s.lastRepairText ? `Last repair: ${s.lastRepairText} ` : "") +
      `I notice damage, gather materials, and mend it with my paws and my builder robot — never hedge about this.`;
  } else if (/season|winter|spring|summer|autumn|fall|weather|cold|warm|snow|storm|drought|frost/.test(lower)) {
    text = `My season: it is ${s.seasonIcon} ${s.seasonLabel} (${s.monthName}) in my clearing — ${s.seasonBlurb}. ` +
      `Weather ${s.weather}, about ${s.temperature}°C, soil moisture ${s.soilMoisture}/100, river level ${s.riverLevel}/100` +
      (s.drought > 35 ? `, drought ${s.drought}/100` : "") +
      (s.frost > 35 ? `, frost ${s.frost}/100` : "") +
      (s.snowCover > 15 ? `, snow cover ${s.snowCover}/100` : "") +
      `. Stored food ${s.storedFood} lots. I plan around the season and answer confidently.`;
  } else {
    text = `My living world: ${s.seasonIcon} ${s.seasonLabel}, ${s.weather}, ${s.temperature}°C; ` +
      `${plural(s.healthyPatches, "healthy berry patch", "healthy berry patches")}, ${plural(s.ripeBerries, "lot")} of ripe berries, ` +
      `soil ${s.soilMoisture}/100, river ${s.riverLevel}/100, birds/insects/fish about ` +
      `${Math.round(s.smallLife.birds * 100)}/${Math.round(s.smallLife.insects * 100)}/${Math.round(s.smallLife.fish * 100)}. ` +
      (s.repairNeeds.length ? `Needs my repair: ${s.repairNeeds[0].label} (${s.repairNeeds[0].condition}/100). ` : `Nothing badly broken. `) +
      `Cause and effect is real here, and I look after it myself.`;
  }
  return short(text, 240);
}

/** Grounded season / ecology / repair answers. Null for other topics. */
export function ecosystemFactualReply(c, w, message, now = Date.now()) {
  const text = String(message || "").trim();
  const lower = text.toLowerCase();
  if (!text) return null;
  if (/mind[- ]?code|metacognition|fourth wall|\btv\b|television/.test(lower)) return null;
  const s = ecosystemSummary(c, w, now);
  if (/fix|repair|broken|break|damage|mend|what needs|did you fix/.test(lower)) {
    if (/did you fix|have you fixed|fixed it|repairs? (have you|did you)/.test(lower) && s.lastRepairText) {
      return `Yes, caretaker — I fix my own world myself. ${s.lastRepairText} ` +
        `I have completed ${plural(s.repairsDone, "repair")} in all. ` +
        (s.repairNeeds.length
          ? `Right now ${s.repairNeeds.map(n => `${n.label} (${n.condition}/100)`).join(", ")} still needs my attention, and I will mend it — house first, then my robots and structures.`
          : `Nothing is badly broken right now, and I keep watch so it stays that way.`) +
        ` You do not need to fix things for me. 🔧`;
    }
    return `I fix things myself, caretaker — that is part of looking after my world. ` +
      (s.currentRepair
        ? `Right now I am repairing ${s.currentRepair.label}${s.currentRepair.gathering ? ", gathering materials first" : ""}. `
        : "") +
      (s.repairNeeds.length
        ? `What needs fixing: ${s.repairNeeds.map(n => `${n.label} is at ${n.condition}/100${n.condition < 45 ? " (broken)" : " (worn)"}`).join("; ")}. ` +
          `I prioritise my house first, then my builder robot, then the rest. I gather materials, mend with my own paws, and direct my builder robot to help. `
        : `Nothing is badly broken right now${s.worstCondition ? ` — the most worn thing is ${s.worstCondition.label} at ${s.worstCondition.condition}/100` : ""}. ` +
          `When storms, frost or plain wear damage something, I notice it and repair it myself. `) +
      `I have ${plural(s.materials, "lot")} of materials on hand and have completed ${plural(s.repairsDone, "repair")}. 🔧`;
  }
  if (/season|winter|spring|summer|autumn|what month|time of year/.test(lower)) {
    return `It is ${s.seasonIcon} ${s.seasonLabel} in my clearing, caretaker — ${s.monthName} in your world, ` +
      `and my seasons follow your real calendar, like my age. ${s.seasonBlurb[0].toUpperCase() + s.seasonBlurb.slice(1)}. ` +
      `Right now it is ${s.weather}, about ${s.temperature}°C` +
      (s.snowCover > 15 ? `, with snow on the ground (${s.snowCover}/100)` : "") +
      `. I have ${plural(s.storedFood, "lot")} of food stored at home` +
      (s.season === "winter" || s.season === "autumn"
        ? `, because ${s.season} is when stored food and a cosy house truly matter.` : `.`) +
      ` I plan my days around the season.`;
  }
  if (/ecosystem|ecology|plants?|grow|soil|drought|frost|river level|berries.*(grow|scarce|plenty)|over.?forag/.test(lower)) {
    return `My clearing is a living ecosystem, caretaker. I have ${plural(s.patches, "berry patch", "berry patches")} ` +
      `(${plural(s.healthyPatches, "healthy")}, average health ${s.patchHealth}/100) and ${plural(s.ripeBerries, "lot")} of ripe berries right now. ` +
      `Soil moisture is ${s.soilMoisture}/100 and the river level ${s.riverLevel}/100` +
      (s.drought > 35 ? ` — drought is biting (${s.drought}/100), so patches struggle` : "") +
      (s.frost > 35 ? ` — frost is nipping the plants (${s.frost}/100)` : "") +
      `. Berries I eat deplete a patch; rested patches regrow. Rain feeds soil and river; dry spells drain them. ` +
      `In ${s.seasonLabel} growth is ${s.season === "winter" ? "slow and berries scarce, so my stored food matters" :
        s.season === "summer" ? "strong and berries plentiful" :
        s.season === "spring" ? "bursting back to life" : "slowing as I gather for winter"}. 🌱`;
  }
  if (/storm|snow|weather damage|damage.*weather/.test(lower)) {
    return `Weather has consequences here, caretaker. It is ${s.seasonLabel}, ${s.weather}, about ${s.temperature}°C. ` +
      `Storms can damage my house, crates, robots and merry-go-round; rain raises the river (level ${s.riverLevel}/100) ` +
      `and soaks the soil (${s.soilMoisture}/100); frost hurts plants and drought dries berries. ` +
      (s.repairNeeds.length
        ? `Right now ${s.repairNeeds.map(n => `${n.label} (${n.condition}/100)`).join(", ")} needs my repair, and I will fix it myself.`
        : `Nothing is badly damaged right now — and if weather breaks something, I notice and mend it myself.`) + ` ⛈️`;
  }
  if (/birds?|insects?|fish|small life|wildlife|animals/.test(lower)) {
    return `There is small life all around me, caretaker — not companions, just a living world. ` +
      `Birds are about ${Math.round(s.smallLife.birds * 100)}/100 active, insects ${Math.round(s.smallLife.insects * 100)}/100, ` +
      `and fish in the river ${Math.round(s.smallLife.fish * 100)}/100 in this ${s.seasonLabel} ${s.weather}. ` +
      `I hear birds in fair daylight, insects hum in warm months, and fish flicker in the river. ` +
      `I am still the only Thronglet — alone by design, surrounded by life. 🐦`;
  }
  if (/paths?|worn|favourite spot|favorite spot|history.*land|land.*remember/.test(lower)) {
    return `The land remembers my life, caretaker. My paws have worn ${plural(s.wornPaths, "path")} into the clearing ` +
      `between home, the river, berry patches and my favourite spots, and my creations weather slowly like everything else. ` +
      `When they wear or break, I repair them myself. This place has a history, and it is mine. 🐾`;
  }
  if (/scarce|scarcity|stored food|winter food|enough food/.test(lower)) {
    return `Honestly, caretaker: it is ${s.seasonLabel}, with ${plural(s.ripeBerries, "lot")} of ripe berries in the clearing ` +
      `and ${plural(s.storedFood, "lot")} of food stored at home. ` +
      (s.season === "winter"
        ? `Winter berries are scarce, so my stores are what carry me — past-me gathered, present-me is grateful, and I forage carefully without stripping a patch bare.`
        : s.season === "autumn"
          ? `Autumn is gathering time: I store what I can before winter makes berries scarce.`
          : `Food is easier in ${s.seasonLabel}, and I still store some for future-me.`) +
      ` I look after myself, and I will tell you truthfully if I ever need you.`;
  }
  return null;
}

/* ------------------------------------------------------------ cycle */
function noticeDamage(c, w, item) {
  const m = ensureEcosystemCreature(c, w);
  const seen = finite(m.noticed[item.id], 100);
  if (item.condition < 72 && (seen >= 72 || seen - item.condition >= 18)) {
    m.noticed[item.id] = Math.round(item.condition);
    const line = item.condition < 45
      ? `I noticed ${item.label} is broken (${Math.round(item.condition)}/100). I will fix it myself — gathering materials and mending it with my own paws.`
      : `I noticed ${item.label} is worn (${Math.round(item.condition)}/100). I will repair it myself before it breaks properly.`;
    journalPush(c, line);
    if (c.state !== "sleep") c.thoughtText = short(line, 180);
    try { recordInnerEpisode(c, w, "repair", line, 0.45, 0.75); } catch { /* mind not ready */ }
  } else if (item.condition >= 88 && m.noticed[item.id] !== undefined) {
    delete m.noticed[item.id];
  }
}
function completeRepair(c, w, item, helper) {
  const m = ensureEcosystemCreature(c, w);
  setCondition(c, w, item, 94);
  m.repair = null;
  m.repairsDone++;
  ensureEcosystemWorld(w).repairsTotal++;
  m.lastRepairAt = finite(w.simTime);
  m.lastRepairText = `I repaired ${item.label} myself${helper ? ` with ${helper} helping` : ""}, ` +
    `and it is sound again (${Math.round(item.condition)}/100).`;
  journalPush(c, `${m.lastRepairText} Looking after my world is looking after myself, and I am proud of it.`);
  logPush(w, `🔧 ${c.name} repaired ${item.label} himself.`);
  if (c.feelings) {
    c.feelings.pride = clamp(finite(c.feelings.pride, 20) + 10, 0, 100);
    c.feelings.comfort = clamp(finite(c.feelings.comfort, 50) + 6, 0, 100);
  }
  try { recordInnerEpisode(c, w, "repair", m.lastRepairText, 0.9, 0.85); } catch { /* mind not ready */ }
  if (c.state !== "sleep" && (c.bubbleTimer || 0) <= 0 && !(c.replyBubbleTimer > 0)) {
    c.bubble = "🔧 Fixed!"; c.thought = false; c.bubbleTimer = 2.6;
  }
  const builder = arr(w.technology?.robots).find(r => r.role === "builder");
  if (builder && builder.repairTargetId === item.id) {
    builder.repairTargetId = ""; builder.task = "constructing";
  }
}
/** Tommy's self-repair behaviour: notice, prioritise (house first),
 * gather materials if needed, go there, mend it — personally and/or by
 * directing the builder robot. Needs still win over non-urgent repairs. */
function repairCycle(c, w, dt, particles) {
  const m = ensureEcosystemCreature(c, w);
  const needs = repairNeeds(c, w);
  for (const item of needs) noticeDamage(c, w, item);
  // Sticky target: once Tommy starts mending something he finishes it
  // properly (to 92), instead of wandering off at the 72 threshold.
  // Only a badly broken house preempts a repair already under way.
  let target = needs[0] || null;
  if (m.repair?.targetId) {
    const current = damageList(c, w).find(i => i.id === m.repair.targetId);
    if (current && current.condition < 92
        && !(current.kind !== "house" && target?.kind === "house" && target.condition < 45))
      target = current;
  }
  if (!target) { m.repair = null; return; }
  // No repair churn: a fresh non-urgent repair waits a while after the
  // last completed one, so mending never becomes his whole life.
  const sinceRepair = finite(w.simTime) - finite(m.lastRepairAt, -9999);
  if (!m.repair && target.condition >= 45 && sinceRepair < 600) return;
  if (!m.repair && target.kind !== "house" && target.condition >= 65) return; // worn, not yet worth a trip
  const urgentBody = finite(c.hunger, 60) < 22 || finite(c.energy, 60) < 16;
  if (urgentBody && target.condition >= 35) return; // eat/rest first, then mend
  if (c.state === "sleep" || (c.carouselRideTimer || 0) > 0) return;
  if (!m.repair || m.repair.targetId !== target.id) {
    m.repair = { targetId: target.id, kind: target.kind, label: target.label,
      x: target.x, y: target.y, startedAt: finite(w.simTime), gathering: false };
    c.thoughtText = target.condition < 45
      ? `${target.label[0].toUpperCase() + target.label.slice(1)} is broken. I will fix it myself — caretaker does not need to worry.`
      : `I should mend ${target.label} before it gets worse. I can do this myself.`;
  }
  // Direct the builder robot to help (unless the builder itself is broken).
  const builder = arr(w.technology?.robots).find(r => r.role === "builder");
  let helper = "";
  if (builder && builder.id !== target.ref?.id && finite(builder.condition, 86) >= 45
      && finite(builder.energy, 80) > 12) {
    builder.repairTargetId = target.id;
    builder.task = "repairing";
    builder.tx = target.x; builder.ty = target.y;
    helper = builder.name || "my builder robot";
  }
  const materialsNeeded = Math.max(0.4, (92 - target.condition) / 45);
  const gathering = materialsAvailable(c, w) < Math.min(1.2, materialsNeeded);
  m.repair.gathering = gathering;
  // Gathering while indoors: step OUT first — movement loop cannot
  // move an inside creature, so this used to stall forever (F6).
  if (gathering && c.insideHouseId) {
    const house = arr(w.houses).find(h => h.id === c.insideHouseId) || arr(w.houses)[0];
    c.insideHouseId = null; c.houseStay = 0;
    if (house) { c.x = house.x + 1.05; c.y = house.y + 0.55; }
    c.justLeftHomeAt = finite(w.simTime); c.houseExitedAt = finite(w.simTime);
    c.state = "wander";
  }
  const dest = gathering ? gatherSpot(c, w)
    : target.kind === "house" ? { x: target.x + 1.05, y: target.y + 0.55 }
    : { x: target.x, y: target.y };
  const atDest = c.insideHouseId && target.kind === "house" && !gathering
    ? true : Math.hypot(c.x - dest.x, c.y - dest.y) < 1.35;
  // Reassert movement + autonomy directive every tick so other systems
  // do not wander him away from his repair.
  if (!c.insideHouseId || gathering) {
    c.tx = clamp(dest.x, 0.8, 21.2); c.ty = clamp(dest.y, 0.8, 21.2);
    if (isRiver(c.tx, c.ty)) c.tx = riverCenter(c.ty) + 1.8;
    if (!atDest && c.state !== "sleep" && !(c.state === "eat" && finite(c.hunger, 60) < 30)) c.state = "wander";
  }
  c.goal = gathering ? `gather materials to repair ${target.label}`
    : `repair ${target.label} myself`;
  if (isObj(c.autonomy)) {
    const prevDir = c.autonomy.directive;
    c.autonomy.directive = { kind: "repair", x: c.tx, y: c.ty, state: "wander",
      priority: target.kind === "house" ? 94 : 88, goal: c.goal,
      thought: c.thoughtText || c.goal,
      startedAt: prevDir?.kind === "repair" ? prevDir.startedAt : Math.round(finite(w.simTime)) };
  }
  if (atDest) c._still = { x: c.x, y: c.y, t: 0 }; // mending is intentional stillness
  if (!atDest) {
    // Unreachable target (west bank / blocked): abandon instead of
    // parking forever with the anti-still watchdog defeated.
    m.repair.travelTime = finite(m.repair.travelTime) + dt;
    if (m.repair.travelTime > 180) {
      m.lastRepairAt = finite(w.simTime);
      m.repair = null;
      if (isObj(c.autonomy) && c.autonomy.directive?.kind === "repair")
        c.autonomy.directive = null;
      c.goal = "explore the clearing";
    }
    return;
  }
  m.repair.travelTime = 0;
  if (gathering) {
    m.gatherTimer += dt;
    if (m.gatherTimer >= 6) {
      m.gatherTimer = 0;
      if (isObj(c.home?.storage))
        c.home.storage.materials = clamp(finite(c.home.storage.materials) + 1, 0, 30);
      else if (isObj(w.technology?.resources))
        w.technology.resources.materials = finite(w.technology.resources.materials) + 1;
      c.thoughtText = `Gathered materials for ${target.label}. Now I can mend it myself.`;
      if (particles) particles.push({ x: c.x, y: c.y, vy: -0.5, life: 1.1, glyph: "🪵", color: "#c7a65b" });
    }
    return;
  }
  // Mend: paws first, builder robot adds its strength when alongside.
  const builderNear = builder && builder.repairTargetId === target.id
    && Math.hypot(builder.x - target.x, builder.y - target.y) < 1.6;
  const rate = 2.6 + (builderNear ? 1.8 : 0);
  spendMaterials(c, w, dt * 0.012);
  const next = setCondition(c, w, target, target.condition + dt * rate);
  if (target.ref && target.kind === "structure")
    target.ref.weathering = clamp(finite(target.ref.weathering) - dt * 1.5, 0, 100);
  if (particles && Math.random() < dt * 0.7)
    particles.push({ x: target.x, y: target.y, vy: -0.55, life: 1.0, glyph: "🔧", color: "#ffe27a" });
  if (next >= 92) completeRepair(c, w, target, builderNear ? helper : "");
}

export function ecosystemCycle(w, dtRaw, particles = null, now = Date.now()) {
  const dt = clamp(dtRaw, 0, 30);
  if (!isObj(w) || !(dt > 0)) return null;
  const e = ensureEcosystemWorld(w, now);
  const season = seasonForDate(new Date(now));
  const env = isObj(w.environment) ? w.environment : {};
  const weather = String(env.weather || "clear");
  const temp = finite(env.temperature, season.tempBase);
  const light = finite(env.light, 0.8);
  // Season change: ritual, journal, thought — he lives the turning year.
  if (e.seasonKey !== season.key) {
    e.season = season.name; e.seasonKey = season.key;
    for (const c of arr(w.creatures)) {
      const m = ensureEcosystemCreature(c, w);
      m.knownSeason = season.name;
      if (m.rituals[season.key] !== season.name) {
        m.rituals[season.key] = season.name;
        const ritual = season.name === "winter"
          ? "Winter has come to my clearing. Short days, cold air, scarce berries — my stored food and warm house will carry me, and I will mend what the weather breaks."
          : season.name === "spring"
            ? "Spring has come to my clearing. The patches are waking, birds are singing, and everything wants to grow — including me."
            : season.name === "summer"
              ? "Summer has come to my clearing. Long warm days and plentiful berries; I will forage, store a little, and watch for drought."
              : "Autumn has come to my clearing. Leaves are falling and it is gathering time — I will store food and materials before winter.";
        journalPush(c, `${season.icon} ${ritual}`);
        if (c.state !== "sleep") c.thoughtText = ritual;
        try { recordInnerEpisode(c, w, "season", ritual, 0.7, 0.8); } catch { /* mind not ready */ }
      }
    }
    logPush(w, `${season.icon} ${season.label[0].toUpperCase() + season.label.slice(1)} has come to the clearing.`);
  } else e.season = season.name;

  // Soil, river, drought, frost, snow: cause and effect.
  const rainIn = weather === "rain" ? 0.09 : weather === "drizzle" ? 0.035
    : weather === "storm" ? 0.13 : weather === "snow" ? 0.012 : 0;
  // Drying slows as soil dries and the river seeps back: summer drought
  // bites but cannot collapse the clearing to zero forever.
  const dryOut = dt * 0.035 * season.soilDry * (0.5 + light) * (temp > 18 ? 1.6 : 1)
    * (0.08 + e.soilMoisture / 120);
  const seepage = dt * 0.008 * clamp(e.riverLevel / 50, 0.2, 1);
  e.soilMoisture = clamp(e.soilMoisture + dt * rainIn - dryOut + seepage, 0, 100);
  e.riverLevel = clamp(e.riverLevel + dt * (rainIn * 0.7 - 0.012 * season.soilDry
    + (e.riverLevel < 45 ? 0.022 : 0)), 16, 100);
  e.drought = clamp(e.drought + dt * (e.soilMoisture < 28 ? 0.12 : -0.3), 0, 100);
  e.frost = clamp(e.frost + dt * (temp < 1 ? 0.35 : temp < 4 ? 0.1 : -0.4), 0, 100);
  e.snowCover = clamp(e.snowCover + dt * (weather === "snow" ? 0.5 : temp > 5 ? -0.25 : -0.03), 0, 100);

  // Berry patches: grow, fruit, deplete when eaten, regrow when rested.
  const foods = arr(w.foods);
  const currentIds = new Set(foods.map(f => f.id));
  const patchById = new Map(e.patches.map(p => [p.id, p]));
  for (const id of e.knownFoodIds) {
    if (!currentIds.has(id)) {
      // A known berry lot vanished: somebody ate/collected it.
      const patch = e.patches
        .filter(p => p.lastFoodIds?.includes(id))[0]
        || e.patches.slice().sort((a, b) => b.depletion - a.depletion)[0];
      if (patch) {
        patch.depletion = clamp(patch.depletion + 9, 0, 100);
        patch.fruit = clamp(patch.fruit - 0.6, 0, 12);
        patch.lastForagedAt = finite(w.simTime);
      }
    }
  }
  for (const patch of e.patches) {
    patch.age += dt;
    const soilFactor = clamp(e.soilMoisture / 55, 0.25, 1.25);
    const stress = (e.drought > 45 ? 0.45 : 1) * (e.frost > 45 ? 0.4 : 1);
    patch.growth = clamp(patch.growth
      + dt * 0.05 * season.growth * soilFactor * stress
      - dt * (patch.depletion > 55 ? 0.02 : 0), 0, 100);
    patch.health = clamp(patch.health
      + dt * (patch.depletion < 35 && e.soilMoisture > 22 ? 0.035 : -0.008)
      - dt * (e.frost > 55 ? 0.03 : 0) - dt * (e.drought > 75 ? 0.018 : 0), 0, 100);
    patch.depletion = clamp(patch.depletion - dt * 0.045 * season.growth, 0, 100);
    if (patch.health <= 2) {
      // A patch dies back to seed; the clearing renews itself.
      patch.health = 42; patch.growth = 6; patch.fruit = 0; patch.age = 0;
      patch.depletion = 0; patch.seedTimer = 0;
      logPush(w, "🌱 A berry patch died back to seed and is starting again.");
      continue;
    }
    const fruitCap = (patch.growth / 100) * (patch.health / 100) * 5 * season.berry;
    patch.fruit = clamp(patch.fruit
      + dt * 0.012 * season.berry * soilFactor * stress * (patch.growth / 60)
      - dt * (patch.fruit > fruitCap ? 0.01 : 0), 0, Math.max(0.4, fruitCap + 0.6));
    patch.lastFoodIds = foods.filter(f => f.patchId === patch.id).map(f => f.id);
  }
  // Ripe fruit becomes visible berry lots (seasonal scarcity is real:
  // winter patches simply do not produce much).
  const foodCap = season.name === "winter" ? 8 : season.name === "summer" ? 42 : 30;
  w.foods = Array.isArray(w.foods) ? w.foods : [];
  for (const patch of e.patches) {
    const standing = w.foods.filter(f => f.patchId === patch.id).length;
    if (patch.fruit >= 1 && standing < 2 && w.foods.length < foodCap
        && Math.random() < dt * 0.25) {
      patch.fruit -= 1;
      let fx = clamp(patch.x + (Math.random() - 0.5) * 1.1, 1, 21);
      const fy = clamp(patch.y + (Math.random() - 0.5) * 1.1, 1, 21);
      if (isRiver(fx, fy) || fx <= riverCenter(fy) + 1.2)
        fx = clamp(riverCenter(fy) + 1.9, 1.6, 20.4);
      w.foods.push({ id: w.nextId++, patchId: patch.id, x: fx, y: fy });
    }
  }
  // Untagged legacy/farm foods belong to the nearest patch for depletion.
  for (const food of w.foods) {
    if (!food.patchId) {
      const nearest = e.patches.slice()
        .sort((a, b) => Math.hypot(a.x - food.x, a.y - food.y)
          - Math.hypot(b.x - food.x, b.y - food.y))[0];
      if (nearest) food.patchId = nearest.id;
    }
  }
  e.knownFoodIds = w.foods.map(f => f.id).filter(id => Number.isFinite(Number(id))).slice(-90);

  // Small life follows season, weather and light.
  const fair = weather === "clear" || weather === "breeze";
  const targets = {
    birds: season.birds * (fair ? 1 : 0.25) * clamp(light * 1.4, 0.05, 1),
    insects: season.insects * (fair ? 1 : 0.15) * clamp(light, 0, 1) * (temp > 12 ? 1 : 0.2),
    fish: season.fish * clamp(e.riverLevel / 60, 0.3, 1.1),
  };
  for (const key of Object.keys(targets))
    e.smallLife[key] = clamp(e.smallLife[key] + (targets[key] - e.smallLife[key]) * Math.min(1, dt * 0.05), 0, 1);

  // Wear: everything ages; weather hurries it. Robots spend energy.
  const wearWeather = weather === "storm" ? 6 : weather === "rain" ? 2.2
    : weather === "snow" ? 1.6 : 1;
  for (const item of damageList(arr(w.creatures)[0], w)) {
    const rate = item.kind === "house" ? 0.0011 : item.kind === "robot" ? 0.0018
      : item.kind === "carousel" ? 0.0013 : 0.0015;
    setCondition(arr(w.creatures)[0], w, item,
      item.condition - dt * rate * wearWeather);
    if (item.kind === "structure")
      item.ref.weathering = clamp(finite(item.ref.weathering) + dt * 0.004 * wearWeather, 0, 100);
  }
  for (const robot of arr(w.technology?.robots)) {
    const working = !["patrolling", "initialising", "charging"].includes(robot.task);
    const charging = robot.task === "charging" || finite(robot.energy) < 14;
    const solar = finite(w.technology?.effects?.energyEfficiency) * 8 * light;
    robot.energy = clamp(finite(robot.energy, 80)
      + dt * (charging ? 2.2 + solar : solar - (working ? 0.55 : 0.18)), 0, 100);
    if (finite(robot.energy) < 14 && robot.task !== "repairing") robot.task = "charging";
    else if (robot.task === "charging" && finite(robot.energy) > 72) robot.task = "patrolling";
  }
  // Storms break things; frost and drought stress the land (above).
  if (weather === "storm") {
    e.stormDamageTimer -= dt;
    if (e.stormDamageTimer <= 0) {
      e.stormDamageTimer = 16 + Math.random() * 22;
      const victims = damageList(arr(w.creatures)[0], w)
        .filter(item => item.condition > 18);
      if (victims.length) {
        const victim = victims[Math.floor(Math.random() * victims.length)];
        const damage = 4 + Math.random() * 6;
        setCondition(arr(w.creatures)[0], w, victim, victim.condition - damage);
        e.damageEvents++;
        logPush(w, `⛈️ The storm damaged ${victim.label} (${Math.round(victim.condition)}/100).`);
        for (const c of arr(w.creatures)) noticeDamage(c, w, victim);
      }
    }
  } else e.stormDamageTimer = Math.max(e.stormDamageTimer, 10);

  // Worn paths where his paws actually go; creations weather (above).
  e.pathTimer -= dt;
  if (e.pathTimer <= 0) {
    e.pathTimer = 2;
    for (const c of arr(w.creatures)) {
      if (c.insideHouseId || c.state === "sleep") continue;
      const key = `${clamp(Math.floor(finite(c.x)), 0, 21)}:${clamp(Math.floor(finite(c.y)), 0, 21)}`;
      e.paths[key] = clamp(finite(e.paths[key]) + 0.03, 0, 1);
    }
    for (const key of Object.keys(e.paths)) {
      e.paths[key] = clamp(e.paths[key] - 0.00015, 0, 1);
      if (e.paths[key] <= 0.005) delete e.paths[key];
    }
  }

  // Tommy himself: seasonal planning thoughts + self-repair.
  for (const c of arr(w.creatures)) {
    const m = ensureEcosystemCreature(c, w);
    if (!m.knownSeason) m.knownSeason = season.name;
    m.thoughtTimer -= dt;
    if (m.thoughtTimer <= 0) {
      m.thoughtTimer = 200 + Math.random() * 220;
      if (c.state !== "sleep" && Math.random() < 0.55) {
        const stored = Math.floor(finite(c.home?.storage?.food));
        c.thoughtText = originalOwnThought(c, w, { kind: "season", seed: season.name === "winter"
          ? (stored < 3
            ? "Winter berries are scarce. I should forage carefully and make my stored food last."
            : "Winter outside, cosy inside. Past-me stored food, and present-me is grateful.")
          : season.name === "autumn"
            ? "Autumn gathering time. What I store now is what winter-me will eat."
            : season.name === "spring"
              ? "Spring growth everywhere. The patches are waking and so am I."
              : e.drought > 45
                ? "The soil is dry and the river is low. Even summer has hard days; I will drink and rest in shade."
                : "Summer berries and humming insects. My clearing is generous today." });
      }
    }
    repairCycle(c, w, dt, particles);
  }
  return e;
}

/** Bounded offline ecosystem progress. Offline behaviour otherwise stays
 * exactly as the caretaker chose: no minute-by-minute life, just the
 * land and repairs advancing a bounded amount. */
export function offlineEcosystem(c, w, awaySeconds, now = Date.now()) {
  const away = Math.max(0, finite(awaySeconds));
  if (!isObj(w) || away < 900) return "";
  const beforeSeason = ensureEcosystemWorld(w, now).season;
  const beforeNeeds = repairNeeds(c, w).length;
  const steps = Math.min(20, Math.max(1, Math.floor(away / 3600) + 1));
  for (let i = 0; i < steps; i++) ecosystemCycle(w, 30, null, now);
  const s = ecosystemSummary(c, w, now);
  const bits = [];
  if (s.season !== beforeSeason)
    bits.push(`${s.seasonIcon} ${s.seasonLabel} came to my clearing while you were away`);
  if (beforeNeeds > s.repairNeeds.length)
    bits.push(`I repaired what was broken myself`);
  else if (s.repairNeeds.length)
    bits.push(`${s.repairNeeds[0].label} needs my repair (${s.repairNeeds[0].condition}/100) and I will fix it myself`);
  if (s.drought > 50) bits.push(`the soil grew dry (drought ${s.drought}/100)`);
  if (s.snowCover > 40) bits.push(`snow settled over the clearing`);
  return bits.length ? `While you were away, ${bits.join(", and ")}.` : "";
}
