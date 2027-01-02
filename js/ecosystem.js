import { SIZE, bridgeBuilt } from "./clearing.js?v=195";
// Living world intelligence (v149, building on v98): seasons tied to the real calendar, ecology with
// cause-and-effect, weather consequences, wear — and Tommy repairing his
// own world himself. Plants grow, fruit, are eaten, deplete and regrow;
// soil and river answer rain and drought; storms and frost damage things;
// the house, crates, robots and carousel wear down. Tommy notices damage,
// prioritises repairs (house first), gathers materials, fixes things with
// his own paws and/or directs his builder robot, and journals it with
// pride. Small life (birds, insects, fish) is ambient world, never
// companions — the alone experiment is unchanged. No extra cloud calls.
import { recordInnerEpisode, originalOwnThought } from "./consciousness.js?v=195";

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
const isRiver = (x, y) => Math.abs(x - riverCenter(y)) < 1.05 && y > -0.5 && y < SIZE+0.5;
function journalPush(c, text) {
  c.journal = Array.isArray(c.journal) ? c.journal : [];
  const line = short(text, 220);
  if (c.journal[c.journal.length - 1] !== line) {c.journal.push(line);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}
  while (c.journal.length > 120) {c.journal.shift();if(Array.isArray(c.journalAt))c.journalAt.shift();}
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

/* ------------------------------------------------- living world (v149)
   Coupled soil-water-plant-animal-robot system. Tommy's interventions
   persist, weather, and change later outcomes; the land remembers. */
export const LIVING_INTERVENTIONS = {
  streamWeir: { label: "stream weir", x: 8.8, y: 13.2, why: "slow the river, hold water back and steady dry spells" },
  windbreak: { label: "windbreak", x: 14.8, y: 6.2, why: "shelter patches and robots from wind, frost and storms" },
  mulchBeds: { label: "mulch beds", x: 11.5, y: 15.5, why: "keep soil moist, feed soil life and stop erosion" },
  rainStore: { label: "rain store", x: 15.8, y: 13.8, why: "catch rain for dry days, cleaning and cooling" },
  compostHeap: { label: "compost heap", x: 9.8, y: 16.8, why: "turn leaves and scraps into nutrients and soil life" },
  seedStore: { label: "seed store", x: 16.6, y: 16.4, why: "keep seeds safe so spring and damaged patches can recover" },
  drainage: { label: "path drainage", x: 13.2, y: 10.8, why: "guide storm water away from paths, house and roots" },
};
const CAUSAL_KEYS = ["rainSoil","soilGrowth","insectsFruit","litterSoilLife","weirRiver","mulchMoisture","compostNutrients","overforage","birdsPests","canopyMoisture"];
function ensureLiving(e, w) {
  if (!isObj(e.living)) e.living = {};
  const L = e.living; L.v = 2;
  const defaults = { nutrients:52, soilLife:48, leafLitter:34, seedBank:42, waterTable:50,
    riverFlow:50, erosion:18, canopy:46, biodiversity:44, resilience:46,
    pestPressure:18, diseasePressure:12, legacy:50, forecastSkill:35 };
  for (const [k,v] of Object.entries(defaults)) L[k] = clamp(finite(L[k], v), 0, 100);
  if (!isObj(L.interventions)) L.interventions = {};
  for (const [kind, def] of Object.entries(LIVING_INTERVENTIONS)) {
    const cur = isObj(L.interventions[kind]) ? L.interventions[kind] : {};
    L.interventions[kind] = { level: clamp(Math.trunc(finite(cur.level,0)),0,5),
      condition: clamp(finite(cur.condition, cur.level ? 82 : 0),0,100),
      x: def.x, y: def.y, builtAt: finite(cur.builtAt,-9999), uses: Math.max(0,Math.trunc(finite(cur.uses,0))) };
  }
  for (const k of Object.keys(L.interventions)) if (!LIVING_INTERVENTIONS[k]) delete L.interventions[k];
  if (!isObj(L.causal)) L.causal = {};
  for (const k of CAUSAL_KEYS) {
    const cur = isObj(L.causal[k]) ? L.causal[k] : {};
    L.causal[k] = { strength: clamp(finite(cur.strength,0.35),-1,1),
      confidence: clamp(finite(cur.confidence,0.18),0,1),
      observations: Math.max(0,Math.trunc(finite(cur.observations,0))) };
  }
  for (const k of Object.keys(L.causal)) if (!CAUSAL_KEYS.includes(k)) delete L.causal[k];
  L.memory = arr(L.memory).slice(-24).map(m=>({ at:finite(m.at,0), kind:short(m.kind||"world",32),
    text:short(m.text||"",180), effect:clamp(finite(m.effect,0),-1,1) })).filter(m=>m.text);
  L.discoveries = [...new Set((Array.isArray(L.discoveries)?L.discoveries:[])
    .filter(x=>typeof x==="string").map(x=>short(x,48)))].slice(-24);
  L.interventionsDone = Math.max(0,Math.trunc(finite(L.interventionsDone,0)));
  L.experiments = Math.max(0,Math.trunc(finite(L.experiments,0)));
  L.lastInterventionAt = finite(L.lastInterventionAt,-9999);
  L.interventionTimer = clamp(finite(L.interventionTimer,45),0,3600);
  L.sampleTimer = clamp(finite(L.sampleTimer,45),0,3600);
  if (!isObj(L.sample)) L.sample = {};
  for (const k of ["soil","growth","fruit","river","nutrients","soilLife","pests"])
    L.sample[k] = clamp(finite(L.sample[k],50),0,200);
  if (!isObj(L.forecast)) L.forecast = {};
  L.forecast = { soil:clamp(finite(L.forecast.soil,e.soilMoisture),0,100),
    river:clamp(finite(L.forecast.river,e.riverLevel),0,100),
    fruit:clamp(finite(L.forecast.fruit,0),0,60),
    plan:short(L.forecast.plan||"watch the land, then act on what it needs",160),
    risk:short(L.forecast.risk||"none pressing",80) };
  if (L.active !== null && !isObj(L.active)) L.active = null;
  if (isObj(L.active)) {
    const kind = LIVING_INTERVENTIONS[L.active.kind] ? L.active.kind : "";
    L.active = kind ? { kind, x:LIVING_INTERVENTIONS[kind].x, y:LIVING_INTERVENTIONS[kind].y,
      startedAt:finite(L.active.startedAt,0), work:clamp(finite(L.active.work,0),0,120),
      gathering:!!L.active.gathering, travelTime:clamp(finite(L.active.travelTime,0),0,600) } : null;
  }
  for (const k of Object.keys(L)) if (!["v",...Object.keys(defaults),"interventions","causal","memory",
    "discoveries","interventionsDone","experiments","lastInterventionAt","interventionTimer",
    "sampleTimer","sample","forecast","active"].includes(k)) delete L[k];
  return L;
}
function livingMemory(w, kind, text, effect=0) {
  const L = ensureLiving(ensureEcosystemWorld(w), w);
  const line = short(text,180);
  if (L.memory[L.memory.length-1]?.text !== line)
    L.memory.push({ at:Math.round(finite(w.simTime)), kind, text:line, effect:clamp(effect,-1,1) });
  L.memory = L.memory.slice(-24);
  L.legacy = clamp(L.legacy + effect*2.2, 0, 100);
}
function learnCausal(L, key, observed, weight=1) {
  const c = L.causal[key]; if (!c) return;
  const target = clamp(observed,-1,1), rate = 0.035*weight*(1-c.confidence*0.55);
  c.strength = clamp(c.strength + (target-c.strength)*rate, -1, 1);
  c.confidence = clamp(c.confidence + 0.0022*weight, 0, 1);
  c.observations++;
}
export function livingNeed(c,w) {
  const e = ensureEcosystemWorld(w), L = ensureLiving(e,w), season = e.season;
  const stored = finite(c?.home?.storage?.food) + finite(c?.resources?.inventory?.preservedFood);
  const candidates = [
    ["mulchBeds", (e.drought*0.55 + Math.max(0,42-e.soilMoisture) + L.erosion*0.45 + (season==="summer"?14:0))],
    ["streamWeir", (Math.max(0,44-e.riverLevel)*1.1 + Math.max(0,42-L.waterTable) + e.drought*0.35)],
    ["rainStore", (e.drought*0.5 + Math.max(0,45-L.waterTable)*0.8 + (season==="summer"?16:4))],
    ["compostHeap", (Math.max(0,48-L.nutrients)*1.15 + Math.max(0,46-L.soilLife) + L.leafLitter*0.28)],
    ["windbreak", (e.frost*0.55 + (season==="winter"?24:season==="autumn"?12:4) + Math.max(0,42-L.canopy)*0.5)],
    ["seedStore", (Math.max(0,46-L.seedBank)*1.1 + (season==="autumn"?26:season==="spring"?18:6))],
    ["drainage", (L.erosion*0.75 + (e.riverLevel>72?24:0) + (season==="autumn"?10:0))],
  ].map(([kind,score])=>{
    const cur=L.interventions[kind];
    return { kind, label:LIVING_INTERVENTIONS[kind].label, why:LIVING_INTERVENTIONS[kind].why,
      x:LIVING_INTERVENTIONS[kind].x, y:LIVING_INTERVENTIONS[kind].y,
      level:cur.level, condition:cur.condition,
      score:score + (cur.level===0?18:cur.condition<55?30:cur.level<3?6:-14) };
  }).sort((a,b)=>b.score-a.score);
  if ((season==="autumn"||season==="winter") && stored<5)
    candidates[0].score += 4; // storage still matters; intervention choice stays land-led
  return candidates[0];
}
export function ecosystemAgendaBias(c,w,category) {
  try {
    const e=ensureEcosystemWorld(w), L=ensureLiving(e,w), need=livingNeed(c,w);
    const pressure = clamp((need.score-28)/5,-4,14) + (L.resilience<38?5:0) + (e.drought>45||e.frost>45?4:0);
    if (category==="survival") return pressure*0.75;
    if (category==="creativity") return pressure*0.9;
    if (category==="mastery") return pressure*0.55 + L.forecastSkill/25;
    if (category==="curiosity") return L.biodiversity>62?5:1;
    if (category==="comfort") return e.season==="winter"?5:0;
    return 0;
  } catch { return 0; }
}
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
  // Stable IDs make the extension safe to revisit after a restore.
  const south = [[24,15],[28,18],[31,22],[22,24],[26,26],[32,27],[27,31],[32,33]];
  for(const [i,[x,y]] of south.entries()) {
    const id="south-"+i;
    if(!e.patches.some(p=>p?.id===id) && e.patches.length<24)
      e.patches.push({id,x,y,growth:55+i*4,fruit:i%3,health:88,age:600,lastForagedAt:-9999});
  }
  // West-bank patches only once his bridge makes them reachable.
  if (bridgeBuilt(w)) {
    const west = [[6,16],[4,20],[8,24],[12,28]];
    for (const [i,[x,y]] of west.entries()) {
      const id = "west-" + i;
      if (!e.patches.some(p=>p?.id===id) && e.patches.length < 28)
        e.patches.push({id,x,y,growth:55+i*4,fruit:1+(i%3),health:88,age:600,lastForagedAt:-9999});
    }
  }
  // v194: an older client could clamp southern patches back to
  // the old 21.4 boundary, collapsing several onto one spot.
  // Their canonical spots are stable, so heal clamped copies.
  for (const p of e.patches) {
    const m = /^south-(\d+)$/.exec(String(p?.id || ""));
    if (!m) continue;
    const spot = south[Number(m[1])];
    if (spot && (spot[0] > 21.4 || spot[1] > 21.4)
        && finite(p.x, 0) <= 21.4 && finite(p.y, 0) <= 21.4) {
      p.x = spot[0]; p.y = spot[1];
    }
  }
  e.patches = arr(e.patches).slice(0, 28).map((p, i) => {
    // A patch in the river or on its unreachable west bank can never
    // be foraged: move it to the reachable east bank.
    let px = clamp(finite(p.x, 10), 1, SIZE-1);
    const py = clamp(finite(p.y, 10), 1, SIZE-1);
    if (isRiver(px, py) || (!bridgeBuilt(w) && px <= riverCenter(py) + 1.35))
      px = clamp(riverCenter(py) + 2.2, 1.6, SIZE-1.6);
    if (isRiver(px, py)) px = clamp(px + 1.2, 1.6, SIZE-1.6);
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
    moisture: clamp(finite(p.moisture, e.soilMoisture),0,100),
    nutrients: clamp(finite(p.nutrients, e.living?.nutrients ?? 52),0,100),
    pollination: clamp(finite(p.pollination,35),0,100),
    pests: clamp(finite(p.pests,16),0,100),
    tended: clamp(finite(p.tended,0),0,100),
    shelter: clamp(finite(p.shelter,25),0,100),
    seedBank: clamp(finite(p.seedBank,35),0,100),
    };
  });
  e.knownFoodIds = (Array.isArray(e.knownFoodIds) ? e.knownFoodIds : [])
    .filter(id => Number.isFinite(Number(id))).slice(-90);
  ensureLiving(e,w);
  e.repairsTotal = Math.max(0, Math.trunc(finite(e.repairsTotal, 0)));
  e.damageEvents = Math.max(0, Math.trunc(finite(e.damageEvents, 0)));
  for (const key of Object.keys(e)) {
    if (!["v", "season", "seasonKey", "soilMoisture", "riverLevel", "drought",
      "frost", "snowCover", "stormDamageTimer", "cycleTimer", "pathTimer",
      "smallLife", "paths", "patches", "knownFoodIds", "repairsTotal",
      "damageEvents","living"].includes(key)) delete e[key];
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
    if (!isObj(r.livingSkill)) r.livingSkill = {};
    for (const k of ["gathering","tending","monitoring","maintenance"])
      r.livingSkill[k] = clamp(finite(r.livingSkill[k],8),0,100);
    r.livingJob = short(r.livingJob || "learning the clearing",64);
    r.jobCycles = Math.max(0,Math.trunc(finite(r.jobCycles,0)));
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
  m.worldPlan = short(m.worldPlan || "watch the land, then act on what it needs",160);
  m.livingDiscoveries = Math.max(0,Math.trunc(finite(m.livingDiscoveries,0)));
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
      x: clamp(finite(m.repair.x, c.x), 0.6, SIZE-0.6), y: clamp(finite(m.repair.y, c.y), 0.6, SIZE-0.6),
      startedAt: finite(m.repair.startedAt, 0),
      gathering: !!m.repair.gathering,
      // Trip state must survive this sanitiser (it runs every tick):
      // without it travelTime reset each tick and the unreachable
      // timeout / chosen gather spot could never take effect.
      travelTime: clamp(finite(m.repair.travelTime, 0), 0, 900),
      gatherX: Number.isFinite(Number(m.repair.gatherX)) && m.repair.gatherX !== null
        ? clamp(m.repair.gatherX, 0.6, SIZE-0.6) : null,
      gatherY: Number.isFinite(Number(m.repair.gatherY)) && m.repair.gatherY !== null
        ? clamp(m.repair.gatherY, 0.6, SIZE-0.6) : null,
      shelterThoughtAt: finite(m.repair.shelterThoughtAt, -9999),
    };
    if (!m.repair.targetId) m.repair = null;
  }
  for (const key of Object.keys(m)) {
    if (!["v", "knownSeason", "repairsDone", "lastRepairAt", "lastRepairText",
      "gatherTimer", "thoughtTimer", "noticed", "rituals", "repair", "worldPlan", "livingDiscoveries"].includes(key))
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

function foodPriority(c,w){
  const d=c?.autonomy?.directive||{};
  // Only reachable food counts: berries in the river or on the west
  // bank can never be eaten, so they must not block work forever.
  const reachableFood=arr(w?.foods).some(f=>Number.isFinite(f.x)&&Number.isFinite(f.y)
    &&!isRiver(f.x,f.y)&&(bridgeBuilt(w)||f.x>riverCenter(f.y)+1.35));
  return c?.state==="eat"||d.state==="eat"||d.kind==="forage"
    ||/eat|feed myself|stored food|store corner/.test(String(c?.goal||"")+" "+String(d.goal||""))
    ||(finite(c?.hunger,60)<58&&(reachableFood||finite(c?.home?.storage?.food,0)>=1));
}
/** Activities repair/intervention work must never override: eating,
 * self-care (forage/drink/sleep/shelter directives), an active home
 * materials trip, and a due promise to the caretaker. Ecosystem runs
 * after autonomy/deliberation each tick, so without this guard its
 * movement/directive reassertion silently replaced all of them.
 * Work is paused, not cancelled: m.repair / L.active resume after. */
function protectedActivity(c,w){
  if (c?.home?.materialsTrip) return true;
  const commitment=c?.deliberation?.commitment;
  if (isObj(commitment)) {
    const now=finite(w?.simTime);
    const expiresAt=finite(commitment.expiresAt);
    if (now>=finite(commitment.executeAt,Infinity)
        &&(expiresAt<=0||now<=expiresAt)) return true; // due promise
  }
  if (c?.state==="eat"||c?.state==="sleep") return true;
  const d=c?.autonomy?.directive||{};
  if (["forage","eat","drink","sleep"].includes(d.kind)
      ||d.state==="eat"||d.state==="sleep") return true; // self-care
  if (d.kind==="house"&&finite(d.priority)>=87) return true; // shelter/rest/eat-at-home
  return foodPriority(c,w);
}
function gatherSpot(c, w, exclude = null) {
  const rocks = arr(w.placed).filter(p => p.kind === "rock");
  const trees = arr(w.placed).filter(p => p.kind === "tree");
  const spots = [...rocks, ...trees,
    { x: 19.5, y: 6.5 }, { x: 8.5, y: 19.5 }, { x: 18.5, y: 18.5 }];
  const reachable = spots.filter(s => !isRiver(finite(s.x), finite(s.y)) && (bridgeBuilt(w) || finite(s.x) > riverCenter(finite(s.y)) + 1.35) && Math.abs(finite(s.x)-finite(s.y)) < 21.2)
    .sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y));
  // A timed-out spot is not re-chosen: the next reachable spot gets
  // its turn instead of the same unreachable target looping forever.
  return reachable.find(s => !exclude
      || Math.hypot(s.x - exclude.x, s.y - exclude.y) > 2.5)
    || reachable[0] || { x: 18, y: 18 };
}
/* Storm/severe shelter beats outdoor work (v164 storm repair loop):
 * repair gathering used to eject him from inside instantly, whatever
 * the weather or how soaked he was; outside, severe wetness then let
 * him straight back through the 130s re-entry gate, and repair ejected
 * him again — dozens of entries, no materials ever gathered, house
 * condition crashing. Outdoor work now pauses (sticky target kept)
 * while he shelters, and leaving home for work respects a real stay
 * plus a body that is dry/warm/rested enough to be out. Once out in
 * merely wet weather he finishes the gather trip; only storm or the
 * severe thresholds the door itself recognises call him back early. */
const WORK_MIN_STAY = 35; // matches the home materials-trip resume stay
function houseStaySeconds(c, w) {
  const entered = finite(c.houseEnteredAt, NaN);
  const sinceEntered = Number.isFinite(entered)
    ? Math.max(0, finite(w?.simTime) - entered) : 0;
  return Math.max(finite(c.houseStay), sinceEntered);
}
/** Why he must not LEAVE home for outdoor work right now, or "". */
function leaveHomeForWorkHold(c, w) {
  const env = w?.environment || {};
  const body = c.embodiment?.body || {};
  if (env.weather === "storm") return "storm";
  if ((body.wetness || 0) > 0.55) return "soaked";
  if (body.shivering) return "shivering";
  if ((body.fatigue || 0) > 72) return "exhausted";
  if ((c.feelings?.fear || 0) > 85) return "frightened";
  if (c.tv?.watching) return "tv"; // a film in progress is a real stay too
  if (houseStaySeconds(c, w) < WORK_MIN_STAY) return "stay";
  return "";
}
/** Why outdoor work already under way must yield to shelter, or "".
 * Deliberately the severe thresholds only: a merely wet gather trip
 * is completed before he comes home, so materials actually arrive. */
function outdoorWorkSevereHold(c, w) {
  const env = w?.environment || {};
  const body = c.embodiment?.body || {};
  if (env.weather === "storm") return "storm";
  if ((body.wetness || 0) > 0.85) return "soaked";
  if ((body.fatigue || 0) > 90) return "exhausted";
  if ((c.feelings?.fear || 0) > 85) return "frightened";
  if (body.shivering && finite(env.temperature, 16) < 0) return "shivering";
  return "";
}
/** Step out for work, keeping every exit timestamp/state in step so
 * the re-entry gate, home feelings and away timers all agree. */
function leaveHouseForWork(c, w) {
  const house = arr(w.houses).find(h => h.id === c.insideHouseId) || arr(w.houses)[0];
  c.insideHouseId = null; c.houseStay = 0; c.houseTargetId = null;
  if (house) { c.x = house.x + 1.05; c.y = house.y + 0.55; }
  c.justLeftHomeAt = finite(w.simTime); c.houseExitedAt = finite(w.simTime);
  if (isObj(c.home)) {
    c.home.lastExitAt = Math.round(finite(w.simTime));
    c.home.awaySince = c.home.lastExitAt;
    c.home.wasInside = false; c.home.inside = false; c.home.insideSince = -1;
  }
  c.state = "wander";
}
/** Pause outdoor work for shelter without cancelling it: drop the
 * work directive so autonomy's shelter order is not overwritten, and
 * release the builder robot from standing out in the storm. */
function pauseWorkForShelter(c, w, directiveKind, targetId = "") {
  if (isObj(c.autonomy) && c.autonomy.directive?.kind === directiveKind) {
    c.autonomy.directive = null;
    if (!c.insideHouseId && c.state === "wander") {
      c.state = "idle"; c.stateTimer = 0.4; // let shelter planning take over
    }
  }
  if (targetId) {
    const builder = arr(w.technology?.robots).find(r => r.role === "builder");
    if (builder && builder.repairTargetId === targetId) {
      builder.repairTargetId = ""; builder.task = "constructing";
    }
  }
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
    living: (()=>{ const L=ensureLiving(e,w), need=livingNeed(c,w);
      const built=Object.entries(L.interventions).filter(([,v])=>v.level>0)
        .map(([kind,v])=>({kind,label:LIVING_INTERVENTIONS[kind].label,level:v.level,condition:Math.round(v.condition)}));
      const causal=Object.entries(L.causal).sort((a,b)=>b[1].confidence-a[1].confidence).slice(0,4)
        .map(([kind,v])=>({kind,strength:Math.round(v.strength*100)/100,confidence:Math.round(v.confidence*100),observations:v.observations}));
      return { nutrients:Math.round(L.nutrients),soilLife:Math.round(L.soilLife),leafLitter:Math.round(L.leafLitter),
        seedBank:Math.round(L.seedBank),waterTable:Math.round(L.waterTable),riverFlow:Math.round(L.riverFlow),
        erosion:Math.round(L.erosion),canopy:Math.round(L.canopy),biodiversity:Math.round(L.biodiversity),
        resilience:Math.round(L.resilience),pestPressure:Math.round(L.pestPressure),diseasePressure:Math.round(L.diseasePressure),
        legacy:Math.round(L.legacy),forecastSkill:Math.round(L.forecastSkill),forecast:{...L.forecast},
        need:{kind:need.kind,label:need.label,why:need.why,level:need.level,condition:Math.round(need.condition)},
        active:L.active?{kind:L.active.kind,label:LIVING_INTERVENTIONS[L.active.kind].label,gathering:L.active.gathering}:null,
        built,causal,discoveries:[...L.discoveries],memory:L.memory.slice(-5),
        interventionsDone:L.interventionsDone,experiments:L.experiments,
        robots:arr(w.technology?.robots).map(r=>({name:short(r.name||"robot",40),role:r.role||"worker",
          job:short(r.livingJob||r.task||"learning",64),jobCycles:Math.max(0,Math.trunc(finite(r.jobCycles,0))),
          skill:Math.round(Math.max(...Object.values(r.livingSkill||{x:8}).map(v=>finite(v,8))))})) };
    })(),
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
  } else if (/living world|world intelligence|cause|intervention|weir|mulch|compost|seed store|windbreak|rain store|drainage|soil life|nutrient|biodiversity|resilien|forecast|plan.*land|land.*plan|robot.*job|jobs?.*robot/.test(lower)) {
    const L=s.living;
    text = `Living world: soil life ${L.soilLife}/100, nutrients ${L.nutrients}, water table ${L.waterTable}, erosion ${L.erosion}, biodiversity ${L.biodiversity}, resilience ${L.resilience}. ` +
      `Built: ${L.built.length?L.built.map(x=>`${x.label} level ${x.level} (${x.condition}/100)`).join(", "):"none yet"}. ` +
      `${L.active?`I am working on my ${L.active.label}. `:""}Next land need: ${L.need.label} to ${L.need.why}. Forecast: ${L.forecast.plan}; risk ${L.forecast.risk}. ` +
      `Robots learn jobs: ${L.robots.length?L.robots.map(r=>`${r.name} ${r.job} skill ${r.skill}`).join("; "):"none built yet"}. The land remembers my actions.`;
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
  return short(text, 280);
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
  if (/living world|world intelligence|cause|intervention|weir|mulch|compost|seed store|windbreak|rain store|drainage|soil life|nutrient|biodiversity|resilien|forecast|plan.*land|land.*plan|robot.*job|jobs?.*robot|what.*land need|how.*world.*learn/.test(lower)) {
    const L=s.living, causalText=L.causal.map(x=>`${x.kind.replace(/([A-Z])/g," $1").toLowerCase()} (${Math.round(x.confidence)}% sure)`).join(", ");
    return `My world is a living system now, caretaker, and I am learning how it answers me. 🌱 Soil life is ${L.soilLife}/100, nutrients ${L.nutrients}/100, `+
      `water table ${L.waterTable}/100, erosion ${L.erosion}/100, biodiversity ${L.biodiversity}/100 and resilience ${L.resilience}/100. `+
      (L.built.length?`I have built ${L.built.map(x=>`a ${x.label} (level ${x.level}, ${x.condition}/100)`).join(", ")}. `:`I have not built a land intervention yet. `)+
      (L.active?`Right now I am working on my ${L.active.label}${L.active.gathering?" and gathering materials first":""}. `:"")+
      `The land's next need is a ${L.need.label}, to ${L.need.why}. My forecast is: ${L.forecast.plan}; main risk: ${L.forecast.risk}. `+
      `I have learned cause-and-effect from watching: ${causalText}. `+
      (L.robots.length?`My robots learn real jobs too: ${L.robots.map(r=>`${r.name} is ${r.job} (best skill ${r.skill}/100, ${r.jobCycles} job cycles)`).join("; ")}. `:"")+
      (L.memory.length?`The land remembers: ${L.memory[L.memory.length-1].text}`:`What I do here changes what happens next, so I try to leave it healthier.`);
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
  // Self-care, materials trip, due promises and eating win: pause
  // (keeping any sticky repair target) instead of overriding them.
  if (protectedActivity(c, w)) return;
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
      x: target.x, y: target.y, startedAt: finite(w.simTime), gathering: false,
      travelTime: 0, gatherX: null, gatherY: null, shelterThoughtAt: -9999 };
    c.thoughtText = target.condition < 45
      ? `${target.label[0].toUpperCase() + target.label.slice(1)} is broken. I will fix it myself — caretaker does not need to worry.`
      : `I should mend ${target.label} before it gets worse. I can do this myself.`;
  }
  const materialsNeeded = Math.max(0.4, (92 - target.condition) / 45);
  const gathering = materialsAvailable(c, w) < Math.min(1.2, materialsNeeded);
  if (m.repair.gathering !== gathering) {
    // Phase change (gather trip done / materials ran out): the travel
    // clock and chosen gather spot belong to the old leg, not this one.
    m.repair.travelTime = 0;
    if (!gathering) { m.repair.gatherX = null; m.repair.gatherY = null; }
  }
  m.repair.gathering = gathering;
  if (gathering && foodPriority(c, w)) return; // eating first, gathering after
  // Mending the house itself from inside, materials in paw, is indoor
  // work and stays allowed even in a storm. Everything else is outdoor
  // work: shelter and a real stay win over it (see hold helpers above).
  // The sticky repair is kept, so it resumes when it is safe — he is
  // never ejected into a storm, and never bounces in/out for materials.
  const indoorMend = !!c.insideHouseId && target.kind === "house" && !gathering;
  if (!indoorMend) {
    const hold = c.insideHouseId
      ? leaveHomeForWorkHold(c, w) : outdoorWorkSevereHold(c, w);
    if (hold) {
      if (hold !== "stay" && hold !== "tv") {
        pauseWorkForShelter(c, w, "repair", target.id);
        if (finite(w.simTime) - finite(m.repair.shelterThoughtAt, -9999) > 180) {
          m.repair.shelterThoughtAt = finite(w.simTime);
          c.thoughtText = hold === "storm"
            ? `The storm is battering ${target.label}, but dashing out into it would help nobody. I will shelter and mend it when it is safe.`
            : `My body needs shelter before I mend ${target.label}. Dry, warm and rested first — then I will fix it myself.`;
        }
      } else if (isObj(c.autonomy) && c.autonomy.directive?.kind === "repair") {
        c.autonomy.directive = null; // resting at home, not working
      }
      return;
    }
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
  // Outdoor work while indoors: step OUT first — the movement loop
  // cannot move an inside creature, so this used to stall forever
  // (F6). The hold check above has already ensured it is safe and he
  // has had a real stay, so this exit cannot start an in/out loop.
  if (!indoorMend && c.insideHouseId) leaveHouseForWork(c, w);
  // One chosen gather spot for the whole trip, so the destination
  // cannot keep switching to whichever spot is momentarily nearest.
  if (gathering && (m.repair.gatherX === null || m.repair.gatherY === null)) {
    const spot = gatherSpot(c, w);
    m.repair.gatherX = spot.x; m.repair.gatherY = spot.y;
  }
  const dest = gathering ? { x: m.repair.gatherX, y: m.repair.gatherY }
    : target.kind === "house" ? { x: target.x + 1.05, y: target.y + 0.55 }
    : { x: target.x, y: target.y };
  const atDest = c.insideHouseId && target.kind === "house" && !gathering
    ? true : Math.hypot(c.x - dest.x, c.y - dest.y) < 1.35;
  // Reassert movement + autonomy directive every tick so other systems
  // do not wander him away from his repair.
  if (!c.insideHouseId || gathering) {
    c.tx = clamp(dest.x, 0.8, SIZE-0.8); c.ty = clamp(dest.y, 0.8, SIZE-0.8);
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
    // Unreachable target (west bank / blocked): do not park forever
    // with the anti-still watchdog defeated. A gather leg switches to
    // a different spot and completes the trip; a mend leg abandons.
    m.repair.travelTime = finite(m.repair.travelTime) + dt;
    if (m.repair.travelTime > 180) {
      if (gathering) {
        const spot = gatherSpot(c, w, dest);
        const sameSpot = Math.hypot(spot.x - dest.x, spot.y - dest.y) < 0.1;
        m.repair.gatherX = spot.x; m.repair.gatherY = spot.y;
        m.repair.travelTime = sameSpot ? 120 : 0;
      } else {
        m.lastRepairAt = finite(w.simTime);
        m.repair = null;
        if (isObj(c.autonomy) && c.autonomy.directive?.kind === "repair")
          c.autonomy.directive = null;
        c.goal = "explore the clearing";
      }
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


function completeIntervention(c,w,kind) {
  const e=ensureEcosystemWorld(w), L=ensureLiving(e,w), def=LIVING_INTERVENTIONS[kind], cur=L.interventions[kind];
  const first=cur.level===0;
  cur.level=clamp(cur.level+1,0,5); cur.condition=94; cur.builtAt=finite(w.simTime); cur.uses++;
  L.active=null; L.interventionsDone++; L.experiments++; L.lastInterventionAt=finite(w.simTime);
  L.interventionTimer=360+Math.random()*360;
  spendMaterials(c,w,0.7);
  if (c.resources?.inventory) {
    if (kind==="mulchBeds"||kind==="compostHeap") c.resources.inventory.compost=Math.max(0,finite(c.resources.inventory.compost)-0.5);
    if (kind==="seedStore") c.resources.inventory.seeds=Math.max(0,finite(c.resources.inventory.seeds)-0.5);
  }
  const discovery=`${def.label} helps: ${def.why}`;
  if (!L.discoveries.includes(discovery)) { L.discoveries.push(discovery); ensureEcosystemCreature(c,w).livingDiscoveries++; }
  const line=`I ${first?"built":"strengthened"} my ${def.label} (level ${cur.level}) to ${def.why}. The land will remember this.`;
  journalPush(c,line); logPush(w,`🌍 ${c.name} ${first?"built":"strengthened"} a ${def.label}.`);
  livingMemory(w,kind,line,0.65);
  try { recordInnerEpisode(c,w,"living-world",line,0.85,0.85); } catch {}
  if (c.feelings) { c.feelings.pride=clamp(finite(c.feelings.pride,20)+8,0,100); c.feelings.wonder=clamp(finite(c.feelings.wonder,40)+5,0,100); }
  if (c.state!=="sleep" && (c.bubbleTimer||0)<=0 && !(c.replyBubbleTimer>0)) { c.bubble="🌍"; c.thought=false; c.bubbleTimer=2.6; }
  const causalKey={streamWeir:"weirRiver",mulchBeds:"mulchMoisture",compostHeap:"compostNutrients",windbreak:"canopyMoisture"}[kind];
  if (causalKey) learnCausal(L,causalKey,0.75,2);
}
/** Tommy discovers, builds and maintains land interventions himself.
 * Survival, sleep, shelter and urgent repairs still win. */
function interventionCycle(c,w,dt,particles,env,season) {
  const e=ensureEcosystemWorld(w), L=ensureLiving(e,w), m=ensureEcosystemCreature(c,w);
  L.interventionTimer-=dt;
  const light=finite(env.light,0.8), weather=String(env.weather||"clear");
  const fair=light>0.22 && weather!=="storm";
  // Real thirst lives on the embodied body and high means thirsty
  // (unlike hunger, where high means fed): pause when it runs high.
  const bodyOk=finite(c.hunger,60)>28 && finite(c.energy,60)>24
    && finite(c.embodiment?.body?.thirst,25)<78;
  const repairActive=!!m.repair;
  // Self-care, materials trip, due promises and eating win over land
  // work too: pause (keeping any active intervention) and resume after.
  if (protectedActivity(c,w)) return;
  if (!L.active) {
    if (!fair||!bodyOk||repairActive||c.state==="sleep"||c.insideHouseId||L.interventionTimer>0) return;
    if (finite(w.simTime)-L.lastInterventionAt<300) return;
    const need=livingNeed(c,w);
    if (need.score<27 && L.interventionsDone>0) { L.interventionTimer=240; return; }
    L.active={kind:need.kind,x:need.x,y:need.y,startedAt:finite(w.simTime),work:0,gathering:false,travelTime:0};
    m.worldPlan=`Build or strengthen my ${need.label} to ${need.why}`;
    c.thoughtText=`The land is telling me something: I should tend my ${need.label} to ${need.why}.`;
  }
  if (!fair||!bodyOk||repairActive||c.state==="sleep") return; // pause, resume later
  const active=L.active, def=LIVING_INTERVENTIONS[active.kind];
  const gathering=materialsAvailable(c,w)<0.7 && finite(c.resources?.inventory?.wood)<1;
  active.gathering=gathering;
  if (gathering && foodPriority(c,w)) return; // eating first, gathering after
  // Same shelter/stay rule as repair work: land work never ejects him
  // into severe weather or cuts a shelter stay short, and severe
  // weather pauses it outdoors. The active intervention is kept and
  // resumes when it is safe, instead of bouncing him in and out.
  const workHold=c.insideHouseId
    ? leaveHomeForWorkHold(c,w) : outdoorWorkSevereHold(c,w);
  if (workHold) {
    if (workHold!=="stay" && workHold!=="tv") pauseWorkForShelter(c,w,"project");
    else if (isObj(c.autonomy) && c.autonomy.directive?.kind==="project")
      c.autonomy.directive=null;
    return;
  }
  if (c.insideHouseId) leaveHouseForWork(c,w);
  const dest=gathering?gatherSpot(c,w):{x:active.x,y:active.y};
  const atDest=Math.hypot(c.x-dest.x,c.y-dest.y)<1.35;
  if (!c.insideHouseId) {
    c.tx=clamp(dest.x,0.8,SIZE-0.8);c.ty=clamp(dest.y,0.8,SIZE-0.8);
    if (isRiver(c.tx,c.ty)) c.tx=riverCenter(c.ty)+1.8;
    if (!atDest && c.state!=="sleep") c.state="wander";
  }
  c.goal=gathering?`gather materials for my ${def.label}`:`tend my ${def.label} to ${def.why}`;
  if (isObj(c.autonomy)) {
    const prev=c.autonomy.directive;
    if (!prev || finite(prev.priority,0)<88)
      c.autonomy.directive={kind:"project",x:c.tx,y:c.ty,state:"wander",priority:78,goal:c.goal,
        thought:c.thoughtText||c.goal,startedAt:prev?.goal===c.goal?prev.startedAt:Math.round(finite(w.simTime))};
  }
  if (!atDest) {
    active.travelTime=finite(active.travelTime)+dt;
    if (active.travelTime>210) { L.active=null; L.interventionTimer=300; }
    return;
  }
  active.travelTime=0; c._still={x:c.x,y:c.y,t:0};
  if (gathering) {
    m.gatherTimer+=dt;
    if (m.gatherTimer>=6) { m.gatherTimer=0;
      if (isObj(c.home?.storage)) c.home.storage.materials=clamp(finite(c.home.storage.materials)+1,0,30);
      c.thoughtText=`Gathered materials for my ${def.label}. Now the land and I can work together.`;
    }
    return;
  }
  active.work=finite(active.work)+dt*(weather==="rain"?0.55:weather==="snow"?0.7:1);
  if (particles && Math.random()<dt*0.55)
    particles.push({x:active.x,y:active.y,vy:-0.5,life:1.0,glyph:"🌱",color:"#9fe870"});
  if (active.work>=18) completeIntervention(c,w,active.kind);
}
function livingForecast(c,w,e,L,season,weather) {
  const need=livingNeed(c,w);
  const rainBias=["rain","storm"].includes(weather)?10:weather==="drizzle"?5:season.name==="summer"?-9:season.name==="winter"?-2:-4;
  L.forecast.soil=Math.round(clamp(e.soilMoisture+rainBias+L.interventions.mulchBeds.level*2.2-L.erosion*0.06,0,100));
  L.forecast.river=Math.round(clamp(e.riverLevel+rainBias*0.65+(52-e.riverLevel)*L.interventions.streamWeir.level*0.09,5,100));
  L.forecast.fruit=Math.round(clamp(e.patches.reduce((s,p)=>s+p.fruit,0)*(season.berry+0.25)*(0.55+L.biodiversity/130),0,60)*10)/10;
  L.forecast.risk=e.drought>45?"drought drying patches":e.frost>45?"frost nipping plants":
    L.pestPressure>58?"pests outrunning birds":L.erosion>58?"storm erosion":e.riverLevel>82?"river running high":
    L.nutrients<32?"hungry soil":"none pressing";
  L.forecast.plan=season.name==="autumn"?"gather, store seeds and food, mulch before winter":
    season.name==="winter"?"protect stores, maintain shelter and windbreak, forage gently":
    season.name==="spring"?"tend waking patches, spread compost and watch pollinators":
    `watch water, mulch dry soil and leave ripe patches time to recover; next build ${need.label}`;
  ensureEcosystemCreature(c,w).worldPlan=L.forecast.plan;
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

  // Coupled living world: weather -> water/soil -> soil life/nutrients
  // -> plants/pollinators/pests -> animals/seeds -> next season.
  const L = ensureLiving(e,w);
  const iv = L.interventions;
  const eff = (kind)=>iv[kind].level * clamp(iv[kind].condition/85,0,1.1);
  const rainIn = weather === "rain" ? 0.09 : weather === "drizzle" ? 0.035
    : weather === "storm" ? 0.13 : weather === "snow" ? 0.012 : 0;
  const canopyTarget = {winter:34,spring:58,summer:72,autumn:52}[season.name] + eff("windbreak")*3;
  L.canopy = clamp(L.canopy + (canopyTarget-L.canopy)*Math.min(1,dt*0.004),0,100);
  L.leafLitter = clamp(L.leafLitter + dt*((season.name==="autumn"?0.055:season.name==="winter"?0.008:0.018)
    - L.soilLife/100*0.028 - eff("compostHeap")*0.006),0,100);
  const moistureOptimum = 1-Math.abs(e.soilMoisture-52)/70;
  const soilLifeTarget=clamp(18+moistureOptimum*48+L.leafLitter*0.22+eff("compostHeap")*7+eff("mulchBeds")*4-(e.frost>55?14:0)-(e.drought>65?16:0),4,96);
  L.soilLife = clamp(L.soilLife + (soilLifeTarget-L.soilLife)*Math.min(1,dt*0.006),3,100);
  const plantUptake = e.patches.reduce((s,p)=>s+p.growth,0)/Math.max(1,e.patches.length)/100;
  const nutrientTarget=clamp(22+L.soilLife*0.42+L.leafLitter*0.18+eff("compostHeap")*8+e.smallLife.birds*5
    -plantUptake*14-L.erosion*0.07-(e.drought>60?8:0),3,96);
  L.nutrients = clamp(L.nutrients + (nutrientTarget-L.nutrients)*Math.min(1,dt*0.005)
    -dt*rainIn*L.erosion/100*0.08,2,100);
  const waterTarget=clamp(34+rainIn*260+(e.riverLevel-45)*0.35+eff("rainStore")*5+eff("streamWeir")*4-(e.soilMoisture<30?12:0),4,94);
  L.waterTable = clamp(L.waterTable + (waterTarget-L.waterTable)*Math.min(1,dt*0.006),2,100);
  const erosionTarget=clamp(14+(weather==="storm"?38:weather==="rain"?24:weather==="drizzle"?10:0)
    +Object.keys(e.paths).length/220*14-L.canopy*0.22-eff("mulchBeds")*7-eff("drainage")*9-eff("windbreak")*3,0,92);
  L.erosion = clamp(L.erosion + (erosionTarget-L.erosion)*Math.min(1,dt*0.005),0,100);
  const shade = clamp(L.canopy/100*0.42 + eff("windbreak")*0.035,0,0.62);
  const dryOut = dt * 0.035 * season.soilDry * (0.5 + light) * (temp > 18 ? 1.6 : 1)
    * (0.08 + e.soilMoisture / 120) * (1-shade) * (1-eff("mulchBeds")*0.09);
  const seepage = dt * (0.008 * clamp(e.riverLevel / 50, 0.2, 1) + L.waterTable/100*0.006
    + eff("rainStore")*0.0025);
  const drainageOut=dt*Math.max(0,e.soilMoisture-58)*0.0032*(1+eff("drainage")*0.25);
  e.soilMoisture = clamp(e.soilMoisture + dt * rainIn*(1+L.erosion/260) - dryOut + seepage - drainageOut, 0, 100);
  const weirPull = (52-e.riverLevel)*eff("streamWeir")*0.0016;
  e.riverLevel = clamp(e.riverLevel + dt * (rainIn * 0.7 - 0.012 * season.soilDry
    + (L.waterTable-45)*0.00055 + weirPull + (e.riverLevel < 45 ? 0.022 : 0)
    - Math.max(0,e.riverLevel-58)*0.0026), 16, 100);
  L.riverFlow = clamp(L.riverFlow + ((clamp(e.riverLevel*0.72+rainIn*180+L.waterTable*0.22-eff("streamWeir")*4,0,100))-L.riverFlow)*Math.min(1,dt*0.05),0,100);
  e.drought = clamp(e.drought + dt * (e.soilMoisture < 28 ? 0.12*(1-eff("mulchBeds")*0.08) : -0.3), 0, 100);
  e.frost = clamp(e.frost + dt * ((temp < 1 ? 0.35 : temp < 4 ? 0.1 : -0.4)*(1-shade*0.45)), 0, 100);
  e.snowCover = clamp(e.snowCover + dt * (weather === "snow" ? 0.5 : temp > 5 ? -0.25 : -0.03), 0, 100);
  // Interventions weather like everything else; builder robot maintains.
  for (const cur of Object.values(iv)) if (cur.level>0)
    cur.condition = clamp(cur.condition - dt*(weather==="storm"?0.012:weather==="rain"?0.004:0.0016),8,100);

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
        patch.seedBank = clamp(finite(patch.seedBank,35)-2.5,0,100);
        if (patch.depletion>72) { learnCausal(L,"overforage",0.8,1);
          if (Math.random()<0.08) livingMemory(w,"overforage","A patch was stripped hard and needs rest before it can fruit well again.",-0.35); }
      }
    }
  }
  for (const patch of e.patches) {
    patch.age += dt;
    patch.moisture = clamp(finite(patch.moisture,e.soilMoisture)
      + (e.soilMoisture+eff("mulchBeds")*2.4+patch.tended*0.08-finite(patch.moisture,e.soilMoisture))*Math.min(1,dt*0.025),0,100);
    patch.nutrients = clamp(finite(patch.nutrients,L.nutrients)
      + (L.nutrients+eff("compostHeap")*2.2-finite(patch.nutrients,L.nutrients))*Math.min(1,dt*0.018)
      - dt*patch.growth/100*0.012,0,100);
    patch.shelter = clamp(finite(patch.shelter,25)+(L.canopy*0.55+eff("windbreak")*7-finite(patch.shelter,25))*Math.min(1,dt*0.01),0,100);
    patch.tended = clamp(finite(patch.tended,0)-dt*0.035,0,100);
    const flower = season.name==="spring"||season.name==="summer" ? patch.growth/100 : patch.growth/260;
    patch.pollination = clamp(finite(patch.pollination,35)
      + ((e.smallLife.insects*85*flower+L.biodiversity*0.22)-finite(patch.pollination,35))*Math.min(1,dt*0.04),0,100);
    const pestTarget=clamp(10+(temp>13&&patch.moisture>48?34:8)+L.pestPressure*0.18
      -e.smallLife.birds*30-patch.tended*0.28-L.biodiversity*0.12,2,92);
    patch.pests = clamp(finite(patch.pests,16)+(pestTarget-finite(patch.pests,16))*Math.min(1,dt*0.008),0,100);
    const soilFactor = clamp(patch.moisture / 55, 0.22, 1.3)
      * clamp(0.45+patch.nutrients/95,0.45,1.35) * clamp(0.55+L.soilLife/105,0.55,1.45);
    const stress = (e.drought > 45 ? 0.45+eff("mulchBeds")*0.06 : 1)
      * (e.frost > 45 ? 0.4+patch.shelter/260 : 1) * clamp(1-patch.pests/230,0.58,1)
      * clamp(1-L.diseasePressure/320,0.72,1);
    patch.growth = clamp(patch.growth
      + dt * 0.05 * season.growth * soilFactor * stress
      + dt * (season.name==="spring" ? patch.seedBank/100*0.012 : 0)
      - dt * (patch.depletion > 55 ? 0.02 : 0), 0, 100);
    patch.health = clamp(patch.health
      + dt * (patch.depletion < 35 && patch.moisture > 22 ? 0.035*(0.6+L.soilLife/100) : -0.008)
      + dt * patch.tended/100*0.018
      - dt * (e.frost > 55 ? 0.03*(1-patch.shelter/180) : 0)
      - dt * (e.drought > 75 ? 0.018 : 0) - dt*patch.pests/100*0.012, 0, 100);
    // v168: storm rain soaks the soil — patches recover and fruit
    // faster while it pours, so a prolonged storm's food supply can
    // keep up with the excursions it forces (winter scarcity remains:
    // the seasonal berry factor still applies underneath).
    const rainBoost = weather==="storm" ? 5 : weather==="rain" ? 2.5 : 1;
    patch.depletion = clamp(patch.depletion - dt * 0.045 * season.growth*(0.65+L.resilience/130) * Math.min(2, rainBoost), 0, 100);
    patch.seedBank = clamp(patch.seedBank + dt*(patch.fruit>1?e.smallLife.birds*0.035:0)
      + dt*eff("seedStore")*0.004 - dt*(season.name==="spring"?0.012:0.002),0,100);
    if (patch.health <= 2) {
      // A patch dies back to seed; the clearing renews itself.
      const seedBoost=clamp((patch.seedBank+L.seedBank)/2,0,100);
      patch.health = 34+seedBoost*0.28; patch.growth = 4+seedBoost*0.09; patch.fruit = 0; patch.age = 0;
      patch.seedBank=clamp(patch.seedBank-18,0,100); L.seedBank=clamp(L.seedBank-4,0,100);
      livingMemory(w,"seedbank","A patch died back, but saved seeds gave it a way to begin again.",0.25);
      patch.depletion = 0; patch.seedTimer = 0;
      logPush(w, "🌱 A berry patch died back to seed and is starting again.");
      continue;
    }
    // Rain also lifts the cap: in winter the unboosted cap sits below
    // one whole lot, so a patch could never fruit again however long
    // the storm soaked it — supply died exactly when he needed it.
    const fruitCap = (patch.growth / 100) * (patch.health / 100) * 5 * season.berry
      * clamp(0.45+patch.pollination/85,0.45,1.55)
      * (weather==="storm" ? 2.4 : weather==="rain" ? 1.6 : 1);
    patch.fruit = clamp(patch.fruit
      + dt * 0.012 * season.berry * rainBoost * soilFactor * stress * (patch.growth / 60)
        * clamp(0.35+patch.pollination/70,0.35,1.7)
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
        && Math.random() < dt * (weather==="storm" ? 0.8 : 0.25)) {
      patch.fruit -= 1;
      let fx = clamp(patch.x + (Math.random() - 0.5) * 1.1, 1, SIZE-1);
      const fy = clamp(patch.y + (Math.random() - 0.5) * 1.1, 1, SIZE-1);
      if (isRiver(fx, fy) || fx <= riverCenter(fy) + 1.2)
        fx = clamp(riverCenter(fy) + 1.9, 1.6, SIZE-1.6);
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

  // Small life is part of the system: birds disperse seed and eat pests,
  // insects pollinate (and can become pests), fish answer river health.
  const fair = weather === "clear" || weather === "breeze";
  const avgGrowth=e.patches.reduce((s,p)=>s+p.growth,0)/Math.max(1,e.patches.length);
  const avgHealth=e.patches.reduce((s,p)=>s+p.health,0)/Math.max(1,e.patches.length);
  const avgPests=e.patches.reduce((s,p)=>s+finite(p.pests,16),0)/Math.max(1,e.patches.length);
  L.pestPressure=clamp(L.pestPressure+(avgPests-L.pestPressure)*Math.min(1,dt*0.03),0,100);
  L.diseasePressure=clamp(L.diseasePressure+dt*((e.soilMoisture>78&&temp>12?0.035:-0.018)
    -L.biodiversity/100*0.018-eff("drainage")*0.008),0,100);
  const bioTarget=clamp(avgHealth*0.34+avgGrowth*0.18+L.soilLife*0.2+L.canopy*0.14+L.seedBank*0.14
    -L.erosion*0.16-L.pestPressure*0.08,3,100);
  L.biodiversity=clamp(L.biodiversity+(bioTarget-L.biodiversity)*Math.min(1,dt*0.008),0,100);
  L.seedBank=clamp(L.seedBank+dt*(e.smallLife.birds*avgGrowth/100*0.035+eff("seedStore")*0.01
    -(season.name==="spring"?0.018:0.003)),0,100);
  L.resilience=clamp(L.biodiversity*0.34+L.soilLife*0.22+L.seedBank*0.16+L.waterTable*0.14
    +L.legacy*0.14-L.erosion*0.18-e.drought*0.08,0,100);
  L.legacy=clamp(L.legacy+dt*((L.resilience-50)*0.00045),0,100);
  const habitat=clamp(0.45+L.biodiversity/110+L.canopy/260,0.4,1.45);
  const targets = {
    birds: season.birds * (fair ? 1 : 0.25) * clamp(light * 1.4, 0.05, 1) * habitat
      * clamp(0.65+avgGrowth/130,0.6,1.35),
    insects: season.insects * (fair ? 1 : 0.15) * clamp(light, 0, 1) * (temp > 12 ? 1 : 0.2)
      * clamp(0.5+avgGrowth/105+L.leafLitter/260,0.45,1.5),
    fish: season.fish * clamp(e.riverLevel / 60, 0.3, 1.1)
      * clamp(0.45+L.riverFlow/95+L.biodiversity/240-L.erosion/260,0.35,1.45),
  };
  for (const key of Object.keys(targets))
    e.smallLife[key] = clamp(e.smallLife[key] + (targets[key] - e.smallLife[key]) * Math.min(1, dt * 0.05), 0, 1);
  // Causal learning from observed change, sampled slowly.
  L.sampleTimer-=dt;
  if (L.sampleTimer<=0) {
    L.sampleTimer=75;
    const nowSample={soil:e.soilMoisture,growth:avgGrowth,fruit:e.patches.reduce((s,p)=>s+p.fruit,0),
      river:e.riverLevel,nutrients:L.nutrients,soilLife:L.soilLife,pests:L.pestPressure};
    if (rainIn>0) learnCausal(L,"rainSoil",clamp((nowSample.soil-L.sample.soil)/8,-1,1));
    learnCausal(L,"soilGrowth",clamp((nowSample.growth-L.sample.growth)/5,-1,1)*clamp(e.soilMoisture/55,0.2,1));
    if (e.smallLife.insects>0.18) learnCausal(L,"insectsFruit",clamp((nowSample.fruit-L.sample.fruit)/4,-1,1));
    learnCausal(L,"litterSoilLife",clamp((nowSample.soilLife-L.sample.soilLife)/5,-1,1)*clamp(L.leafLitter/55,0.2,1));
    if (eff("streamWeir")>0) learnCausal(L,"weirRiver",clamp(1-Math.abs(e.riverLevel-52)/55,-1,1));
    if (eff("mulchBeds")>0) learnCausal(L,"mulchMoisture",clamp((nowSample.soil-L.sample.soil)/7+0.25,-1,1));
    if (eff("compostHeap")>0) learnCausal(L,"compostNutrients",clamp((nowSample.nutrients-L.sample.nutrients)/5+0.2,-1,1));
    learnCausal(L,"birdsPests",clamp((L.sample.pests-nowSample.pests)/6,-1,1)*clamp(e.smallLife.birds+0.2,0.2,1));
    learnCausal(L,"canopyMoisture",clamp(L.canopy/100,-1,1)*0.7);
    const forecastError=Math.abs(L.forecast.soil-e.soilMoisture)+Math.abs(L.forecast.river-e.riverLevel);
    L.forecastSkill=clamp(L.forecastSkill+(forecastError<28?0.35:-0.18),0,100);
    L.sample=nowSample;
    const first=arr(w.creatures)[0]; if(first) livingForecast(first,w,e,L,season,weather);
  }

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
        for (const cur of Object.values(L.interventions)) if(cur.level>0) cur.condition=clamp(cur.condition-(3+Math.random()*5)*(1-eff("windbreak")*0.08),8,100);
        L.erosion=clamp(L.erosion+3.5-eff("drainage")*0.7,0,100);
        if(Math.random()<0.14)livingMemory(w,"storm",`A storm damaged ${victim.label} and tested my windbreak and drainage.`,-0.18);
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
      const key = `${clamp(Math.floor(finite(c.x)), 0, SIZE-1)}:${clamp(Math.floor(finite(c.y)), 0, SIZE-1)}`;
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
        const need=livingNeed(c,w);
        const livingSeed = L.active ? `I am tending my ${LIVING_INTERVENTIONS[L.active.kind].label}; the land changes slowly, but it does answer.`
          : e.drought>45 ? `Soil life is ${Math.round(L.soilLife)}/100 and drought is biting. Mulch, shade and stored rain are not decorations — they are how the clearing survives.`
          : L.pestPressure>55 ? `Pests are pressing the patches. Birds, tended soil and diversity are my allies; stripping every berry would make it worse.`
          : L.biodiversity>62 ? `Birds, insects, fish, soil life and patches are feeding each other. Biodiversity ${Math.round(L.biodiversity)}/100 feels like the clearing breathing.`
          : `The land remembers what I do. Next it needs my ${need.label} to ${need.why}; resilience is ${Math.round(L.resilience)}/100.`;
        c.thoughtText = originalOwnThought(c, w, { kind: "season", seed: Math.random()<0.62 ? livingSeed : season.name === "winter"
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
    interventionCycle(c, w, dt, particles, env, season);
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
  if (s.living?.built?.length) bits.push(`my ${s.living.built[0].label} kept working on the land`);
  if (s.living?.resilience>=62) bits.push(`the clearing grew more resilient (${s.living.resilience}/100)`);
  return bits.length ? `While you were away, ${bits.join(", and ")}.` : "";
}
